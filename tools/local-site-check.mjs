import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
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
let downloads=0;
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  if(!path.startsWith(base))return res.writeHead(404).end();
  const local=path.slice(base.length-1);
  const file=resolve(root,local.slice(1)||'index.html');
  if(!file.startsWith(root+sep)||!mime[extname(file)])return res.writeHead(404).end();
  try{
    const bytes=await readFile(file);
    const headers={'Content-Type':mime[extname(file)],'Cache-Control':'no-cache'};
    for(const [path,fields] of rules)if(local.startsWith(path))Object.assign(headers,fields);
    if(local.startsWith('/vendor/'))downloads++;
    res.writeHead(200,headers).end(bytes);
  }catch{res.writeHead(404).end();}
});
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']});
try{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const origin='http://127.0.0.1:'+server.address().port;
  const page=await browser.newPage({viewport:{width:540,height:320},isMobile:true,hasTouch:true});
  const issues=[];
  page.on('request',r=>{if(/^https?:/.test(r.url())&&new URL(r.url()).origin!==origin)issues.push(r.url());});
  page.on('response',r=>{if(r.status()>=400)issues.push(r.status()+' '+r.url());});
  page.on('pageerror',e=>issues.push(e.message));
  for(const pass of ['cold','warm']){
    await page.goto(origin+base+'?bench=shot&profile=low&seed=25&ticks=90&matrix=1&visit='+pass);
    await page.tap('#start');
    await page.waitForFunction(()=>window.benchmarkDone?.());
    const {summary:s,isolated,valid,adapter}=await page.evaluate(()=>window.rangeReport());
    console.log('SITE_TEST',pass,JSON.stringify({downloads,isolated,valid,adapter,ttfb:s.ttfbMs,
      bytes:s.engineTransferBytes,decoded:s.engineDecodedBytes,menu:await page.evaluate(()=>window.rangeReport().menuMs),
      ready:s.clickToPlayMs,p95:s.p95,p99:s.p99,fps:s.fps}));
    assert.equal(isolated,true);
    assert.equal(valid,true);
    assert.ok(s.engineDecodedBytes>1000000);
    assert.equal(downloads,2);
    if(pass==='warm')assert.equal(s.engineTransferBytes,0);
    await page.evaluate(()=>window.releaseBenchmark());
  }
  assert.deepEqual(issues,[]);
}finally{server.close();await browser.close();}
