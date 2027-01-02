import {test,expect} from '@playwright/test';
import {site} from './site.js';

test('a connected remnant releases, settles and can be rebuilt twice',async({page},info)=>{
  test.setTimeout(115000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
    window.samples=[];
    window.tearGains=[];
    const links=new WeakMap();
    const connect=AudioNode.prototype.connect;
    AudioNode.prototype.connect=function(node,...rest){
      links.set(this,node);
      return connect.call(this,node,...rest);
    };
    const history=new WeakMap(),set=AudioParam.prototype.setTargetAtTime;
    AudioParam.prototype.setTargetAtTime=function(value,...rest){
      if(!history.has(this))history.set(this,[]);
      history.get(this).push(value);
      return set.call(this,value,...rest);
    };
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      if(this.buffer){
        if(Math.abs(this.buffer.duration-1.14)<.001)
          window.tearGains.push(history.get(links.get(this).gain));
        const pcm=this.buffer.getChannelData(0);
        window.samples.push({duration:this.buffer.duration,loop:this.loop,signal:pcm.some(x=>Math.abs(x)>.001)});
      }
      return start.apply(this,args);
    };
  });
  await page.setViewportSize({width:640,height:360});
  await page.goto(site+'?qa&profile=low&seed=25');
  await page.click('#start');
  await page.waitForFunction(()=>window.inspectRange().position[1]<2);
  for(let i=0;i<2;i++){
    const initial=await page.evaluate(()=>{
      for(const [x,z] of [[0,.14],[0,-9],[-4,-8],[4,-8],[-4,-2]])window.qaHit(x,.45,z);
      return window.inspectRange();
    });
    expect(initial.unstable).toBeGreaterThan(0);
    expect(initial.groupsCreated).toBe(0);
    await page.waitForFunction(()=>window.inspectRange().secondary>0,null,{timeout:25000});
    const after=await page.evaluate(()=>window.inspectRange());
    expect(after.cascades).toBe(1);
    expect(after.stagedDrops).toBe(1);
    expect(after.retainedPanels).toBeGreaterThanOrEqual(8);
    if(i===1){
      await page.waitForFunction(()=>{
        const s=window.inspectRange();
        return s.groups===0&&s.secondary>=2;
      },null,{timeout:25000});
      const s=await page.evaluate(()=>window.inspectRange());
      console.log('STAGED_DROP',s.stagedDrops,s.retainedPanels,s.secondary,s.piles);
      expect(s.piles).toBeGreaterThanOrEqual(2);
    }
    expect(after.piles).toBeGreaterThan(0);
    expect(after.chipBatches).toBeGreaterThan(0);
    expect(after.chipBatches).toBeLessThanOrEqual(4);
    expect(after.chipCount).toBeGreaterThan(after.chipBatches);
    console.log('CHIP_BATCHES',after.chipCount,after.chipBatches);
    await page.screenshot({path:info.outputPath('landed-'+i+'.jpg')});
    await page.keyboard.press('r');
    await page.waitForFunction(()=>window.inspectRange().destroyed===0);
    const fresh=await page.evaluate(()=>window.inspectRange());
    expect(fresh).toMatchObject({stagedDrops:0,retainedPanels:0,chipCount:0,chipBatches:0,colliders:794,piles:0,groups:0,debris:0,unstable:0});
    expect(fresh.repaired).toBeGreaterThan(74);
    expect(fresh.dirtyCells).toBeGreaterThan(0);
    expect(fresh.reactivationMs).toBeGreaterThanOrEqual(0);
    console.log('REACTIVATED',fresh.repaired,fresh.dirtyCells,fresh.reactivationMs);
    console.log('RESTORE',i,await page.evaluate(()=>window.rangeReport().rows.filter(r=>r.resetMs>0).map(r=>r.resetMs)));
  }
  const samples=await page.evaluate(()=>window.samples);
  expect(samples.filter(s=>s.loop&&s.signal)).toHaveLength(2);
  // Distinct PCM cues for the unstable state, detachment and actual contact.
  const cues=[.64,1.14,2.35].map(t=>samples.filter(s=>s.signal&&Math.abs(s.duration-t)<.001).length);
  const gains=await page.evaluate(()=>window.tearGains);
  console.log('DROP_CUES',...cues,'TEAR_GAIN',gains);
  expect(gains.some(track=>track?.some(value=>Math.abs(value-track[0])>.0001))).toBe(true);
  for(const count of cues)expect(count).toBeGreaterThanOrEqual(2);
  expect(errors).toEqual([]);
});


test('an upper group leaves rubble on the surviving floor, then resets cleanly',async({page},info)=>{
  test.setTimeout(85000);
  await page.setViewportSize({width:560,height:320});
  await page.goto(site+'?qa&profile=low&seed=25&matrix=1');
  await page.click('#start');
  await page.evaluate(()=>{
    for(const [x,z] of [[0,.14],[0,-9],[-4,-8],[4,-8],[-4,-2]])window.qaHit(x,6.4,z);
  });
  await page.waitForFunction(()=>{
    const s=window.inspectRange();
    return s.cascades>0&&s.secondary>0&&s.elevatedPiles>0;
  },null,{timeout:40000});
  const s=await page.evaluate(()=>window.inspectRange());
  expect(s.maxCompound).toBeGreaterThan(1);
  console.log('UPPER_GROUP',s.maxCompound,s.secondary,s.chains,s.elevatedPiles);
  await page.screenshot({path:info.outputPath('upper-floor.jpg')});
  const before=await page.evaluate(()=>{
    const prev=window.inspectRange().rubbleLandings;
    for(const x of [-6,-3,0,3,6])for(const z of [-1.5,-4.5,-7.5])window.qaHit(x,3.48,z);
    return {prev,n:window.inspectRange().droppingPiles};
  });
  expect(before.n).toBeGreaterThan(0);
  await page.waitForFunction(prev=>{
    const s=window.inspectRange();
    return s.rubbleLandings>prev&&s.droppingPiles===0;
  },before.prev,{timeout:30000});
  console.log('SECOND_DROP',before.n,await page.evaluate(()=>window.inspectRange().rubbleLandings));
  await page.keyboard.press('r');
  await page.waitForFunction(()=>window.inspectRange().destroyed===0);
  expect(await page.evaluate(()=>window.inspectRange())).toMatchObject({colliders:794,piles:0,elevatedPiles:0,droppingPiles:0,rubbleLandings:0,groups:0});
});

test('sleeping chip matrices survive a reorder and refresh on wake',async({page})=>{
  await page.setViewportSize({width:460,height:275});
  await page.goto(site+'?qa&profile=low');
  await page.waitForFunction(()=>window.inspectRange);
  const result=await page.evaluate(async()=>{
    const {Application}=await import('playcanvas');
    const {createChips}=await import('./src/sandbox/shards.js');
    const app=Application.getApplication(),batch=createChips(app,2);
    const piece=x=>({finish:'wood',scale:{x:1,y:1,z:1},body:{
      translation:()=>({x,y:0,z:0}),rotation:()=>({x:0,y:0,z:0,w:1})}});
    const one=piece(1),two=piece(2);
    function frame(asleep,...parts){
      batch.begin();
      for(const p of parts)batch.add(p,asleep);
      const draws=batch.flush();
      return [draws,batch.uploads];
    }
    try{
      return [frame(true,one,two),frame(true,one,two),frame(true,two),
        frame(true,two),frame(false,two),frame(true,two),frame(true,two),frame(true)];
    }finally{batch.destroy();}
  });
  expect(result).toEqual([[1,1],[1,0],[1,1],[1,0],[1,1],[1,1],[1,0],[0,0]]);
});

test('a single roof joint releases the hanging terminal and resets intact',async({page})=>{
  test.setTimeout(85000);
  await page.setViewportSize({width:600,height:330});
  await page.goto(site+'?qa&matrix=1&profile=low&seed=25');
  await page.click('#start');
  await page.waitForFunction(()=>window.inspectRange().position[1]<2);
  const before=await page.evaluate(()=>{
    for(const hit of [[-7,2,-4],[4,2,-5],[5,4,-7],[6,1,-9],[-5,2,-9]])window.qaHit(...hit);
    return window.inspectRange();
  });
  expect(before).toMatchObject({unstable:1,groups:0});
  await page.waitForFunction(()=>window.inspectRange().secondary>0,null,{timeout:40000});
  const after=await page.evaluate(()=>window.inspectRange());
  console.log('SINGLE_TILE',before.destroyed,after.cascades,after.maxCompound,after.secondary);
  expect(after.cascades).toBeGreaterThan(0);
  expect(after.maxCompound).toBe(67);
  expect(after.warningPuffs).toBe(4);
  await page.keyboard.press('r');
  await page.waitForFunction(()=>window.inspectRange().destroyed===0);
  const lastDeck=await page.evaluate(()=>{
    for(const hit of [[1,3,-1],[3,4,-4],[-4,3,-3],[-5,0,-5],[-1,3,-4]])window.qaHit(...hit);
    return window.inspectRange();
  });
  expect(lastDeck).toMatchObject({unstable:1,groups:0,shots:0});
  await page.waitForFunction(()=>window.inspectRange().secondary>0);
  const landing=await page.evaluate(()=>window.inspectRange());
  console.log('LAST_DECK',landing.cascades,landing.maxCompound,landing.contactLandings);
  expect(landing.maxCompound).toBe(62);
  expect(landing.contactLandings).toBeGreaterThan(0);
  await page.keyboard.press('r');
  await page.waitForFunction(()=>window.inspectRange().destroyed===0);
  expect(await page.evaluate(()=>window.inspectRange())).toMatchObject({colliders:794,groups:0,unstable:0,warningPuffs:0});
});

test('side plumes keep simulating outside the lens without drawing billboards',async({page})=>{
  test.setTimeout(60000);
  await page.setViewportSize({width:560,height:320});
  await page.goto(site+'?qa&seed=25&profile=low');
  await page.click('#start');
  await page.waitForFunction(()=>window.inspectRange().position[1]<2);
  const sample=await page.evaluate(async()=>{
    const pc=await import('playcanvas');
    const app=pc.Application.getApplication(),cam=app.root.findByName('View');
    // A side burst at positive camera depth would pass a near/far-only test.
    const p=cam.getPosition().clone().add(cam.forward.clone().mulScalar(5)).add(cam.right.clone().mulScalar(51));
    window.qaHit(p.x,p.y,p.z);
    return new Promise(resolve=>app.once('postrender',()=>{
      const {particles,submittedParticles}=window.inspectRange();
      resolve([particles,submittedParticles,app.root.findByName('Plume').enabled]);
    }));
  });
  expect(sample[0]).toBeGreaterThan(0);
  expect(sample.slice(1)).toEqual([0,false]);
  console.log('SIDE_PLUME',sample);
});
