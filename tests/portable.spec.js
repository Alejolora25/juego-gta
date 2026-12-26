import {test,expect} from '@playwright/test';
import {pathToFileURL} from 'node:url';

test('local HTML opens without HTTP and navigates to the series tool',async({page})=>{
  test.setTimeout(90000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.setViewportSize({width:640,height:360});
  await page.addInitScript(()=>{
    const close=AudioContext.prototype.close;
    AudioContext.prototype.close=function(){
      window.parent.closedAudio=(window.parent.closedAudio??0)+1;
      return close.call(this);
    };
  });
  await page.goto(pathToFileURL('preview/Zona-Cero-V3.html').href);
  await expect(page.locator('#start')).toBeVisible({timeout:30000});
  await page.click('a[href="#series"]');
  await expect(page.locator('#go')).toBeVisible();
  await page.click('#xiaomi');
  await expect(page.locator('#cases input:checked')).toHaveCount(8);
  await expect(page.locator('#reference')).toBeVisible();
  await page.click('#go');
  await expect(page.frameLocator('iframe').locator('#hud')).toBeVisible({timeout:30000});
  const size=await page.frameLocator('iframe').locator('#game').evaluate(el=>[el.width,el.height]);
  expect(size).toEqual([557,213]);
  await page.click('#stop');
  await expect(page.locator('iframe')).toHaveCount(0);
  await expect(page.locator('#go')).toBeEnabled();
  expect(await page.evaluate(()=>window.closedAudio)).toBe(1);
  await page.click('a[href="#diagnostic"]');
  await expect(page.locator('#start')).toBeVisible({timeout:30000});
  expect(errors).toEqual([]);
});