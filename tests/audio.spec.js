import {test,expect} from '@playwright/test';
import {site} from './site.js';

test('Web Audio produces an impact, pauses its clock and resumes both buses',async({page})=>{
  test.setTimeout(60000);
  await page.addInitScript(()=>{
    window.clips=[];
    const delay=AudioContext.prototype.createDelay;
    const disconnect=AudioNode.prototype.disconnect;
    const pending=new Set();
    window.echoPaths=()=>[pending.size,window.echoSerial];
    window.echoSerial=0;
    AudioContext.prototype.createDelay=function(...args){
      const node=delay.apply(this,args);
      pending.add(node);
      window.echoSerial++;
      return node;
    };
    AudioNode.prototype.disconnect=function(...args){
      const value=disconnect.apply(this,args);
      if(!args.length)pending.delete(this);
      return value;
    };
    const filter=AudioContext.prototype.createBiquadFilter;
    AudioContext.prototype.createBiquadFilter=function(){
      const node=filter.call(this);
      if(!window.outdoorFilter)window.outdoorFilter=node;
      else if(window.echoSerial>0&&!window.firstReturn)window.firstReturn=node;
      return node;
    };
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      window.clips.push(Math.round(this.buffer.duration*1000));
      return start.apply(this,args);
    };
    // A parallel analyser measures the actual mix without replacing its destination.
    const compressor=AudioContext.prototype.createDynamicsCompressor;
    AudioContext.prototype.createDynamicsCompressor=function(){
      const output=compressor.call(this);
      const tap=this.createAnalyser();
      tap.fftSize=2048;
      output.connect(tap);
      const pcm=new Float32Array(tap.fftSize);
      window.mixer={ctx:this,level(){
        tap.getFloatTimeDomainData(pcm);
        return Math.sqrt(pcm.reduce((n,v)=>n+v*v,0)/pcm.length);
      }};
      return output;
    };
  });
  await page.setViewportSize({width:540,height:330});
  await page.goto(site+'?qa&profile=low&seed=25');
  const ambience=value=>page.evaluate(v=>{
    const slider=document.querySelector('#ambience');
    slider.value=v;
    slider.dispatchEvent(new Event('input'));
  },value);
  await ambience(0);
  await page.click('#start');
  await page.waitForFunction(()=>window.mixer?.ctx.state==='running'&&window.inspectRange().position[1]<2);
  await page.waitForFunction(()=>window.mixer.level()<.00001);
  await page.keyboard.down('w');
  await page.waitForFunction(()=>window.clips.includes(240));
  await page.keyboard.up('w');
  await page.keyboard.press('Space');
  await page.waitForFunction(()=>window.clips.includes(430));
  console.log('STEP_LAND',await page.evaluate(()=>window.clips));
  expect(await page.evaluate(()=>window.clips.filter(t=>t===430).length)).toBe(1);
  await page.waitForFunction(()=>window.mixer.level()<.00001);
  const peak=await page.evaluate(async()=>{
    window.qaHit(4.5,.59,1);
    let loudest=0;
    for(let n=0;n<20;n++){
      await new Promise(resolve=>setTimeout(resolve,25));
      loudest=Math.max(loudest,window.mixer.level());
    }
    return loudest;
  });
  console.log('AUDIO_IMPACT_RMS',peak);
  expect(peak).toBeGreaterThan(.001);
  await page.keyboard.press('p');
  await page.waitForFunction(()=>window.mixer.ctx.state==='suspended');
  const delta=await page.evaluate(async()=>{
    const ctx=window.mixer.ctx,t=ctx.currentTime;
    await new Promise(resolve=>setTimeout(resolve,150));
    return ctx.currentTime-t;
  });
  expect(delta).toBe(0);
  await ambience(1);
  await page.click('#start');
  await page.waitForFunction(()=>window.mixer.ctx.state==='running'&&window.mixer.level()>.0001);
  // Fly through the front panel without removing any of the decks above.
  await page.keyboard.press('f');
  await page.keyboard.down('Shift');
  await page.keyboard.down('w');
  await page.waitForFunction(()=>window.inspectRange().position[2]<-1.8);
  await page.keyboard.up('w');
  await page.keyboard.up('Shift');
  await page.waitForFunction(()=>window.inspectRange().sheltered&&window.outdoorFilter.frequency.value<1500);
  await page.waitForFunction(()=>window.firstReturn.frequency.value>3200);
  const indoor=await page.evaluate(()=>window.firstReturn.frequency.value);
  await page.evaluate(()=>{
    const [x,,z]=window.inspectRange().position;
    for(const y of [3.48,7.08,10.68])window.qaHit(x,y,z);
  });
  await page.waitForFunction(()=>!window.inspectRange().sheltered&&window.outdoorFilter.frequency.value>10000);
  await page.waitForFunction(()=>window.firstReturn.frequency.value<1600);
  console.log('RETURN_HZ',indoor,await page.evaluate(()=>window.firstReturn.frequency.value));
  console.log('OPEN_SKY_HZ',await page.evaluate(()=>window.outdoorFilter.frequency.value));
  await page.keyboard.press('p');
  await page.waitForFunction(()=>window.mixer.ctx.state==='suspended');
  const before=await page.evaluate(()=>window.echoPaths());
  await page.selectOption('#scenario','yard');
  await expect(page.locator('#start')).toContainText('Cambiar de escenario');
  expect(await page.evaluate(()=>window.echoPaths())).toEqual(before);
  await page.click('#start');
  await page.waitForFunction(()=>window.inspectRange().colliders===89);
  const after=await page.evaluate(()=>window.echoPaths());
  expect(before[0]).toBe(1);
  expect(after).toEqual([1,before[1]+1]);
  // A quiet round-trip after confirming must reuse the empty delay.
  await page.keyboard.press('p');
  await page.selectOption('#scenario','port');
  await page.click('#start');
  await page.waitForFunction(()=>window.inspectRange().colliders===794);
  expect(await page.evaluate(()=>window.echoPaths())).toEqual(after);
  console.log('ECHO_RESET',before,after);
});

test('harbor ambience changes once per map and a live shot splashes only in the channel',async({page})=>{
  test.setTimeout(75000);
  await page.setViewportSize({width:540,height:330});
  await page.addInitScript(()=>{
    const proto=AudioBufferSourceNode.prototype,start=proto.start,stop=proto.stop;
    const loops=new Set();
    window.splashes=0;
    window.beds=()=>Array.from(loops,n=>Math.round(n.buffer.duration*1000)).sort((a,b)=>a-b);
    proto.start=function(...args){
      if(this.loop)loops.add(this);
      if(Math.round(this.buffer.duration*1000)===1480)window.splashes++;
      return start.apply(this,args);
    };
    proto.stop=function(...args){
      loops.delete(this);
      return stop.apply(this,args);
    };
  });
  await page.goto(site+'?qa&matrix=1&map=port&profile=low');
  await page.click('#start');
  await page.waitForFunction(()=>window.inspectRange().position[1]<2);
  expect(await page.evaluate(()=>window.beds())).toEqual([6000,7600]);
  await page.evaluate(()=>window.qaFireFrom([-45,6,0],[-45,0,0]));
  await page.waitForFunction(()=>window.inspectRange().splashes===1);
  expect(await page.evaluate(()=>window.splashes)).toBe(1);
  expect(await page.evaluate(()=>window.inspectRange())).toMatchObject({shots:1,traces:0,destroyed:0,wakes:1});
  await page.waitForFunction(()=>window.inspectRange().reload===0);
  await page.evaluate(()=>window.qaFireFrom([-45,6,10],[-45,0,10]));
  await page.waitForFunction(()=>window.inspectRange().traces===1);
  await page.waitForFunction(()=>window.inspectRange().wakes===0);
  expect(await page.evaluate(()=>window.splashes)).toBe(1);
  await page.evaluate(()=>window.qaHit(-45,.01,-4));
  await page.waitForFunction(()=>window.inspectRange().wakes===1);
  await page.keyboard.press('r');
  await page.waitForFunction(()=>!window.inspectRange().wakes&&!window.inspectRange().splashes);
  expect(await page.evaluate(()=>window.splashes)).toBe(2);
  await page.keyboard.press('p');
  await page.selectOption('#scenario','yard');
  expect(await page.evaluate(()=>window.beds())).toEqual([6000,7600]);
  await page.click('#start');
  // The previous R already cleared splashes. Wait for the actual world swap.
  await page.waitForFunction(()=>window.inspectRange().activeScenario==='yard');
  expect(await page.evaluate(()=>window.inspectRange().splashes)).toBe(0);
  expect(await page.evaluate(()=>window.beds())).toEqual([4000,6000]);
  await page.keyboard.press('f');
  await page.keyboard.down('Shift');
  await page.keyboard.down('a');
  await page.waitForFunction(()=>window.inspectRange().position[0]<-31);
  await page.keyboard.up('a');
  await page.keyboard.up('Shift');
  await page.waitForFunction(()=>window.beds().includes(3800));
  console.log('WATERFRONT',await page.evaluate(()=>window.beds()));
  await page.keyboard.press('r');
  await page.waitForFunction(()=>window.inspectRange().position[0]>-1);
  expect(await page.evaluate(()=>window.beds())).toEqual([4000,6000]);
});

test('the wreck tail follows its chassis across the stereo field while the blast stays put',async({page})=>{
  test.setTimeout(60000);
  await page.setViewportSize({width:520,height:300});
  await page.addInitScript(()=>{
    const links=new WeakMap(),history=new WeakMap();
    const update=AudioParam.prototype.setTargetAtTime;
    AudioParam.prototype.setTargetAtTime=function(value,...more){
      if(!history.has(this))history.set(this,[]);
      history.get(this).push(value);
      return update.call(this,value,...more);
    };
    const connect=AudioNode.prototype.connect,start=AudioBufferSourceNode.prototype.start;
    AudioNode.prototype.connect=function(node,...rest){
      links.set(this,node);
      return connect.call(this,node,...rest);
    };
    window.stereo={};
    AudioBufferSourceNode.prototype.start=function(...args){
      const id=Math.round(this.buffer.duration*1000);
      if(id===2860||id===1940){
        const node=links.get(links.get(this));
        window.stereo[id]=history.get(node.pan);
      }
      return start.apply(this,args);
    };
  });
  await page.goto(site+'?qa&matrix=1&seed=25&map=port&profile=low');
  await page.click('#start');
  await page.waitForFunction(()=>window.inspectRange().position[1]<2);
  const result=await page.evaluate(async()=>{
    const pc=await import('playcanvas');
    const app=pc.Application.getApplication();
    const after=()=>new Promise(resolve=>app.once('postrender',()=>resolve()));
    window.qaHit(7,.8,13);
    for(const x of [8,-8]){
      if(!window.qaRollWreck({x,y:5,z:13},{x:0,y:0,z:0}))throw Error('missing wreck');
      await after();
    }
    return window.stereo;
  });
  console.log('MOVING_AUDIO',result);
  expect(result[2860][0]).toBeGreaterThan(.4);
  expect(result[2860].at(-1)).toBeLessThan(-.4);
  expect(result[1940].every(x=>x>=0)).toBe(true);
});

test('heavy contacts use the canal or the deck without spending a shot',async({page})=>{
  test.setTimeout(70000);
  await page.addInitScript(()=>{
    const start=AudioBufferSourceNode.prototype.start;
    window.soaks=window.hisses=0;
    AudioBufferSourceNode.prototype.start=function(...args){
      if(Math.round(this.buffer.duration*1000)===1480)window.soaks++;
      if(Math.round(this.buffer.duration*1000)===1630)window.hisses++;
      return start.apply(this,args);
    };
  });
  await page.goto(site+'?qa&matrix=1&map=port&profile=low&seed=25');
  await page.click('#start');
  await page.waitForFunction(()=>window.inspectRange().position[1]<2);
  for(const z of [0,10]){
    expect(await page.evaluate(z=>{
      window.qaHit(7,.8,13);
      return window.qaRollWreck({x:-45,y:3,z},{x:0,y:-4,z:0});
    },z)).toBe(true);
    await page.waitForFunction(()=>window.inspectRange().heavyLandings>0);
    const state=await page.evaluate(()=>window.inspectRange());
    expect(state.waterLandings>0).toBe(z===0);
    expect(state.quenched).toBe(z===0?1:0);
    if(z===0)await page.waitForFunction(()=>window.inspectRange().steamPuffs>0);
    const after=await page.evaluate(()=>[window.hisses,window.inspectRange().coolWrecks,window.inspectRange().steamPuffs]);
    console.log('STEAM',z,state.quenched,after);
    expect(after[0]).toBe(1);
    expect(after[1]).toBe(z===0?1:0);
    if(z===10)expect(after[2]).toBe(0);
    expect(await page.evaluate(()=>window.soaks)).toBe(1);
    expect(state.wakes>0).toBe(z===0);
    expect(state.splashes).toBe(0);
    expect(state.shots).toBe(0);
    await page.keyboard.press('r');
    await page.waitForFunction(()=>window.inspectRange().destroyed===0);
    expect(await page.evaluate(()=>window.inspectRange())).toMatchObject({heavyLandings:0,waterLandings:0,wakes:0,quenched:0,steamPuffs:0});
  }
});

test('a live blast loses its muffled tail when the terminal door opens',async({page})=>{
  test.setTimeout(60000);
  await page.addInitScript(()=>{
    const links=new WeakMap(),connect=AudioNode.prototype.connect;
    AudioNode.prototype.connect=function(dest,...args){
      links.set(this,dest);
      return connect.call(this,dest,...args);
    };
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      if(!window.behindDoor&&Math.round(this.buffer.duration*1000)===1940){
        const pan=links.get(links.get(this));
        window.behindDoor=links.get(pan);
      }
      return start.apply(this,args);
    };
  });
  await page.setViewportSize({width:480,height:300});
  await page.goto(site+'?qa&matrix=1&map=port&profile=low&seed=25');
  await page.click('#start');
  await page.waitForFunction(()=>window.inspectRange().position[1]<1.64);
  await page.evaluate(()=>window.qaHit(0,1.62,-4.5));
  await page.waitForFunction(()=>window.behindDoor?.frequency?.value<1700,null,{timeout:5000});
  const blocked=await page.evaluate(()=>window.behindDoor.frequency.value);
  await page.evaluate(()=>window.qaHit(0,1.62,0));
  await page.waitForFunction(()=>window.behindDoor.frequency.value>14000,null,{timeout:5000});
  console.log('DOOR_FILTER_HZ',blocked,await page.evaluate(()=>window.behindDoor.frequency.value));
});

test('a denied mixer retries on reset and softens impacts without muting the game',async({page})=>{
  test.setTimeout(70000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.setViewportSize({width:550,height:330});
  await page.goto(site+'?qa&matrix=1&profile=low');
  await page.waitForSelector('#start');
  await page.evaluate(()=>{
    const Context=window.AudioContext;
    window.AudioContext=class extends Context{
      constructor(){
        if(!window.audioAllowed)throw new DOMException('Blocked','NotAllowedError');
        super();
        window.liveContext=this;
      }
    };
    const connect=AudioNode.prototype.connect;
    const links=new WeakMap();
    AudioNode.prototype.connect=function(to,...args){
      const result=connect.call(this,to,...args);
      links.set(this,to);
      return result;
    };
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      const ms=Math.round(this.buffer.duration*1000);
      if(ms===670)window.launchBus=links.get(links.get(this));
      if(ms===400)window.cellBus=links.get(links.get(this));
      return start.apply(this,args);
    };
  });
  await page.click('#start');
  await page.waitForFunction(()=>!document.getElementById('soundStatus').hidden);
  await page.click('#game',{position:{x:250,y:170}});
  await page.waitForFunction(()=>window.inspectRange().destroyed>0);
  await page.keyboard.press('p');
  await page.click('#settingsButton');
  await expect(page.locator('#soundStatus')).toBeVisible();
  await page.check('#softImpact');
  await page.click('#closeSettings');
  await page.evaluate(()=>{window.audioAllowed=true;});
  await page.click('#reset');
  await page.waitForFunction(()=>window.liveContext?.state==='running'&&window.inspectRange().shots===0);
  await page.click('#game',{position:{x:250,y:170}});
  await page.waitForFunction(()=>window.cellBus&&window.launchBus);
  const result=await page.evaluate(()=>[window.launchBus.gain.value,window.cellBus.gain.value,
    document.getElementById('soundStatus').hidden,window.inspectRange().shots]);
  console.log('SOFT_IMPACT',result);
  expect(result[0]).toBeCloseTo(.42,2);
  expect(result[1]).toBeCloseTo(.9,2);
  expect(result.slice(2)).toEqual([true,1]);
  expect(errors).toEqual([]);
});

test('a trunk carries its crown into the fall, sounds once and clears on reset',async({page})=>{
  test.setTimeout(80000);
  await page.setViewportSize({width:560,height:300});
  await page.addInitScript(()=>{
    window.rustles=0;
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      if(Math.round(this.buffer.duration*1000)===1270)window.rustles++;
      return start.apply(this,args);
    };
  });
  await page.goto(site+'?qa&matrix=1&profile=low&seed=25');
  await page.click('#start');
  await page.waitForFunction(()=>window.inspectRange().colliders===794);
  await page.evaluate(()=>window.qaFireFrom([-12,1.4,6],[-12,1.4,3]));
  await page.waitForFunction(()=>window.qaTrees()[0]?.up<.56&&window.inspectRange().reload===0);
  const {state,trees,rustles}=await page.evaluate(()=>({
    state:window.inspectRange(),trees:window.qaTrees(),rustles:window.rustles
  }));
  console.log('CANOPY_FALL',state.destroyed,state.debris,rustles,JSON.stringify(trees));
  console.log('LEAVES',state.activeLeaves,state.particles);
  expect(state.activeLeaves).toBeGreaterThan(0);
  expect(state.particles).toBeLessThanOrEqual(52);
  expect(state.lastPulse.target).toBe('tree');
  expect(trees).toHaveLength(1);
  expect(rustles).toBe(1);
  expect(state.shots).toBe(1);
  expect(state.score).toBe(state.destroyed*10);
  expect(state.debris).toBeLessThanOrEqual(38);
  await page.keyboard.press('r');
  await page.waitForFunction(()=>window.inspectRange().destroyed===0);
  expect(await page.evaluate(()=>window.qaTrees())).toEqual([]);
  expect(await page.evaluate(()=>window.inspectRange())).toMatchObject({score:0,colliders:794,debris:0,activeLeaves:0});
});
