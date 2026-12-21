import {test,expect} from '@playwright/test';

test('Zona Cero opens a passage, simulates debris, pauses and restores both maps',async({page},info)=>{
  test.setTimeout(165000);
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.log('PAGEERROR',e.stack);});
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log('ERROR',m.text());}});
  await page.setViewportSize({width:800,height:450});
  const start=Date.now();
  await page.goto('http://127.0.0.1:4173/sandbox.html?qa');
  await page.waitForFunction(()=>['menu','error'].includes(document.body.dataset.state));
  expect(await page.locator('body').getAttribute('data-state'),errors.join(' ')).toBe('menu');
  const snapshot=async name=>{
    const bytes=await page.screenshot({path:info.outputPath(name+'.jpg'),type:'jpeg',quality:72});
    if(process.env.CI)console.log('REVIEW_'+name+' '+bytes.toString('base64'));
  };
  const read=()=>page.evaluate(()=>window.inspectRange());
  const startup=Date.now()-start;
  await page.waitForFunction(()=>window.inspectRange().fps>0);
  await snapshot('menu');
  await page.click('#settingsButton');
  await page.uncheck('#infinite');
  await page.click('#closeSettings');
  await page.click('#start');
  const initial=await read();
  await page.waitForFunction(()=>window.inspectRange().position[0]===0);
  const timing=await page.evaluate(async()=>{
    const times=[];
    for(let i=0;i<21;i++) times.push(await new Promise(requestAnimationFrame));
    const delta=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b);
    return {fps:20000/(times[20]-times[0]),p95Ms:delta[18]};
  });
  console.log('RANGE_READY',startup,JSON.stringify(timing));
  await snapshot('port');
  await page.mouse.click(400,225);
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
  await page.waitForFunction(()=>window.inspectRange().colliders<200);
  await page.click('#start');
  await page.mouse.move(470,245);
  if(!await page.evaluate(()=>!!document.pointerLockElement)){
    await page.mouse.down();await page.mouse.move(550,260);await page.mouse.up();
  }
  await page.waitForFunction(()=>Math.abs(window.inspectRange().direction[0])>.01);
  await snapshot('yard');
  expect(errors).toEqual([]);
});
