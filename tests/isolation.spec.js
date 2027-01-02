import {site} from './site.js';
import {test,expect} from '@playwright/test';

test('the same web build boots and fires with COOP/COEP and a shared Wasm worker',async({page})=>{
  test.skip(process.env.CHECK_PAGES==='1','Header simulation is local only');
  test.setTimeout(75000);
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.setViewportSize({width:480,height:320});
  // Only intercept the document. CDN modules must actually pass the browser checks.
  await page.route(url=>url.href.startsWith(site+'?bench=shot'),async route=>{
    const response=await route.fetch();
    await route.fulfill({response,headers:{
      ...response.headers(),
      'cross-origin-opener-policy':'same-origin',
      'cross-origin-embedder-policy':'require-corp',
      'cross-origin-resource-policy':'same-origin'
    }});
  });
  await page.goto(site+'?bench=shot&profile=low&seed=25&ticks=90');
  const worker=await page.evaluate(async()=>{
    const memory=new WebAssembly.Memory({initial:1,maximum:1,shared:true});
    const code='onmessage=e=>{Atomics.add(new Int32Array(e.data.buffer),0,1); postMessage("ok")}';
    const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
    const probe=new Worker(url);
    try{
      await new Promise((resolve,reject)=>{
        probe.onmessage=resolve;
        probe.onerror=e=>reject(new Error(e.message));
        probe.postMessage(memory);
      });
      return Atomics.load(new Int32Array(memory.buffer),0);
    }finally{
      probe.terminate();
      URL.revokeObjectURL(url);
    }
  });
  expect(worker).toBe(1);
  await page.click('#start');
  await page.waitForFunction(()=>window.benchmarkDone());
  const result=await page.evaluate(()=>{
    const {valid,isolated,summary,adapter}=window.rangeReport();
    return {valid,isolated,shots:summary.shots,broken:summary.peakBroken,adapter};
  });
  console.log('ISOLATED_SHOT',JSON.stringify({worker,...result}));
  expect(result).toMatchObject({valid:true,isolated:true,shots:1});
  expect(result.broken).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});
