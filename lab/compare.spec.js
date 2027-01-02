import {pathToFileURL} from 'node:url';
import {test,expect} from '@playwright/test';
import {readFile,writeFile} from 'node:fs/promises';

const lab='http://127.0.0.1:4174/';
const save=(info,name,data)=>writeFile(info.outputPath(name+'.json'),JSON.stringify(data,null,2));
for(const engine of ['playcanvas','three','babylon']){
  test(engine+' + Rapier on identical input',async({page},info)=>{
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('requestfailed',r=>errors.push([r.url(),r.failure()?.errorText]));
    page.on('response',r=>{if(r.status()>=400)errors.push([r.url(),r.status()]);});
    await page.goto(lab+'?engine='+engine+'&hold');
    const wait=async key=>{
      await page.waitForFunction(key=>window[key]||window.labError,key,{timeout:55000});
      expect(await page.evaluate(()=>window.labError),JSON.stringify(errors)).toBeFalsy();
    };
    await wait('labReady');
    await page.screenshot({path:info.outputPath(engine+'-before.png')});
    await page.evaluate(()=>window.releaseScene());
    await wait('labResult');
    const result=await page.evaluate(()=>window.labResult);
    await save(info,engine,result);
    const {intervals,modules,...summary}=result;
    console.log('LAB_ENGINE',JSON.stringify({...summary,encodedBytes:modules.every(m=>m.encodedBytes)?modules.reduce((n,m)=>n+m.encodedBytes,0):null}));
    await page.screenshot({path:info.outputPath(engine+'-after.png')});
    expect(result).toMatchObject({engine,width:640,height:360});
    expect(intervals).toHaveLength(72);
    expect(result.fps).toBeGreaterThan(0);
    expect(result.displaced).toBeGreaterThan(8);
    expect(errors).toEqual([]);
  });
}

const urls=['https://alejolora25.github.io/juego-gta/',process.env.HOST_REPORT_URL].filter(Boolean);
for(const [index,base] of urls.entries()){
  test('hosting '+index+' cold and warm',async({page},info)=>{
    test.setTimeout(180000);
    const log=(type,detail)=>console.log('HOST_DIAGNOSTIC',index,type,detail);
    page.on('pageerror',e=>log('exception',e.message));
    page.on('console',msg=>{if(msg.type()==='error')log('console',msg.text().slice(0,260));});
    page.on('requestfailed',r=>log('network',[new URL(r.url()).pathname,r.failure()?.errorText]));
    page.on('response',r=>{if(r.status()>=400)log('response',[new URL(r.url()).pathname,r.status()]);});
    const url=new URL(base);
    url.search='?bench=shot&map=port&profile=low&seed=25&ticks=90';
    const samples=[];
    for(const cache of ['cold','warm']){
      const response=await page.goto(url.href);
      expect(response.ok()).toBe(true);
      const headers=await response.allHeaders();
      try{
        await page.waitForFunction(()=>['menu','error'].includes(document.body.dataset.state),null,{timeout:35000});
        await expect(page.locator('#start')).toBeVisible();
      }catch(error){
        log('startup',await page.evaluate(()=>({
          state:document.body.dataset.state,message:document.querySelector('#message')?.textContent,
          title:document.title,resources:performance.getEntriesByType('resource').length
        })));
        await page.screenshot({path:info.outputPath('startup-'+cache+'.png')});
        throw error;
      }
      const menu=await page.evaluate(()=>performance.now());
      await page.click('#start');
      await page.waitForFunction(()=>window.rangeReport?.().rows.length>=1);
      const playable=await page.evaluate(()=>performance.now());
      await page.waitForFunction(()=>window.rangeReport().done,null,{timeout:50000});
      const stats=await page.evaluate(()=>{
        const nav=performance.getEntriesByType('navigation')[0];
        const report=window.rangeReport();
        const row=report.rows.at(-1);
        return {title:document.title,isolated:crossOriginIsolated,sab:typeof SharedArrayBuffer==='function',
          wasm:typeof WebAssembly==='object',worker:typeof Worker==='function',
          offscreen:typeof OffscreenCanvas==='function',webgpuAPI:!!navigator.gpu,
          ttfb:nav.responseStart-nav.requestStart,download:nav.responseEnd-nav.responseStart,
          transfer:nav.transferSize,encodedBytes:nav.encodedBodySize,decodedBytes:nav.decodedBodySize,
          assets:performance.getEntriesByType('resource').map(r=>({file:new URL(r.name).pathname,
            duration:r.duration,transfer:r.transferSize,encoded:r.encodedBodySize})),
          seed:report.seed,adapter:report.adapter,summary:report.summary,menuMs:report.menuMs,
          width:row.width,height:row.height,shots:row.shots,broken:row.broken};
      });
      const selected=Object.fromEntries(Object.entries(headers).filter(([k])=>/^(cross-origin-.*|cache-control|content-security-policy|content-encoding|access-control-allow-origin|age|vary|etag)$/.test(k)));
      const {assets,...summary}=stats;
      console.log('LAB_HOST',JSON.stringify({index,cache,menu,playable,headers:selected,...summary}));
      samples.push({cache,menu,playable,headers:selected,...stats});
      await save(info,'hosting-'+index,samples);
      expect(stats.shots).toBe(1);
      expect(stats.broken).toBeGreaterThan(0);
    }
  });
}

test('portable lab releases renderers and exports a complete round on a narrow viewport',async({page},info)=>{
  test.setTimeout(195000);
  await import('./pack.mjs');
  await page.setViewportSize({width:382,height:720});
  await page.goto(pathToFileURL('lab-results/Motores.html').href);
  await page.selectOption('#rounds','1');
  await page.click('#start');
  await page.waitForFunction(()=>!document.querySelector('#start').disabled,null,{timeout:180000});
  await expect(page.locator('#status')).toContainText('Serie completa');
  await expect(page.locator('iframe')).toHaveCount(0);
  await page.selectOption('#rounds','6');
  const event=page.waitForEvent('download');
  await page.click('#download');
  const data=JSON.parse(await readFile(await (await event).path(),'utf8'));
  expect(data.requestedRounds).toBe(1);
  expect(data.rows.map(r=>r.engine)).toEqual(['playcanvas','three','babylon']);
  expect(data.rows.every(r=>r.width===640&&r.height===360&&r.intervals.length===72&&r.displaced>8)).toBe(true);
  await save(info,'series',data);
  await page.screenshot({path:info.outputPath('series.png'),fullPage:true});
  console.log('SERIES_COMPLETE',data.rows.map(r=>[r.engine,r.intervals.length,r.displaced]));
  await page.click('#start');
  await page.click('#stop');
  await expect(page.locator('iframe')).toHaveCount(0);
  await expect(page.locator('#download')).toBeDisabled();
});
