import {test,expect} from '@playwright/test';

const site='http://127.0.0.1:4173/juego-gta/';

test('Pages subpath loads the distribution, diagnostic run and both mode links',async({page})=>{
  test.setTimeout(90000);
  const failures=[];
  page.on('pageerror',e=>failures.push(e.message));
  page.on('response',r=>{
    if(r.url().startsWith('http://127.0.0.1:4173/')&&
       (!r.url().startsWith(site)||r.status()>=400))failures.push(r.url());
  });
  await page.setViewportSize({width:600,height:360});
  await page.goto(site+'sandbox.html?bench=collapse&profile=low&seed=25&ticks=270');
  await page.click('#start');
  await page.waitForFunction(()=>window.rangeReport()?.done,null,{timeout:60000});
  const {summary,rows,adapter}=await page.evaluate(()=>window.rangeReport());
  const state=await page.evaluate(()=>window.inspectRange());
  console.log('PORT_COLLAPSE',JSON.stringify({summary,adapter,state}));
  expect(state.maxCompound).toBe(74);
  expect(state.destroyed).toBeGreaterThan(74);
  expect(rows.some(r=>r.particles>0)).toBeTruthy();
  expect(rows.some(r=>r.triangles>0)).toBeTruthy();
  expect(summary.p99).toBeGreaterThanOrEqual(summary.p50);
  const download=page.waitForEvent('download');
  await page.keyboard.press('j');
  expect((await download).suggestedFilename()).toMatch(/collapse-25\.json$/);
  await page.keyboard.press('p');
  await page.locator('a[href="./index.html"]').click();
  await page.waitForFunction(()=>typeof document.querySelector('#play')?.onclick==='function');
  await page.locator('a[href="./sandbox.html"]').click();
  await expect(page.locator('#start')).toBeVisible({timeout:20000});
  expect(failures).toEqual([]);
});

test('three concurrent touch pointers drive, look and fire in a single gesture',async({browser})=>{
  test.setTimeout(60000);
  const page=await browser.newPage({viewport:{width:740,height:360},isMobile:true,hasTouch:true});
  try{
    await page.goto(site+'sandbox.html?qa&map=yard&profile=low');
    await page.tap('#start');
    const cdp=await page.context().newCDPSession(page);
    const send=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
    const center=async(selector,id)=>{
      const b=await page.locator(selector).boundingBox();
      return {x:b.x+b.width/2,y:b.y+b.height/2,id};
    };
    const stick=await center('#stick',1),fire=await center('#fire',3);
    const look={x:400,y:150,id:2};
    await send('touchStart',stick);
    await send('touchStart',stick,look);
    stick.y-=36;
    look.x+=95;
    await send('touchMove',stick,look);
    await send('touchStart',stick,look,fire);
    await page.waitForFunction(()=>{
      const s=window.inspectRange();
      return s.shots===1&&s.position[2]<15.6&&Math.abs(s.direction[0])>.05;
    });
    await send('touchEnd');
    await page.tap('#pause');
    await expect(page.locator('#reset')).toBeVisible();
  }finally{await page.close();}
});

test('seeded resets release bodies and preserve settings for the new session',async({page})=>{
  test.setTimeout(85000);
  await page.setViewportSize({width:480,height:320});
  await page.goto(site+'sandbox.html?map=yard&bench=resets&ticks=200&profile=low');
  await page.click('#start');
  await page.waitForFunction(()=>window.rangeReport()?.done,null,{timeout:55000});
  const row=await page.evaluate(()=>window.rangeReport().rows.at(-1));
  expect(row).toMatchObject({resets:3,scenario:'yard',colliders:85,awake:0,sleeping:0,profile:'low'});
  await page.keyboard.press('f');
  await page.keyboard.press('t');
  await page.keyboard.down('Space');
  await page.waitForFunction(()=>window.inspectRange().position[1]>2.6);
  await page.keyboard.up('Space');
  await page.keyboard.press('f');
  await page.waitForFunction(()=>window.inspectRange().position[1]<2);
});
