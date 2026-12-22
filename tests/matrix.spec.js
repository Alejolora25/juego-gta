import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {site} from './site.js';

test('mobile matrix completes two runs and exports verified data',async({browser})=>{
  test.setTimeout(210000);
  const page=await browser.newPage({viewport:{width:500,height:310},hasTouch:true,isMobile:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  try{
    await page.goto(site+'bench.html');
    await expect(page.locator('#profiles input')).toHaveCount(6);
    await expect(page.locator('#cases input:checked')).toHaveCount(8);
    await page.locator('#cases input').evaluateAll(els=>els.forEach(e=>e.checked=['shot','resets'].includes(e.value)));
    await page.selectOption('#map','yard');
    await page.tap('#go');
    await expect(page.locator('#message')).toContainText('Serie terminada',{timeout:190000});
    for(const format of ['json','csv']){
      const event=page.waitForEvent('download');
      await page.tap('#'+format);
      const data=await readFile(await (await event).path(),'utf8');
      if(format==='json'){
        const reports=JSON.parse(data);
        expect(reports.map(r=>r.case)).toEqual(['shot','resets']);
        expect(reports.every(r=>r.valid&&r.done&&r.summary.width>0&&r.warmup===60)).toBeTruthy();
        expect(reports[1].summary.resets).toBe(9);
        console.log('RESTART_COST',JSON.stringify(reports[1].summary));
      }else expect(data.trim().split('\n')).toHaveLength(3);
    }
    expect(errors).toEqual([]);
  }finally{await page.close();}
});