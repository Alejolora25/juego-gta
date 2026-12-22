import {test,expect} from '@playwright/test';
import {site} from './site.js';

test('damaged cells, transient batches and colliders return to baseline across maps',async({page})=>{
  test.setTimeout(150000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.setViewportSize({width:520,height:320});
  await page.goto(site+'?qa&matrix=1&profile=low&seed=25');
  await page.waitForFunction(()=>window.inspectRange?.().colliders===790);
  await page.evaluate(async()=>{
    const {Application}=await import('playcanvas');
    const root=Application.getApplication().root;
    window.inventory=()=>{
      const blocks=root.find(n=>n.name==='Block'&&n.render);
      const moving=root.find(n=>n.name==='Section'&&n.render);
      const s=window.inspectRange();
      return {map:s.settings.scenario,profile:s.settings.effective,
        cells:blocks.length,hidden:blocks.filter(e=>!e.enabled).length,
        meshes:blocks.reduce((n,b)=>n+b.render.meshInstances.length,0),
        moving:moving.length,colliders:s.colliders,debris:s.debris,heap:performance.memory?.usedJSHeapSize};
    };
  });
  const baseline=new Map();
  const inventory=()=>page.evaluate(()=>window.inventory());
  for(const [map,profile] of [['port','low'],['yard','high'],['port','high'],['yard','low']]){
    await page.selectOption('#scenario',map);
    await page.waitForFunction(n=>window.inspectRange().colliders===n,map==='port'?790:85);
    await page.click('#settingsButton');
    await page.selectOption('#profile',profile);
    await page.click('#closeSettings');
    await page.click('#start');
    await page.waitForFunction(()=>window.inspectRange().position[1]<2);
    const before=await inventory();
    expect(before).toMatchObject({map,profile,hidden:0,moving:0,debris:0});
    expect(before.cells).toBeGreaterThan(0);
    expect(before.meshes).toBe(before.cells);
    if(baseline.has(map))expect(before.cells).toBe(baseline.get(map));
    baseline.set(map,before.cells);
    await page.evaluate(()=>window.qaHit(0,1.6,.14));
    // The mesh changes at impact. The live debris counter is published in sync().
    await page.waitForFunction(()=>window.inspectRange().debris>0,null,{timeout:10000});
    const hit=await inventory();
    expect(hit.hidden).toBeGreaterThan(0);
    expect(hit.cells).toBeLessThanOrEqual(before.cells+hit.hidden);
    expect(hit.debris).toBeGreaterThan(0);
    await page.keyboard.press('r');
    await page.waitForFunction(()=>window.inspectRange().destroyed===0);
    const restored=await inventory();
    const {heap,...counts}=before;
    expect(restored).toMatchObject(counts);
    console.log('BATCH_RESTORE',map,profile,JSON.stringify([before,hit,restored]));
    await page.keyboard.press('p');
    await expect(page.locator('#start')).toBeVisible();
  }
  expect(errors).toEqual([]);
});
