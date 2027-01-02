import {site} from './site.js';
import {test,expect} from '@playwright/test';

test('the yard loses supports, drops one compound roof, fractures and resets',async({page},info)=>{
  test.setTimeout(100000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.setViewportSize({width:640,height:360});
  await page.goto(site+'?qa&seed=25');
  await page.selectOption('#scenario','yard');
  await page.click('#settingsButton');
  await page.check('#low');
  await page.click('#closeSettings');
  await page.click('#start');
  await page.waitForFunction(()=>window.inspectRange().colliders===89);
  const originalShade=await page.evaluate(()=>window.inspectRange().streetShade);
  expect(originalShade).toBeGreaterThan(0);
  const release=await page.evaluate(()=>{
    for(const [x,z] of [[0,.14],[0,-9],[-4,-8],[4,-8],[-4,-2],[4,-2]])window.qaHit(x,.45,z);
    return window.inspectRange();
  });
  expect(release.maxCompound).toBe(9);
  expect(release.sections[0][1]).toBeGreaterThan(3);
  await page.screenshot({path:info.outputPath('fall.jpg')});
  try{
    await page.waitForFunction(()=>window.inspectRange().secondary>0,null,{timeout:25000});
  }catch(error){
    console.log('SECTION_TIMEOUT',await page.evaluate(()=>window.inspectRange()),errors);
    throw error;
  }
  const end=await page.evaluate(()=>window.inspectRange());
  console.log('SECTION',JSON.stringify(end));
  expect(end.groups).toBe(0);
  expect(end.movingShade).toBe(0);
  expect(end.piles).toBeGreaterThan(0);
  expect(end.contactLandings).toBe(end.secondary);
  expect(end.lastLanding.every(Number.isFinite)).toBe(true);
  expect(end.lastLanding[1]).toBeLessThan(release.sections[0][1]);
  expect(end.traces).toBe(6);
  expect(end.debris).toBeLessThanOrEqual(38);
  // Fire above a settled piece of the cleared shed
  // with the normal in-flight ray, without calling the synthetic blast.
  await page.evaluate(async()=>{
    const pc=await import('playcanvas');
    const app=pc.Application.getApplication();
    window.footPeak=0;
    app.on('postrender',()=>{
      window.footPeak=Math.max(window.footPeak,window.inspectRange().rubbleShade);
    });
    const [x,y,z]=window.qaRubblePoint();
    window.qaFireFrom([x,y+1.2,z],[x,y,z]);
  });
  await page.waitForFunction(()=>window.inspectRange().rubbleLifted>0,null,{timeout:12000});
  await page.waitForFunction(()=>window.inspectRange().droppingPiles===0,null,{timeout:15000});
  const again=await page.evaluate(()=>window.inspectRange());
  console.log('RUBBLE_RETURN',again.rubbleLifted,again.rubbleLandings,end.score,again.score);
  const peak=await page.evaluate(()=>window.footPeak);
  console.log('RUBBLE_SHADE',peak,again.rubbleShade);
  expect(peak).toBeGreaterThan(0);
  expect(peak).toBeLessThanOrEqual(again.rubbleLifted);
  expect(again.rubbleShade).toBe(0);
  expect(again.rubbleLifted).toBeLessThanOrEqual(10);
  expect(again.rubbleLandings).toBeGreaterThan(end.rubbleLandings);
  expect(again.score).toBe(end.score);
  expect(again.destroyed).toBe(end.destroyed);
  expect(again.score).toBe(510);
  // These 18 trace probes also break a roadside prop. Run them only after
  // comparing the roof score so they cannot contaminate the pulse check.
  const trace=await page.evaluate(async()=>{
    const pc=await import('playcanvas');
    const node=pc.Application.getApplication().root.findByName('Impact traces');
    const mesh=node.render.meshInstances[0].mesh;
    for(let i=0;i<18;i++)window.qaHit(i-9,.08,25);
    await new Promise(resolve=>pc.Application.getApplication().once('postrender',resolve));
    return [window.inspectRange().traces,node.render.meshInstances.length,mesh.primitive[0].count];
  });
  console.log('TRACE_BATCH',...trace);
  expect(trace).toEqual([20,1,120]);
  await page.keyboard.press('r');
  await page.waitForFunction(()=>window.inspectRange().destroyed===0);
  expect(await page.evaluate(()=>window.inspectRange())).toMatchObject({colliders:89,traces:0,rubbleLifted:0,rubbleLandings:0,contactLandings:0,lastLanding:null,streetShade:originalShade,movingShade:0});
  expect(errors).toEqual([]);
});


test('overflow groups finish a visible descent without exceeding the low physics budget',async({page})=>{
  test.setTimeout(95000);
  await page.setViewportSize({width:530,height:300});
  await page.goto(site+'?qa&matrix=1&profile=low&seed=25');
  await page.click('#start');
  const atRelease=await page.evaluate(()=>{
    // Synthetic burst in three virtual groups during one update.
    for(const [x,z,w,d] of [[0,0,15,9],[-11,-15,9,9],[-30,1,9,12]]){
      for(let i=0;i<=w;i+=w/Math.ceil(w/5)){
        for(let k=0;k<=d;k+=d/Math.ceil(d/5)){
          if(!i||!k||i===w||k===d)window.qaHit(x-w/2+i,1.62,z-k);
        }
      }
    }
    return window.inspectRange();
  });
  console.log('OVERFLOW',atRelease.groups,atRelease.visualGroups,atRelease.groupsCreated);
  expect(atRelease).toMatchObject({groups:4,visualGroups:2,groupsCreated:6,visualSettled:0});
  expect(atRelease.sections).toHaveLength(6);
  await page.waitForFunction(()=>window.inspectRange().visualSettled>=2,null,{timeout:40000});
  const landed=await page.evaluate(()=>window.inspectRange());
  console.log('VISUAL_CONTACTS',landed.visualContacts,landed.visualSettled);
  expect(landed.visualContacts).toBeGreaterThanOrEqual(2);
  console.log('DUST_PEAK',landed.peakDust);
  expect(landed.peakDust).toBeGreaterThan(0);
  expect(landed.peakDust).toBeLessThanOrEqual(12);
  expect(landed.visualContacts).toBeLessThanOrEqual(landed.visualSettled);
  expect(landed.piles).toBeGreaterThanOrEqual(2);
  expect(landed.groups).toBeLessThanOrEqual(4);
  expect(landed.debris).toBeLessThanOrEqual(38);
  await page.keyboard.press('r');
  await page.waitForFunction(()=>window.inspectRange().destroyed===0);
  expect(await page.evaluate(()=>window.inspectRange())).toMatchObject({
    groups:0,visualGroups:0,visualSettled:0,visualContacts:0,peakDust:0,piles:0,colliders:794
  });
});

test('Pulso 25 cuts a suspended moving roof once, retains the rim and clears it on reset',async({page},info)=>{
  test.setTimeout(80000);
  await page.setViewportSize({width:620,height:330});
  await page.goto(site+'?qa&matrix=1&map=yard&profile=low&seed=25');
  await page.click('#start');
  await page.waitForFunction(()=>window.inspectRange().position[1]<2);
  await page.keyboard.press('q');
  await page.waitForFunction(()=>window.inspectRange().fov<45);
  const initial=await page.evaluate(()=>{
    for(const [x,z] of [[0,.14],[0,-9],[-4,-8],[4,-8],[-4,-2],[4,-2]])window.qaHit(x,.45,z);
    window.qaFireFrom([0,7,-4.5],[0,0,-4.5]);
    return window.inspectRange();
  });
  expect(initial).toMatchObject({shots:1,airHits:0,maxCompound:9});
  await page.waitForFunction(()=>window.inspectRange().airHits===1,null,{timeout:15000}).catch(async error=>{
      console.log('ROOF_TRACE',JSON.stringify(await page.evaluate(()=>window.inspectRange())));
      throw error;
    });
  const cut=await page.evaluate(()=>window.inspectRange());
  console.log('IMPACT_TEST',cut.airPanels,cut.groupsCreated,cut.score,initial.score);
  expect(cut.feedback).toMatchObject({kind:'cut',label:'CORTE ×1'});
  expect(cut.airPanels).toBe(1);
  expect(cut.groupsCreated).toBe(2);
  expect(cut.score).toBe(initial.score);
  expect(cut.destroyed).toBe(initial.destroyed);
  await page.screenshot({path:info.outputPath('air-hit.jpg')});
  await page.waitForFunction(()=>window.inspectRange().groups===0);
  expect(await page.evaluate(()=>window.inspectRange().secondary)).toBeGreaterThan(0);
  await page.keyboard.press('r');
  await page.waitForFunction(()=>window.inspectRange().airHits===0);
  expect(await page.evaluate(()=>window.inspectRange())).toMatchObject({airPanels:0,fov:70,feedback:null,colliders:89,groups:0,piles:0});
});

test('Corte aéreo grants one slow-motion opening, scores a moving cut and restores the challenge',async({page})=>{
  test.setTimeout(80000);
  await page.setViewportSize({width:640,height:340});
  await page.addInitScript(()=>{
    window.eventsPlayed=[];
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      window.eventsPlayed.push(Math.round(this.buffer.duration*1000));
      return start.apply(this,args);
    };
  });
  await page.goto(site+'?qa&matrix=1&map=yard&profile=low&seed=25');
  await page.selectOption('#playMode','air');
  await page.click('#start');
  await page.waitForFunction(()=>window.inspectRange().position[1]<2);
  await expect(page.locator('#objective')).toContainText('Desprende');
  await page.evaluate(()=>{
    // Spend a charge facing away. The roof is released by the same Patio fixture.
    window.qaFireFrom([0,5,15],[0,20,30]);
    for(const [x,z] of [[0,.14],[0,-9],[-4,-8],[4,-8],[-4,-2],[4,-2]])window.qaHit(x,.45,z);
  });
  await page.waitForFunction(()=>window.inspectRange().airWindow>0);
  await expect(page.locator('#objective')).toContainText('AHORA');
  const ready=await page.evaluate(()=>{
    const before=window.inspectRange();
    window.qaFireFrom([0,7,-4.5],[0,0,-4.5]);
    return before;
  });
  expect(ready).toMatchObject({shots:1,reload:0,airRecord:0});
  await expect(page.locator('#objective')).toContainText('CORTE LOGRADO',{timeout:20000});
  const result=await page.evaluate(()=>window.inspectRange());
  expect(result).toMatchObject({shots:2,airHits:1,airRecord:2,airWindow:0});
  const audio=await page.evaluate(()=>window.eventsPlayed.filter(ms=>ms===190||ms===530));
  console.log('AIR_CHALLENGE',result.shots,result.airHits,audio);
  expect(audio).toEqual([190,530]);
  await page.keyboard.press('r');
  await page.waitForFunction(()=>window.inspectRange().shots===0);
  await expect(page.locator('#objective')).toContainText('Desprende');
  await page.keyboard.press('p');
  await expect(page.locator('#record')).toContainText('mapa · 2');
});

test('dusk uses one road batch and the fixture footprints follow damage, reset and daylight',async({page})=>{
  test.setTimeout(80000);
  await page.setViewportSize({width:600,height:330});
  await page.goto(site+'?qa&matrix=1&profile=low&light=dusk');
  await page.click('#start');
  await page.waitForFunction(()=>window.inspectRange().position[1]<2);
  await page.evaluate(async()=>{
    const pc=await import('playcanvas');
    const root=pc.Application.getApplication().root;
    window.poolCount=()=>{
      const lights=root.find(n=>n.name==='Road lights');
      if(lights.length!==1)return -1;
      return lights[0].enabled?lights[0].render.meshInstances[0].mesh.primitive[0].count/6:0;
    };
  });
  expect(await page.evaluate(()=>window.poolCount())).toBe(22);
  const before=await page.evaluate(()=>window.inspectRange().streetShade);
  expect(await page.evaluate(()=>{
    window.qaHit(7,.8,13);
    return window.poolCount();
  })).toBe(20);
  await page.waitForFunction(()=>window.inspectRange().movingShade>0);
  const footprint=await page.evaluate(async()=>{
    const root=(await import('playcanvas')).Application.getApplication().root;
    const count=name=>root.findByName(name).render.meshInstances[0].mesh.primitive[0].count/6;
    return [count('Street shade'),count('Moving shade')];
  });
  console.log('WRECK_SHADE',before,footprint);
  // Two body gradients and four tyre pads must leave together.
  expect(footprint[0]).toBe(before-6);
  expect(footprint[1]).toBeGreaterThan(0);
  await page.keyboard.press('r');
  await page.waitForFunction(()=>window.poolCount()===22);
  expect(await page.evaluate(()=>window.inspectRange())).toMatchObject({streetShade:before,movingShade:0});
  await page.keyboard.press('p');
  await page.click('#settingsButton');
  await page.uncheck('#dusk');
  await page.waitForFunction(()=>window.poolCount()===0);
  await page.check('#dusk');
  await page.waitForFunction(()=>window.poolCount()===22);
});
