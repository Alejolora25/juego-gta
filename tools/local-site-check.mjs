import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {createServer} from 'node:http';
import {gzipSync,brotliCompressSync,constants} from 'node:zlib';
import {readFile,readdir} from 'node:fs/promises';
import {extname,resolve,sep} from 'node:path';
import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';

const root=resolve('dist-local');
const mime={'.mjs':'text/javascript','.js':'text/javascript','.html':'text/html','.css':'text/css'};
const rules=(await readFile(root+'/_headers','utf8')).trim().split(/\n(?=\/)/).map(section=>{
  const [path,...lines]=section.split('\n');
  return [path.slice(0,-1),Object.fromEntries(lines.map(line=>line.trim().split(': ')))];
});
const base='/juego-gta/';
// Encode game modules and engines before timing navigation. Each codec
// starts with an isolated context. Only the second pass can reuse responses.
const engines=new Map(),modules=new Map();
for(const [folder,set] of [['vendor',engines],['assets',modules]]){
  for(const file of await readdir(root+'/'+folder,{recursive:true})){
    if(!/\.(m?js|css)$/.test(file))continue;
    const path='/'+folder+'/'+file.replaceAll('\\','/');
    const raw=await readFile(root+path);
    set.set(path,{identity:raw,gzip:gzipSync(raw,{level:6}),
      br:brotliCompressSync(raw,{params:{[constants.BROTLI_PARAM_QUALITY]:5}})});
  }
}
assert.equal(engines.size,2);
let downloads=0,appRequests=0,encoding='identity';
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  if(!path.startsWith(base))return res.writeHead(404).end();
  const local=path.slice(base.length-1);
  const file=resolve(root,local.slice(1)||'index.html');
  if(!file.startsWith(root+sep)||!mime[extname(file)])return res.writeHead(404).end();
  try{
    if(local.startsWith('/assets/'))appRequests++;
    const variants=engines.get(local)??modules.get(local);
    const bytes=variants?.[encoding]??await readFile(file);
    const headers={'Content-Type':mime[extname(file)],'Cache-Control':'no-cache'};
    for(const [path,fields] of rules)if(local.startsWith(path))Object.assign(headers,fields);
    if(variants){
      if(engines.has(local))downloads++;
      headers.Vary='Accept-Encoding';
      if(encoding!=='identity'){
        const accepted=req.headers['accept-encoding']?.split(/,\s*/);
        if(!accepted?.includes(encoding))return res.writeHead(406).end();
        headers['Content-Encoding']=encoding;
      }
    }
    res.writeHead(200,headers).end(bytes);
  }catch{res.writeHead(404).end();}
});
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']});
try{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const origin='http://127.0.0.1:'+server.address().port;
  for(const codec of ['identity','gzip','br']){
    encoding=codec;
    downloads=appRequests=0;
    let firstRequests;
    const bytes=Array.from(engines.values()).reduce((sum,set)=>sum+set[codec].length,0);
    const page=await browser.newPage({viewport:{width:540,height:320},isMobile:true,hasTouch:true});
    const issues=[];
    page.on('request',r=>{if(/^https?:/.test(r.url())&&new URL(r.url()).origin!==origin)issues.push(r.url());});
    page.on('response',r=>{if(r.status()>=400)issues.push(r.status()+' '+r.url());});
    page.on('pageerror',e=>issues.push(e.message));
    for(const pass of ['cold','warm']){
      await page.goto(origin+base+'?bench=shot&profile=low&seed=25&ticks=90&matrix=1&visit='+pass);
      await page.tap('#start');
      await page.waitForFunction(()=>window.benchmarkDone?.());
      const {build,summary:s,isolated,valid,adapter}=await page.evaluate(()=>window.rangeReport());
      const timeline=await page.evaluate(()=>performance.getEntriesByType('resource')
        .filter(e=>e.name.includes('/vendor/')).map(e=>[e.encodedBodySize,e.initiatorType,e.startTime]));
      const sizes=timeline.map(row=>row[0]);
      console.log('ENGINE_PRELOAD',codec,pass,JSON.stringify(timeline));
      assert.equal(sizes.length,2);
      assert.equal(sizes[0]+sizes[1],bytes);
      if(pass==='cold'){
        firstRequests=appRequests;
        assert.ok(firstRequests>5&&s.appTransferBytes>0);
        // Chromium can report modulepreload as 'other'. The isolated probe
        // below verifies independent requests with the entry script held.
        if(codec==='identity')assert.equal(s.appEncodedBytes,s.appDecodedBytes);
        else assert.ok(s.appEncodedBytes>0&&s.appEncodedBytes<s.appDecodedBytes);
      }else{
        assert.equal(appRequests,firstRequests);
        assert.equal(s.appTransferBytes,0);
      }
      assert.equal(s.appFiles,firstRequests);
      console.log('APP_CACHE',codec,pass,s.appFiles,s.appTransferBytes,s.appDecodedBytes,s.appEncodedBytes);
      console.log('SITE_TEST',pass,JSON.stringify({build,codec,bytesOnDisk:bytes,downloads,isolated,valid,adapter,ttfb:s.ttfbMs,
        bytes:s.engineTransferBytes,decoded:s.engineDecodedBytes,menu:await page.evaluate(()=>window.rangeReport().menuMs),
        ready:s.clickToPlayMs,p95:s.p95,p99:s.p99,fps:s.fps}));
      assert.equal(isolated,true);
      assert.equal(valid,true);
      assert.ok(s.engineDecodedBytes>1000000);
      assert.equal(downloads,2);
      if(pass==='warm')assert.equal(s.engineTransferBytes,0);
      await page.evaluate(()=>window.releaseBenchmark());
    }
    if(codec==='br'){
      await page.goto(origin+base+'bench.html');
      await page.click('#field');
      assert.equal(await page.locator('#profiles input:checked').count(),3);
      assert.equal(await page.locator('#cases input:checked').count(),3);
    }
    assert.deepEqual(issues,[]);
    await page.close();
  }
  // Routing disables HTTP cache, so isolate it from the cold/warm pairs.
  const probe=await browser.newPage();
  let release;
  const gate=new Promise(resolve=>{release=resolve;});
  await probe.route('**/src/sandbox/main.js',async route=>{
    await gate;
    await route.continue().catch(error=>{if(!probe.isClosed())throw error;});
  });
  try{
    const loaded=Array.from(engines.keys(),name=>probe.waitForResponse(
      r=>new URL(r.url()).pathname===base+name.slice(1)&&r.ok(),{timeout:15000}));
    await Promise.all([probe.goto(origin+base,{waitUntil:'commit'}),...loaded]);
    assert.equal(await probe.locator('link[rel=modulepreload]').count(),2);
    assert.equal(await probe.getAttribute('body','data-state'),'loading');
    console.log('PRELOAD_BEFORE_MAIN',loaded.length);
  }finally{
    release();
    await probe.waitForLoadState('domcontentloaded');
    await probe.close();
  }
  // Exercise the public preview probe on the same local artifact, including
  // a real shared WASM memory update before using it on a hosting provider.
  const {stdout}=await promisify(execFile)(process.execPath,['tools/hosting-check.mjs',origin+base],{
    env:{...process.env,SOFTWARE:'1'},timeout:170000
  });
  console.log(stdout);
  const {rows}=JSON.parse(await readFile('hosting-results/report.json','utf8'));
  assert.deepEqual(rows.map(r=>[r.pass,r.worker]),[['cold',true],['warm',true]]);
  assert.equal(rows[1].summary.engineTransferBytes,0);
  assert.equal(rows[0].probes,undefined);
  const {secure,offscreen,compute}=rows[1].probes;
  console.log('CAPABILITY_PROBE',JSON.stringify(rows[1].probes));
  assert.equal(secure,true);
  assert.equal(offscreen.status,'ok');
  assert.deepEqual(offscreen.pixel,[0,255,0,255]);
  if(compute.status==='ok')assert.equal(compute.value,25);
  assert.notEqual(compute.status,'invalid-value');
}finally{server.close();await browser.close();}
