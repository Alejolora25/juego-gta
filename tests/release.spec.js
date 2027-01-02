import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {site} from './site.js';

test('root goes from loading to menu, WebGL, WASM, all profiles and the diagnostic panel',async({page},info)=>{
  test.setTimeout(90000);
  await page.setViewportSize({width:740,height:400});
  const errors=[],responses=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
  page.on('requestfailed',r=>errors.push(r.url()));
  page.on('response',r=>{
    if(r.status()>=400)errors.push(r.url());
    if(r.request().resourceType()==='script')responses.push([r.url(),r.headers()['content-type']]);
  });
  await page.addInitScript(()=>{
    window.sawLoading=false;
    const observer=new MutationObserver(()=>{
      if(document.body?.dataset.state==='loading'&&document.querySelector('#status')?.textContent.includes('Cargando')){
        window.sawLoading=true;
        observer.disconnect();
      }
    });
    observer.observe(document,{subtree:true,childList:true});
  });
  const response=await page.goto(site);
  expect(response.status()).toBe(200);
  expect(page.url()).toBe(site);
  await expect(page.locator('#start')).toBeVisible({timeout:30000});
  expect(await page.evaluate(()=>window.sawLoading)).toBe(true);
  await expect(page).toHaveTitle('Lora25 · Zona Cero V3');
  await page.screenshot({path:info.outputPath('root.png')});
  await page.click('#settingsButton');
  for(const profile of ['low','medium','high','ultra','custom','auto']){
    await page.selectOption('#profile',profile);
    await expect(page.locator('#profile')).toHaveValue(profile);
    if(profile!=='auto')await expect(page.locator('#low')).toBeChecked({checked:profile==='low'});
  }
  await page.selectOption('#profile','custom');
  await page.selectOption('#filterLevel','4');
  await page.selectOption('#shadowSize','512');
  await expect(page.locator('#renderInfo')).toContainText('Filtro');
  await page.waitForFunction(async()=>{
    const pc=await import('playcanvas');
    const {dockAtlas}=await import('./src/sandbox/detail.js');
    const app=pc.Application.getApplication(),d=app.graphicsDevice;
    return dockAtlas(d).anisotropy===Math.min(4,d.maxAnisotropy||1)&&
      app.root.findComponents('light').some(l=>l.castShadows&&l.shadowResolution===512);
  });
  await page.selectOption('#profile','medium');
  await page.check('#adaptive');
  await expect(page.locator('#renderInfo')).toContainText('Dinámica');
  await page.selectOption('#profile','low');
  await expect(page.locator('#adaptiveRow')).toBeHidden();
  await page.selectOption('#profile','auto');
  await page.uncheck('#adaptive');
  await expect(page.locator('#renderInfo')).not.toContainText('Dinámica');
  await page.click('#closeSettings');
  await page.click('#start');
  await expect(page.locator('#hud')).toBeVisible();
  const engines=await page.evaluate(async()=>{
    const pc=await import('playcanvas');
    const {PhysicsWorld}=await import('./src/infrastructure/physics/PhysicsWorld.js');
    const physics=await new PhysicsWorld().init();
    const hasWasm=physics.world instanceof physics.rapier.World;
    physics.world.free();
    return {version:pc.version,hasWasm,webgl:!!document.querySelector('#game').getContext('webgl2')};
  });
  expect(engines).toEqual({version:'2.23.0',hasWasm:true,webgl:true});
  expect(responses.some(([url])=>url.includes('rapier3d-compat@0.19.3'))).toBe(true);
  for(const [url,mime] of responses)expect(mime,url).toMatch(/javascript|ecmascript/);
  console.log('LIVE_ROOT',site,engines,responses.length);
  await page.goto(site+'sandbox.html?diagnostic&map=yard#check');
  await page.waitForURL(site+'?diagnostic&map=yard#check');
  await page.click('#start');
  await page.waitForFunction(()=>window.rangeReport().rows.length>=2);
  expect(await page.evaluate(()=>window.rangeReport().initial.scenario)).toBe('yard');
  expect(errors).toEqual([]);
});

test('benchmark links deliver measured results and a readable JSON file',async({page},info)=>{
  test.setTimeout(240000);
  await page.setViewportSize({width:480,height:320});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
  // Collapse and resets have their own longer integration tests.
  for(const [name,ticks] of Object.entries({idle:65,walk:65,shot:75,burst:145,partial:65,debris:110})){
    await page.goto(site+'?profile=low&seed=25&bench='+name+'&ticks='+ticks);
    await page.click('#start');
    await page.waitForFunction(()=>window.rangeReport().done,null,{timeout:50000});
    const {report,state}=await page.evaluate(()=>({report:window.rangeReport(),state:window.inspectRange()}));
    expect(report.case).toBe(name);
    expect(report.rows.length).toBeGreaterThan(0);
    expect(report.summary.fps).toBeGreaterThan(0);
    if(name==='idle')expect(state.destroyed).toBe(0);
    if(name==='walk')expect(state.position[2]).toBeLessThan(15);
    if(name==='shot'||name==='burst')expect(state.shots).toBe(name==='shot'?1:2);
    if(!['idle','walk'].includes(name))expect(state.destroyed).toBeGreaterThan(0);
    if(name==='debris')expect(Math.max(...report.rows.map(r=>r.debris))).toBe(38);
    console.log('LIVE_BENCH',name,report.summary.frames,state.shots,state.destroyed,state.debris);
    if(name==='burst'){
      const download=page.waitForEvent('download');
      await page.keyboard.press('j');
      const file=await download;
      const path=info.outputPath('burst.json');
      await file.saveAs(path);
      expect(JSON.parse(await readFile(path,'utf8'))).toMatchObject({case:name,seed:25,done:true,summary:report.summary});
    }
  }
  expect(errors).toEqual([]);
});


test('a blocked renderer or physics module leaves a working retry on the same route',async({page})=>{
  test.setTimeout(90000);
  const url=site+'?qa&profile=low&map=yard';
  const block=route=>route.abort('internetdisconnected');
  await page.setViewportSize({width:640,height:360});
  await page.route('**/playcanvas@*/build/playcanvas.mjs',block);
  await page.goto(url);
  await expect(page.locator('#message')).toContainText('jsDelivr',{timeout:20000});
  await page.unroute('**/playcanvas@*/build/playcanvas.mjs',block);
  await page.route('**/rapier3d-compat@*/+esm',block);
  await page.click('#retry');
  await expect(page.locator('#message')).toContainText('Rapier',{timeout:25000});
  await page.unroute('**/rapier3d-compat@*/+esm',block);
  await page.click('#retry');
  await expect(page.locator('#start')).toBeVisible({timeout:30000});
  await expect(page.locator('#retry')).toBeHidden();
  expect(page.url()).toBe(url);
  await expect(page.locator('#scenario')).toHaveValue('yard');
});
