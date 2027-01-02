import {site} from './site.js';
import {test,expect} from '@playwright/test';

test('Zona Cero opens a passage, simulates debris, pauses and restores both maps',async({page},info)=>{
  test.setTimeout(165000);
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.log('PAGEERROR',e.stack);});
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log('ERROR',m.text());}});
  await page.setViewportSize({width:800,height:450});
  const start=Date.now();
  await page.goto(site+'?qa');
  await page.waitForFunction(()=>['menu','error'].includes(document.body.dataset.state));
  expect(await page.locator('body').getAttribute('data-state'),errors.join(' ')).toBe('menu');
  const snapshot=async name=>{
    await page.screenshot({path:info.outputPath(name+'.jpg'),type:'jpeg',quality:72});
  };
  const read=()=>page.evaluate(()=>window.inspectRange());
  const startup=Date.now()-start;
  await page.waitForFunction(()=>window.inspectRange().colliders===794);
  await snapshot('menu');
  await page.click('#settingsButton');
  await page.uncheck('#infinite');
  await page.click('#closeSettings');
  await page.click('#start');
  const initial=await read();
  await page.waitForFunction(()=>window.inspectRange().position[1]<2);
  const sample=()=>page.evaluate(async()=>{
    const times=[];
    for(let i=0;i<21;i++) times.push(await new Promise(requestAnimationFrame));
    const delta=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b);
    return {fps:20000/(times[20]-times[0]),p95Ms:delta[18]};
  });
  console.log('RANGE_READY',startup,JSON.stringify(await sample()));
  await page.keyboard.press('p');
  await page.click('#settingsButton');
  await page.check('#low');
  await page.click('#closeSettings');
  await page.click('#start');
  await page.waitForFunction(()=>document.getElementById('game').width<800);
  console.log('RANGE_LOW',JSON.stringify(await sample()));
  const report=await page.evaluate(()=>window.rangeReport());
  console.log('BASELINE', JSON.stringify(report.rows.filter(row=>!row.low).at(-1)));
  console.log('DEVICE',JSON.stringify(report.adapter),'RANGE_PROFILE',JSON.stringify(report.rows.at(-1)));
  expect(report.rows.length).toBeGreaterThan(0);
  await info.attach('diagnostics',{body:JSON.stringify(report),contentType:'application/json'});
  await snapshot('port');
  console.log('AIM',JSON.stringify(await read()));
  await page.mouse.down();
  await page.mouse.up();
  await page.waitForFunction(()=>window.inspectRange().destroyed>0,null,{timeout:10000});
  const impact=await read();
  console.log('SANDBOX',startup,JSON.stringify(impact));
  expect(impact.shots).toBe(1);
  expect(impact.ammo).toBe(11);
  expect(impact.debris).toBeGreaterThan(0);
  await snapshot('impact');
  await page.keyboard.down('w');
  await page.keyboard.down('Shift');
  await page.waitForFunction(()=>window.inspectRange().position[2]<-1,null,{timeout:18000});
  await page.keyboard.up('Shift');
  await page.keyboard.up('w');
  await page.keyboard.press('p');
  await expect(page.locator('#start')).toBeVisible();
  expect((await read()).destroyed).toBe(impact.destroyed);
  await page.click('#reset');
  await page.waitForFunction(()=>window.inspectRange().shots===0);
  expect(await read()).toMatchObject({colliders:initial.colliders,destroyed:0,debris:0,ammo:12});
  await page.keyboard.press('p');
  await page.selectOption('#scenario','yard');
  await expect(page.locator('#start')).toContainText('Cambiar de escenario');
  // Exercise the fallback used by embedded browsers that do not support pointer lock.
  await page.evaluate(()=>{document.getElementById('game').requestPointerLock=undefined;});
  await page.click('#start');
  await page.waitForFunction(()=>window.inspectRange().colliders===89);
  await page.mouse.move(340,220);
  await page.mouse.down();
  await page.mouse.move(452,234,{steps:3});
  await page.mouse.up();
  await page.waitForFunction(()=>Math.abs(window.inspectRange().direction[0])>.01);
  await page.keyboard.press('r');
  await page.waitForFunction(()=>Math.abs(window.inspectRange().direction[0])<.001);
  await snapshot('yard');
  await page.keyboard.down('c');
  await page.waitForFunction(()=>window.inspectRange().position[1]<1.2);
  await page.keyboard.up('c');
  await page.waitForFunction(()=>window.inspectRange().position[1]>1.5);
  await page.keyboard.press('Space');
  await page.waitForFunction(()=>window.inspectRange().position[1]>2,null,{timeout:6000});
  expect(errors).toEqual([]);
});

test('touch controls can aim, launch and move a vehicle wreck',async({browser})=>{
  test.setTimeout(65000);
  const page=await browser.newPage({viewport:{width:740,height:360},hasTouch:true,isMobile:true});
  try{
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.addInitScript(()=>{
      window.hapticRequests=[];
      Object.defineProperty(navigator,'vibrate',{value:ms=>{
        window.hapticRequests.push(ms);
        // Browser permissions may deny a request. Gameplay must continue.
        throw new DOMException('Unavailable','NotAllowedError');
      }});
    });
    await page.goto(site+'?qa');
    await page.tap('#settingsButton');
    await expect(page.locator('#pulseTouch')).not.toBeChecked();
    await page.check('#pulseTouch');
    await page.check('#steadyView');
    await page.tap('#closeSettings');
    await page.tap('#start');
    await page.waitForFunction(()=>window.inspectRange().position[1]<2);
    const touch=await page.context().newCDPSession(page);
    // Swipe left and down to face the orange car parked at (-7,7).
    for(const [type,x,y] of [['touchStart',480,145],['touchMove',151,190],['touchEnd',0,0]]){
      await touch.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y}]:[]});
    }
    await page.waitForFunction(()=>window.inspectRange().direction[0]<-.5,null,{timeout:5000});
    await page.tap('#fire');
    await page.waitForFunction(()=>window.inspectRange().wrecks>0,null,{timeout:8000});
    expect(await page.evaluate(()=>window.inspectRange().wheels)).toBe(2);
    // A slow host can finish the motion before the first round trip to
    // Playwright. Compare against the parked centre, not a late sample.
    await page.waitForFunction(()=>{
      const p=window.inspectRange().wreckPosition;
      return p&&Math.hypot(p[0]+7,p[2]-7)>.05;
    },null,{timeout:6000});
    const {wreckPosition:[x,,z],shots}=await page.evaluate(()=>window.inspectRange());
    expect(shots).toBe(1);
    console.log('COUPE_TRAVEL',Math.hypot(x+7,z-7));
    const requests=await page.evaluate(()=>window.hapticRequests);
    expect(requests).toEqual([22]);
    expect(await page.evaluate(()=>window.inspectRange().settings.steadyView)).toBe(true);
    await page.tap('#pause');
    await expect(page.locator('#reset')).toBeVisible();
    expect(errors).toEqual([]);
  }finally{await page.close();}
});


test('a rear hit and a second direct pulse strip a chassis once, then reset cleanly',async({page})=>{
  test.setTimeout(85000);
  await page.setViewportSize({width:560,height:310});
  await page.addInitScript(()=>{
    window.shears=0;
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      if(Math.round(this.buffer.duration*1000)===1170)window.shears++;
      return start.apply(this,args);
    };
  });
  await page.goto(site+'?qa&matrix=1&profile=low&seed=25');
  await page.click('#start');
  await page.waitForFunction(()=>window.inspectRange().position[1]<2);
  const snapshot=()=>page.evaluate(()=>window.inspectRange());
  const first=await page.evaluate(()=>{
    window.qaHit(8.6,.85,13);
    return window.inspectRange();
  });
  expect(first).toMatchObject({wheelMasks:[2],wheels:2,attachedTyres:2,stripped:0,wrecks:1,shots:0});
  expect(first.wreckSource[0]).toBeCloseTo(8.65);
  // A half turn brings the damaged rear to the opposite side in world space.
  await page.evaluate(()=>window.qaRollWreck({x:7,y:6,z:13},{x:0,y:0,z:0},{x:0,y:1,z:0,w:0}));
  await page.waitForFunction(()=>window.inspectRange().wreckSource[0]<6);
  const turned=await snapshot();
  expect(turned.wreckSource[0]-turned.wreckPosition[0]).toBeCloseTo(-1.65);
  expect(turned.wreckSource[2]-turned.wreckPosition[2]).toBeCloseTo(-.63);
  for(let i=1;i<=2;i++){
    await page.evaluate(i=>{
      const y=4+i*4;
      if(!window.qaRollWreck({x:7,y,z:13},{x:0,y:0,z:0}))throw Error('missing chassis');
      window.qaFireFrom([7,y,16],[7,y,13]);
    },i);
    await page.waitForFunction(n=>{
      const s=window.inspectRange();
      return s.shots===n&&s.reload===0;
    },i);
    const state=await snapshot();
    console.log('CHASSIS',i,state.lastPulse,state.wheelMasks,state.stripped,state.wheels,state.score);
    expect(state).toMatchObject({wheelMasks:[3],stripped:1,wheels:4,attachedTyres:0,wrecks:1,carsBroken:1,
      score:first.score,destroyed:first.destroyed});
    expect(state.lastPulse.target).toBe(i===1?'chassis':'dynamic');
    expect(await page.evaluate(()=>window.shears)).toBe(1);
    expect(state.debris).toBeLessThanOrEqual(state.settings.debrisLimit);
  }
  // Place it away from the original wheels and debris, let Rapier settle it.
  await page.evaluate(()=>window.qaRollWreck({x:0,y:1.15,z:23},{x:0,y:0,z:0}));
  await page.waitForFunction(()=>{
    const p=window.inspectRange().wreckPosition;
    return p&&Math.abs(p[2]-23)<.3&&p[1]<.54;
  });
  await page.evaluate(async()=>{
    for(let i=0;i<8;i++)await new Promise(resolve=>requestAnimationFrame(resolve));
  });
  const settled=await snapshot();
  console.log('BARE_CHASSIS_HEIGHT',settled.wreckPosition[1]);
  expect(settled.wreckPosition[1]).toBeLessThan(.54);
  expect(settled.wreckPosition[1]).toBeGreaterThan(.42);
  await page.keyboard.press('r');
  await page.waitForFunction(()=>window.inspectRange().wrecks===0);
  expect(await snapshot()).toMatchObject({wheels:0,wheelMasks:[],stripped:0,colliders:794});
  await page.evaluate(()=>window.qaHit(5.5,.85,13));
  expect(await snapshot()).toMatchObject({wheelMasks:[1],wheels:2,stripped:0});
});

test('cabins and cargo stop virtual shots at the rendered height before and after reset',async({page})=>{
  test.setTimeout(95000);
  await page.setViewportSize({width:480,height:280});
  await page.goto(site+'?qa&matrix=1&profile=low');
  await page.click('#start');
  const probe=()=>page.evaluate(()=>[
    window.qaProbe(26.8,2.6,10),window.qaProbe(26.8,3.1,10),
    window.qaProbe(7,1.63,16),window.qaProbe(7,2,16),
    window.qaProbe(2.8,1.64,38),window.qaProbe(4.6,1.85,38)
  ]);
  const bed=()=>page.evaluate(()=>[
    window.qaProbe(3.85,1.52,38),window.qaProbe(3.85,1.35,38),
    window.qaProbe(3.85,3,35,true),window.qaProbe(3.85,3,35.845,true)
  ]);
  const profile=await bed();
  console.log('OPEN_BED',profile);
  expect(profile[0]).toBeNull();
  expect(profile[1]).toBeCloseTo(2.081,2);
  expect(profile[2]).toBeCloseTo(1.858,2);
  expect(profile[3]).toBeCloseTo(1.55,2);
  const first=await probe();
  console.log('VEHICLE_HEIGHTS',first);
  for(let i=0;i<first.length;i+=2){
    expect(first[i]).toBeGreaterThan(1.8);
    expect(first[i]).toBeLessThan(2.4);
    expect(first[i+1]).toBeNull();
  }
  await page.evaluate(()=>window.qaHit(26.8,2.6,7.95));
  await page.waitForFunction(()=>window.inspectRange().wrecks>0);
  await page.waitForFunction(()=>{
    const {cargo,wreckPosition}=window.inspectRange();
    return cargo.length===1&&Math.hypot(...cargo[0].map((v,i)=>v-wreckPosition[i]))>1.7;
  });
  console.log('FREIGHT_SPLIT',await page.evaluate(()=>window.inspectRange().cargo));
  // A second full debris budget used to delete the truck immediately.
  await page.evaluate(()=>window.qaHit(0,1.6,.14));
  expect(await page.evaluate(()=>window.inspectRange().wrecks)).toBe(1);
  await page.waitForFunction(()=>window.inspectRange().coolWrecks===1,null,{timeout:70000});
  const settled=await page.evaluate(()=>window.inspectRange());
  expect(settled.cargo).toHaveLength(1);
  expect(settled.debris).toBeLessThanOrEqual(38);
  const transfers=await page.evaluate(()=>{
    const {summary,rows}=window.rangeReport();
    return {uploads:summary.chipUploads,reused:summary.unchangedBatches,
      visible:rows.reduce((sum,r)=>sum+r.chipBatches,0)};
  });
  console.log('CHIP_STREAM',JSON.stringify(transfers));
  expect(transfers.uploads).toBeGreaterThan(0);
  expect(transfers.reused).toBeGreaterThan(0);
  expect(transfers.visible).toBe(transfers.uploads+transfers.reused);
  expect(await page.evaluate(()=>window.inspectRange().wrecks)).toBe(1);
  await page.keyboard.press('r');
  await page.waitForFunction(()=>window.inspectRange().wrecks===0);
  expect(await page.evaluate(()=>window.inspectRange().cargo)).toEqual([]);
  expect(await probe()).toEqual(first);
  await page.evaluate(()=>window.qaHit(3.85,1.35,35.85));
  await page.waitForFunction(()=>window.inspectRange().wrecks===1);
  await page.keyboard.press('r');
  await page.waitForFunction(()=>window.inspectRange().wrecks===0);
  expect(await bed()).toEqual(profile);
  expect(await page.evaluate(()=>window.inspectRange().colliders)).toBe(794);
});


test('five pulses resolve before the retry hint and the session best survives reset',async({page})=>{
  test.setTimeout(100000);
  await page.setViewportSize({width:460,height:270});
  await page.goto(site+'?matrix=1&bench=burst&profile=low&seed=25&ticks=420');
  await page.click('#settingsButton');
  await page.check('#challenge');
  await page.click('#closeSettings');
  await page.click('#start');
  await page.waitForFunction(()=>window.rangeReport()?.done&&window.inspectRange().result,null,{timeout:80000});
  const result=await page.evaluate(()=>window.inspectRange());
  expect(result.shots).toBe(5);
  expect(result.attemptScore).toBeGreaterThan(0);
  await expect(page.locator('#objective')).toContainText(result.won?'RETO LOGRADO':'FIN DEL RETO');
  await page.keyboard.press('p');
  await expect(page.locator('#record')).toContainText(String(result.attemptScore));
  await page.click('#reset');
  await page.waitForFunction(()=>window.inspectRange().shots===0);
  await expect(page.locator('#objective')).toContainText('5 disparos');
  await page.keyboard.press('p');
  await expect(page.locator('#record')).toContainText(String(result.attemptScore));
});

test('Trío completes using touch aim and real projectiles, and keeps a separate record',async({browser},info)=>{
  test.setTimeout(90000);
  const page=await browser.newPage({viewport:{width:800,height:420},hasTouch:true,isMobile:true});
  try{
    await page.goto(site+'?qa&seed=25&profile=low');
    await expect(page.locator('#playMode')).toHaveValue('free');
    await page.selectOption('#playMode','circuit');
    await expect(page.locator('#challenge')).toBeChecked();
    await expect(page.locator('#summary')).toContainText('cristal');
    await page.tap('#start');
    await page.waitForFunction(()=>window.inspectRange().position[1]<2);
    const cdp=await page.context().newCDPSession(page);
    async function drag(x,y,dx,dy){
      for(const [type,a,b] of [['touchStart',x,y],['touchMove',x+dx,y+dy],['touchEnd',0,0]])
        await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:a?[{id:4,x:a,y:b}]:[]});
    }
    // The crate in front of a window and the parked coupe to the left.
    await drag(323,156,145,33);
    await page.tap('#fire');
    await page.waitForFunction(()=>window.inspectRange().targets===3&&window.inspectRange().reload===0);
    await expect(page.locator('#objective')).toContainText('Vehículo');
    await drag(636,150,-474,12);
    await page.tap('#fire');
    await page.waitForFunction(()=>window.inspectRange().circuitResult==='won');
    const result=await page.evaluate(()=>window.inspectRange());
    console.log('ROUTE_SCORE',result.targets,result.shots,result.circuitShots);
    expect(result).toMatchObject({targets:7,shots:2,circuitShots:2,wrecks:1});
    await expect(page.locator('#objective')).toContainText('TRÍO LOGRADO');
    await page.screenshot({path:info.outputPath('trio.jpg')});
    await page.tap('#pause');
    await expect(page.locator('#carPoints')).toHaveText('50');
    const totals=await page.evaluate(()=>['piecePoints','dropPoints','carPoints','score']
      .map(id=>Number(document.getElementById(id).textContent)));
    expect(totals[0]+totals[1]+totals[2]).toBe(totals[3]);
    expect(await page.evaluate(()=>localStorage.getItem('zona-cero:best:1:port:circuit'))).toBeNull();
    const paused=await page.evaluate(()=>window.inspectRange());
    await page.selectOption('#scenario','yard');
    await expect(page.locator('#start')).toContainText('Cambiar de escenario');
    await expect(page.locator('#attemptStats')).toBeHidden();
    await expect(page.locator('#record')).toContainText('mapa · —');
    await page.selectOption('#scenario','port');
    await expect(page.locator('#record')).toContainText('mapa · 2');
    await expect(page.locator('#attemptStats')).toBeVisible();
    const again=await page.evaluate(()=>window.inspectRange());
    for(const k of ['targets','shots','score','destroyed','colliders','position','wheelMasks','wreckPosition'])
      expect(again[k],k).toEqual(paused[k]);
    await page.selectOption('#playMode','air');
    await expect(page.locator('#start')).toContainText('Iniciar nuevo reto');
    await page.selectOption('#scenario','yard');
    await page.tap('#undoSelection');
    await expect(page.locator('#scenario')).toHaveValue('port');
    await expect(page.locator('#playMode')).toHaveValue('circuit');
    await expect(page.locator('#undoSelection')).toBeHidden();
    await expect(page.locator('#record')).toContainText('mapa · 2');
    await expect(page.locator('#start')).toContainText('Continuar');
    expect(await page.evaluate(()=>window.inspectRange().targets)).toBe(7);
    // Resume free exploration of the ruins, then opt into a fresh challenge.
    await page.selectOption('#playMode','free');
    await page.tap('#start');
    await page.tap('#pause');
    await expect(page.locator('#shots')).toHaveText('2');
    await page.selectOption('#playMode','circuit');
    await expect(page.locator('#start')).toContainText('Iniciar nuevo reto');
    await page.tap('#start');
    await page.waitForFunction(()=>window.inspectRange().shots===0);
    expect(await page.evaluate(()=>window.inspectRange().targets)).toBe(0);
    await page.tap('#pause');
    await expect(page.locator('#record')).toContainText('mapa · 2');
    await page.tap('#settingsButton');
    await page.selectOption('#goalMode','points');
    await page.tap('#closeSettings');
    await expect(page.locator('#playMode')).toHaveValue('points');
    await expect(page.locator('#record')).toContainText('mapa · —');
  }finally{await page.close();}
});

test('a moving wreck clips a lamp through Rapier contact without firing a second pulse',async({page})=>{
  test.setTimeout(75000);
  await page.setViewportSize({width:480,height:300});
  await page.addInitScript(()=>{
    window.hitClips=0;
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      if(Math.round(this.buffer.duration*1000)===810)window.hitClips++;
      return start.apply(this,args);
    };
  });
  await page.goto(site+'?qa&matrix=1&profile=low&seed=74');
  await page.click('#start');
  await page.waitForFunction(()=>window.inspectRange().position[1]<2);
  const initial=await page.evaluate(()=>{
    // Set the approach after creating the wreck, clear of the two loose wheels.
    window.qaHit(6.81,1.7,9.7);
    if(!window.qaRollWreck({x:7,y:1.3,z:15.9},{x:0,y:0,z:7}))throw Error('No dynamic chassis');
    return window.inspectRange();
  });
  expect(initial).toMatchObject({destroyed:1,wrecks:1,vehicleHits:0});
  await page.waitForFunction(()=>window.inspectRange().vehicleHits===1,null,{timeout:21000}).catch(async error=>{
    console.log('WRECK_MISS',await page.evaluate(()=>window.inspectRange().wreckPosition));
    throw error;
  });
  const result=await page.evaluate(()=>window.inspectRange());
  console.log('WRECK_CONTACT',result.lastVehicleHit,result.chains,result.destroyed);
  expect(result).toMatchObject({shots:0,vehicleHits:1,chains:1,destroyed:2,wrecks:1,traces:1});
  expect(Math.abs(result.lastVehicleHit[2]-17.6)).toBeLessThan(.3);
  expect(await page.evaluate(()=>window.hitClips)).toBe(1);
  await page.keyboard.press('r');
  await page.waitForFunction(()=>!window.inspectRange().wrecks);
  expect(await page.evaluate(()=>window.inspectRange())).toMatchObject({vehicleHits:0,lastVehicleHit:null,chains:0});
});

test('WebGL loss keeps damage, releases movement and invalidates a running trial',async({page})=>{
  test.setTimeout(100000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.setViewportSize({width:480,height:300});
  const open=async(query)=>{
    await page.goto(site+'?matrix=1&profile=low&'+query);
    await page.click('#start');
    await page.waitForFunction(()=>window.rangeReport().initial);
  };
  const lose=async()=>{
    await page.evaluate(()=>{
      window.loss=document.querySelector('#game').getContext('webgl2').getExtension('WEBGL_lose_context');
      window.loss.loseContext();
    });
    await expect(page.locator('#retry')).toBeVisible({timeout:12000});
    await page.evaluate(()=>new Promise(resolve=>{
      document.querySelector('#game').addEventListener('webglcontextrestored',()=>resolve(),{once:true});
      window.loss.restoreContext();
    }));
  };
  await open('qa');
  await page.evaluate(()=>window.qaHit(7,.86,13.95));
  await page.keyboard.down('w');
  await lose();
  await expect(page.locator('body')).toHaveAttribute('data-state','paused');
  const before=await page.evaluate(()=>window.inspectRange());
  expect(before.wrecks).toBe(1);
  await page.click('#start');
  const rows=await page.evaluate(()=>window.rangeReport().rows.length);
  await page.waitForFunction(n=>window.rangeReport().rows.length>n+3&&window.rangeReport().rows.at(-1).triangles>1000,rows);
  await test.info().attach('graphics-restored',{body:await page.screenshot(),contentType:'image/png'});
  const after=await page.evaluate(()=>window.inspectRange());
  expect(after.position[2]).toBeCloseTo(before.position[2],1);
  expect(after.destroyed).toBeGreaterThanOrEqual(before.destroyed);
  expect(after.wrecks).toBe(1);
  await page.keyboard.up('w');
  await page.locator('#game').click({position:{x:200,y:130}});
  await page.waitForFunction(()=>window.inspectRange().shots===1);
  await open('bench=idle&ticks=600');
  await lose();
  await expect(page.locator('body')).toHaveAttribute('data-state','error');
  expect(await page.evaluate(()=>window.rangeReport())).toMatchObject({lostContext:true,valid:false,done:false,status:'interrupted',summary:{gpuStatus:'context-lost'}});
  expect(errors).toEqual([]);
});

test('scores in ordinary play survive reload and stay separate from another map',async({browser})=>{
  test.setTimeout(100000);
  const context=await browser.newContext({viewport:{width:660,height:350},hasTouch:true,isMobile:true});
  try{
    const page=await context.newPage();
    await page.goto(site+'?profile=low');
    await page.waitForSelector('#start');
    await page.selectOption('#playMode','points');
    await page.tap('#start');
    const ready=()=>page.waitForFunction(()=>document.querySelector('#reload').value===1);
    for(let n=1;n<=5;n++){
      await ready();
      await page.tap('#fire');
      await expect(page.locator('#shots')).toHaveText(String(n),{timeout:12000});
    }
    await page.waitForFunction(()=>localStorage.getItem('zona-cero:best:1:port:points')!==null);
    const best=await page.evaluate(()=>Number(localStorage.getItem('zona-cero:best:1:port:points')));
    expect(best).toBeGreaterThan(0);
    await page.tap('#pause');
    await page.selectOption('#scenario','yard');
    await expect(page.locator('#record')).toContainText('mapa · —');
    await page.selectOption('#playMode','circuit');
    await page.selectOption('#scenario','port');
    await expect(page.locator('#record')).toContainText('mapa · —');
    await page.selectOption('#playMode','points');
    await expect(page.locator('#record')).toContainText('mapa · '+best);
    await expect(page.locator('#shots')).toHaveText('5');
    // Another same-origin page posts a higher result while we are paused.
    const tab=await context.newPage();
    await tab.route('**/records-test.html',route=>route.fulfill({contentType:'text/html',body:'<title>test</title>'}));
    await tab.goto(new URL('records-test.html',page.url()).href);
    await tab.evaluate(value=>localStorage.setItem('zona-cero:best:1:port:points',String(value)),best+10);
    await tab.close();
    await page.bringToFront();
    await expect(page.locator('#record')).toContainText('mapa · '+(best+10));
    await expect(page.locator('#shots')).toHaveText('5');
    await page.reload();
    await page.waitForSelector('#start');
    await page.selectOption('#playMode','points');
    await page.tap('#start');
    await ready();
    await page.tap('#pause');
    await expect(page.locator('#record')).toContainText('mapa · '+(best+10));
    await page.selectOption('#scenario','yard');
    await expect(page.locator('#record')).toContainText('mapa · —');
    await expect(page.locator('#breakdown')).toBeHidden();
  }finally{await context.close();}
});

test('a held touch cannot close a five-shot challenge while a pulse is still in flight',async({browser})=>{
  test.setTimeout(105000);
  const page=await browser.newPage({viewport:{width:520,height:310},hasTouch:true,isMobile:true});
  try{
    await page.goto(site+'?qa&map=yard&profile=low&seed=25');
    await page.selectOption('#playMode','points');
    await page.tap('#settingsButton');
    await page.check('#holdFire');
    await page.tap('#closeSettings');
    await page.tap('#start');
    await page.waitForFunction(()=>window.inspectRange().position[1]<2);
    // Use the real touch path and aim above the roof to keep the ray alive
    // beyond the reload time. A fifth ordinary miss must settle on its own.
    const cdp=await page.context().newCDPSession(page);
    const send=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,
      touchPoints:x==null?[]:[{id:9,x,y}]});
    for(let n=0;n<3;n++){
      await send('touchStart',252,248);
      await send('touchMove',252,55);
      await send('touchEnd');
    }
    await page.waitForFunction(()=>window.inspectRange().direction[1]>.35);
    const {x,y,width,height}=await page.locator('#fire').boundingBox();
    await send('touchStart',x+width/2,y+height/2);
    await page.waitForFunction(()=>{
      const s=window.inspectRange();
      return s.shots>5||s.shots===5&&s.pending&&!s.reload;
    },null,{timeout:70000});
    const during=await page.evaluate(()=>window.inspectRange());
    expect(during).toMatchObject({shots:5,pending:true,reload:0});
    await page.waitForFunction(()=>window.inspectRange().shots>=6);
    await send('touchEnd');
    const after=await page.evaluate(()=>window.inspectRange());
    console.log('LAST_PULSE',during.shots,during.pending,after.shots,after.result);
    expect(after).toMatchObject({shots:6,result:'finished',attemptScore:0});
  }finally{await page.close();}
});
