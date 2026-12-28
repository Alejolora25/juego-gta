// Launch against an existing preview. Do not deploy, modify the target, or
// forward credentials. Reuse exactly the same benchmark for each base URL.
import assert from 'node:assert/strict';
import {probeGraphics} from './capability-probe.mjs';
import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';

const urls=process.argv.slice(2).map(value=>{
  const base=new URL(value);
  assert.ok(!base.username&&!base.password&&!base.search&&!base.hash,'Pass public preview URLs without credentials or parameters');
  assert.ok(base.protocol==='https:'||base.protocol==='http:'&&['localhost','127.0.0.1'].includes(base.hostname));
  if(!base.pathname.endsWith('/'))base.pathname+='/';
  return base;
});
assert.ok(urls.length,'npm run test:hosting -- https://preview.example/');
const software=process.env.SOFTWARE==='1';
const browser=await chromium.launch({headless:process.env.HEADED!=='1',args:software?['--enable-unsafe-swiftshader']:[]});
const rows=[];
let revision;
try{
  for(const base of urls){
    // Each origin starts in a separate empty cache. Revisit the same URL.
    const page=await browser.newPage({viewport:{width:774,height:296},hasTouch:true,isMobile:true,deviceScaleFactor:1});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if(r.status()>=400)errors.push(String(r.status())+' '+new URL(r.url()).pathname);});
    try{
      for(const pass of ['cold','warm']){
        const url=new URL('?matrix=1&bench=shot&map=port&profile=low&seed=25&ticks=90&warmup=60',base);
        const response=await page.goto(url.href,{waitUntil:'domcontentloaded'});
        assert.ok(response?.ok(),base.href);
        await page.tap('#start',{timeout:45000});
        await page.waitForFunction(()=>window.benchmarkDone?.(),null,{timeout:80000});
        const data=await page.evaluate(async()=>{
          const {build,valid,summary,isolated,adapter,initial,menuMs}=window.rangeReport();
          const shared=isolated&&typeof SharedArrayBuffer!=='undefined';
          let worker=false;
          if(shared){
            const memory=new WebAssembly.Memory({initial:1,maximum:1,shared:true});
            const code='onmessage=e=>{Atomics.add(new Int32Array(e.data.buffer),0,1);postMessage(1)}';
            const blob=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
            let w,timer;
            try{
              w=new Worker(blob);
              await new Promise((ok,fail)=>{
                timer=setTimeout(()=>fail(Error('worker timeout')),4000);
                w.onmessage=ok;w.onerror=fail;w.postMessage(memory);
              });
              worker=Atomics.load(new Int32Array(memory.buffer),0)===1;
            }catch{worker=false;}
            finally{clearTimeout(timer);w?.terminate();URL.revokeObjectURL(blob);}
          }
          return {build,valid,isolated,shared,worker,adapter,menuMs,summary,
            scenario:initial.scenario,profile:initial.effective,dusk:initial.dusk,
            webgpuApi:!!navigator.gpu,offscreenApi:typeof OffscreenCanvas!=='undefined'};
        });
        assert.ok(data.valid&&data.summary.shots===1&&data.summary.peakBroken>0);
        assert.equal(data.scenario,'port');
        assert.equal(data.profile,'low');
        assert.deepEqual([data.summary.width,data.summary.height],[557,213]);
        assert.ok(!data.dusk&&data.summary.stableResolution);
        assert.match(data.build,/\+(?:[a-f0-9]{12}|local)$/);
        if(urls.length>1)assert.ok(!data.build.endsWith('+local'),'Multi-origin comparison needs a Git revision');
        revision??=data.build;
        assert.equal(data.build,revision,'Compare identical builds');
        const headers=response.headers();
        const policy=Object.fromEntries(['cache-control','cross-origin-opener-policy','cross-origin-embedder-policy',
          'cross-origin-resource-policy','content-security-policy','content-encoding'].map(k=>[k,headers[k]??null]));
        const row={host:base.host,pass,policy,...data};
        await page.evaluate(()=>window.releaseBenchmark());
        if(pass==='warm')row.probes=await page.evaluate(probeGraphics);
        rows.push(row);
        console.log('HOSTING',JSON.stringify(row));
      }
      assert.deepEqual(errors,[]);
    }finally{await page.close();}
  }
  await mkdir('hosting-results',{recursive:true});
  await writeFile('hosting-results/report.json',JSON.stringify({chromium:browser.version(),rows},null,2));
}finally{await browser.close();}
