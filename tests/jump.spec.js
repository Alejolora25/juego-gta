import {test,expect} from '@playwright/test';
import {site} from './site.js';

test('a second press during the last part of a fall carries through landing in Rapier',async({page})=>{
  test.setTimeout(60000);
  await page.setViewportSize({width:480,height:300});
  await page.goto(site+'?qa&matrix=1&profile=low&seed=25');
  await page.click('#start');
  await page.waitForFunction(()=>window.inspectRange().position[1]<1.635);
  await page.keyboard.press('t');
  await page.keyboard.press('Space');
  const heights=await page.evaluate(async()=>{
    let top=0,pressed=null,low=Infinity;
    const start=performance.now();
    while(performance.now()-start<40000){
      await new Promise(requestAnimationFrame);
      const y=window.inspectRange().position[1];
      if(pressed===null){
        top=Math.max(top,y);
        if(top>2.4&&y<1.97){
          pressed=y;
          for(const event of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(event,{code:'Space'}));
        }
      }else{
        low=Math.min(low,y);
        if(y>2.4)return {top,pressed,low,again:y};
      }
    }
    return {top,pressed,low,again:0};
  });
  console.log('BUFFERED_JUMP',heights);
  expect(heights.pressed).toBeGreaterThan(1.66);
  expect(heights.low).toBeLessThan(heights.pressed);
  expect(heights.again).toBeGreaterThan(2.4);
});
