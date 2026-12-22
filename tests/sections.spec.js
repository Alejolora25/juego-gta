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
  await page.waitForFunction(()=>window.inspectRange().colliders===85);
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
  expect(end.debris).toBeLessThanOrEqual(38);
  await page.keyboard.press('r');
  await page.waitForFunction(()=>window.inspectRange().destroyed===0);
  expect(await page.evaluate(()=>window.inspectRange().colliders)).toBe(85);
  expect(errors).toEqual([]);
});
