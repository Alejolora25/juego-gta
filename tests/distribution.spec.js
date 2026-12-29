import {site} from './site.js';
import {test,expect} from '@playwright/test';


test('Pages subpath loads the distribution, diagnostic run and diagnostics link',async({page})=>{
  test.setTimeout(90000);
  const failures=[];
  page.on('pageerror',e=>failures.push(e.message));
  page.on('response',r=>{
    if(new URL(r.url()).origin===new URL(site).origin&&
       (!r.url().startsWith(site)||r.status()>=400))failures.push(r.url());
  });
  await page.setViewportSize({width:600,height:360});
  await page.goto(site+'?bench=collapse&profile=low&seed=25&ticks=270');
  await page.click('#start');
  await page.waitForFunction(()=>window.rangeReport()?.done,null,{timeout:60000});
  const {summary,rows,adapter}=await page.evaluate(()=>window.rangeReport());
  const state=await page.evaluate(()=>window.inspectRange());
  console.log('PORT_COLLAPSE',JSON.stringify({summary,adapter,state}));
  for(const key of ['ttfbMs','htmlDownloadMs','playcanvasFetchMs','rapierFetchMs','clickToPlayMs']){
    expect(summary[key],key).toBeGreaterThanOrEqual(0);
  }
  expect(summary.firstPlayMs).toBeGreaterThan(summary.clickToPlayMs);
  expect(state.maxCompound).toBe(74);
  expect(state.destroyed).toBeGreaterThan(74);
  expect(rows.some(r=>r.particles>0)).toBeTruthy();
  expect(rows.some(r=>r.triangles>0)).toBeTruthy();
  expect(summary.p99).toBeGreaterThanOrEqual(summary.p50);
  const download=page.waitForEvent('download');
  await page.keyboard.press('j');
  expect((await download).suggestedFilename()).toMatch(/collapse-25\.json$/);
  await page.keyboard.press('p');
  await expect(page.locator('a[href="./bench.html"]')).toBeVisible();
  expect(failures).toEqual([]);
});

test('three concurrent touch pointers drive, look and fire in a single gesture',async({browser})=>{
  test.setTimeout(60000);
  const page=await browser.newPage({viewport:{width:740,height:360},isMobile:true,hasTouch:true});
  try{
    await page.goto(site+'?qa&map=yard&profile=low');
    await page.tap('#settingsButton');
    await page.check('#leftHand');
    await page.check('#autoRun');
    await page.uncheck('#tapShot');
    await page.locator('#padInset').fill('45');
    await page.locator('#padSize').fill('125');
    await page.tap('#closeSettings');
    await page.tap('#start');
    const cdp=await page.context().newCDPSession(page);
    const send=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
    const center=async(selector,id)=>{
      const b=await page.locator(selector).boundingBox();
      return {x:b.x+b.width/2,y:b.y+b.height/2,id};
    };
    const stick=await center('#stick',1),fire=await center('#fire',3);
    expect(stick.x).toBeGreaterThan(580);
    expect(fire.x).toBeLessThan(160);
    const look={x:365,y:135,id:2};
    await send('touchStart',stick);
    await send('touchStart',stick,look);
    stick.y-=45;
    look.x+=95;
    await send('touchMove',stick,look);
    await send('touchStart',stick,look,fire);
    await page.waitForFunction(()=>{
      const s=window.inspectRange();
      return s.shots===1&&s.position[2]<15.6&&Math.abs(s.direction[0])>.05;
    });
    await send('touchEnd');
    await page.waitForFunction(()=>window.inspectRange().reload===0);
    await page.touchscreen.tap(350,168);
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))));
    const before=await page.evaluate(()=>window.inspectRange());
    expect(before.shots).toBe(1);
    // Two thumbs only. Extend the stick, then drag out of Fire without releasing.
    const pad=await center('#stick',5),aim=await center('#fire',6);
    await send('touchStart',pad);
    pad.y-=70;
    await send('touchMove',pad);
    await send('touchStart',pad,aim);
    aim.x+=110;
    await send('touchMove',pad,aim);
    await page.waitForFunction(direction=>{
      const s=window.inspectRange();
      return s.running&&s.shots===2&&Math.abs(s.direction[0]-direction)>.05;
    },before.direction[0]);
    // Rotating with two fingers still held must not leave a sprint latched.
    await page.setViewportSize({width:360,height:740});
    await page.waitForFunction(()=>!window.inspectRange().running);
    await expect(page.locator('#stick i')).toHaveCSS('transform','none');
    await send('touchCancel');
    await page.setViewportSize({width:740,height:360});
    await page.tap('#pause');
    await expect(page.locator('#reset')).toBeVisible();
  }finally{await page.close();}
});

test('seeded resets release bodies and preserve settings for the new session',async({page})=>{
  test.setTimeout(85000);
  await page.setViewportSize({width:480,height:320});
  await page.goto(site+'?map=yard&bench=resets&ticks=200&profile=low');
  await page.click('#start');
  await page.waitForFunction(()=>window.rangeReport()?.done,null,{timeout:55000});
  const row=await page.evaluate(()=>window.rangeReport().rows.at(-1));
  expect(row).toMatchObject({resets:3,scenario:'yard',colliders:89,awake:0,sleeping:0,profile:'low'});
  await page.keyboard.press('f');
  await page.keyboard.press('t');
  await page.keyboard.down('Space');
  await page.waitForFunction(()=>window.inspectRange().position[1]>2.6);
  await page.keyboard.up('Space');
  await page.keyboard.press('f');
  await page.waitForFunction(()=>window.inspectRange().position[1]<2);
});


test('touch zones remain separate after rotation at maximum size and inset',async({browser})=>{
  const page=await browser.newPage({viewport:{width:800,height:420},hasTouch:true,isMobile:true});
  try{
    await page.goto(site+'?qa&profile=low');
    await page.tap('#settingsButton');
    await page.locator('#padInset').fill('60');
    await page.locator('#padSize').fill('125');
    await page.check('#challenge');
    await page.check('#showFps');
    await page.selectOption('#goalMode','air');
    await page.tap('#closeSettings');
    await page.tap('#start');
    await expect(page.locator('#objective')).toContainText('Desprende');
    for(const [width,height] of [[800,420],[640,360],[480,270],[360,740]]){
      await page.setViewportSize({width,height});
      const overlaps=await page.evaluate(()=>{
        const zones=['#stick','#run','#crouch','#jump','#fire','.weapon','#pause','.reticle','#objective','.readout','#focusAim','#fly','#slow','#fps'];
        const boxes=zones.map(s=>document.querySelector(s).getBoundingClientRect());
        const bad=[];
        for(const [i,r] of boxes.entries()){
          if(!r.width||!r.height||r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight)bad.push(zones[i]);
          for(let j=0;j<i;j++){
            const b=boxes[j];
            if(r.left<b.right&&r.right>b.left&&r.top<b.bottom&&r.bottom>b.top)bad.push(zones[i]+' '+zones[j]);
          }
        }
        return bad;
      });
      expect(overlaps,width+'×'+height).toEqual([]);
    }
  }finally{await page.close();}
});


test('touch and audio preferences persist in play and stay isolated from benchmarks',async({browser})=>{
  test.setTimeout(65000);
  const page=await browser.newPage({viewport:{width:360,height:740},isMobile:true,hasTouch:true});
  try{
    await page.goto(site+'?profile=low');
    await page.tap('#settingsButton');
    await page.check('#leftHand');
    await page.uncheck('#tapShot');
    await page.check('#swipeTurn');
    await page.locator('#volume').fill('0');
    await page.locator('#focusGain').fill('0.35');
    await page.reload();
    await page.tap('#settingsButton');
    await expect(page.locator('#leftHand')).toBeChecked();
    await expect(page.locator('#tapShot')).not.toBeChecked();
    await expect(page.locator('#swipeTurn')).toBeChecked();
    await expect(page.locator('#volume')).toHaveValue('0');
    await expect(page.locator('#focusGain')).toHaveValue('0.35');
    await page.goto(site+'?qa&profile=low');
    await page.tap('#settingsButton');
    await expect(page.locator('#leftHand')).not.toBeChecked();
    await expect(page.locator('#tapShot')).toBeChecked();
    expect(await page.locator('#focusGain').evaluate(e=>e.valueAsNumber)).toBe(.6);
    await page.goto(site+'?profile=low');
    await page.tap('#settingsButton');
    await page.tap('#resetControls');
    await expect(page.locator('#leftHand')).not.toBeChecked();
    await expect(page.locator('#tapShot')).toBeChecked();
    await expect(page.locator('#swipeTurn')).not.toBeChecked();
    expect(await page.locator('#volume').evaluate(e=>e.valueAsNumber)).toBe(.5);
  }finally{await page.close();}
});

test('optional tap crouch and held trigger release cleanly in flight, on cancel and on pause',async({browser})=>{
  test.setTimeout(85000);
  const page=await browser.newPage({viewport:{width:720,height:340},isMobile:true,hasTouch:true});
  try{
    await page.goto(site+'?qa&profile=low&map=yard');
    await page.tap('#settingsButton');
    await page.check('#toggleCrouch');
    await page.check('#holdFire');
    await page.tap('#closeSettings');
    await page.tap('#start');
    await page.waitForFunction(()=>window.inspectRange().position[1]<2);
    await page.tap('#crouch');
    await page.waitForFunction(()=>window.inspectRange().position[1]<1.1);
    await page.tap('#fly');
    await expect(page.locator('#jump')).toHaveText('Subir');
    await expect(page.locator('#crouch')).toHaveAttribute('aria-pressed','false');
    const cdp=await page.context().newCDPSession(page);
    async function press(selector){
      const {x,y,width,height}=await page.locator(selector).boundingBox();
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x+width/2,y:y+height/2,id:1}]});
    }
    const release=()=>cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});
    await press('#jump');
    await page.waitForFunction(()=>window.inspectRange().position[1]>2.1);
    await release();
    await page.tap('#fly');
    await expect(page.locator('#jump')).toHaveText('Saltar');
    await press('#fire');
    await page.waitForFunction(()=>window.inspectRange().shots>=2);
    await release();
    await page.waitForFunction(()=>window.inspectRange().reload===0);
    expect(await page.evaluate(()=>window.inspectRange().shots)).toBe(2);
    await press('#fire');
    await page.waitForFunction(()=>window.inspectRange().shots===3);
    await page.keyboard.press('p');
    await release();
    await page.tap('#start');
    await page.waitForFunction(()=>window.inspectRange().reload===0);
    expect(await page.evaluate(()=>window.inspectRange().shots)).toBe(3);
  }finally{await page.close();}
});

test('particles behind the player age without sending billboards to WebGL',async({page})=>{
  test.setTimeout(55000);
  await page.setViewportSize({width:460,height:270});
  await page.goto(site+'?qa&profile=low&seed=25&matrix=1');
  await page.click('#start');
  await page.waitForFunction(()=>window.inspectRange().position[1]<2);
  await page.evaluate(()=>window.qaHit(3,1,35));
  await page.waitForFunction(()=>window.rangeReport().summary.particleSkips>0);
  const first=await page.evaluate(()=>window.rangeReport().rows.find(r=>r.particleSkips>0));
  expect(first.particleSkips).toBe(first.particles);
  expect(first.particles).toBeGreaterThan(0);
  console.log('HIDDEN_PLUME',first.particleSkips);
  await page.keyboard.press('r');
  await page.waitForFunction(()=>window.inspectRange().destroyed===0);
  await page.evaluate(()=>window.qaHit(0,1.4,0));
  await page.waitForFunction(()=>window.rangeReport().rows.some(r=>r.particles>0&&r.particleSkips===0));
});

// Real touch capture on both targets, including the transition between them.
test('a held trigger takes over aim without replaying hidden movement',async({browser})=>{
  test.setTimeout(70000);
  const page=await browser.newPage({viewport:{width:760,height:360},isMobile:true,hasTouch:true});
  try{
    await page.goto(site+'?qa&map=yard&profile=low');
    await page.tap('#settingsButton');
    await page.check('#swipeTurn');
    await page.tap('#closeSettings');
    await page.tap('#start');
    const cdp=await page.context().newCDPSession(page);
    const send=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
    const fire=await page.locator('#fire').boundingBox();
    const a={x:263,y:160,id:1},b={x:fire.x+fire.width/2,y:fire.y+fire.height/2,id:2};
    await page.evaluate(()=>{
      const canvas=document.querySelector('#game');
      canvas.addEventListener('pointerdown',e=>window.sceneFinger=e.pointerId,{once:true});
    });
    await send('touchStart',a);
    await send('touchStart',a,b);
    b.x-=125;
    a.x+=140;
    await send('touchMove',a,b);
    await page.waitForFunction(()=>window.inspectRange().shots===1&&window.inspectRange().direction[0]>.32);
    const x=()=>page.evaluate(()=>window.inspectRange().direction[0]);
    const peak=await x();
    a.x-=20;
    await send('touchMove',a,b);
    await page.waitForFunction(v=>window.inspectRange().direction[0]<v-.01,peak);
    const before=await x();
    const correction=(Math.asin(peak)-Math.asin(before))*180/Math.PI;
    console.log('AIM_CORRECTION',correction);
    expect(correction).toBeCloseTo(2.3,1);
    // CDP ends all contacts together. Release the scene capture alone
    // and send one more move so the browser dispatches lostpointercapture.
    await page.evaluate(()=>document.querySelector('#game').releasePointerCapture(window.sceneFinger));
    a.x++;
    await send('touchMove',a,b);
    b.x-=28;
    await send('touchMove',a,b);
    await page.waitForFunction(v=>window.inspectRange().direction[0]<v-.02,before);
    expect(before-await x()).toBeLessThan(.085);
    await send('touchCancel');
    await page.waitForFunction(()=>window.inspectRange().reload===0);
    expect(await page.evaluate(()=>window.inspectRange().shots)).toBe(1);
  }finally{await page.close();}
});
