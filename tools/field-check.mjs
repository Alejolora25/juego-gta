// Exercise the same preset as a phone. The reduced viewport keeps software
// rendering affordable. These measurements are never hardware certification.
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {fieldSummary} from '../src/sandbox/diagnostics.js';

const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:432,height:228},deviceScaleFactor:1.5,
  offline:true,hasTouch:true,isMobile:true});
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
try{
  await mkdir('field-results',{recursive:true});
  await page.goto(pathToFileURL('offline/Zona-Cero-V3.html').href+'#series');
  await page.tap('#field');
  await page.tap('#go');
  await page.waitForFunction(()=>document.querySelector('#running').hidden,null,{timeout:720000});
  const status=await page.textContent('#message');
  console.log(status,await page.textContent('#fieldResult'));
  await page.locator('#fieldResult').screenshot({path:'field-results/summary.png',timeout:8000});
  for(const format of ['json','csv']){
    const event=page.waitForEvent('download');
    await page.tap('#'+format);
    await (await event).saveAs('field-results/series.'+format);
  }
  const data=JSON.parse(await readFile('field-results/series.json','utf8'));
  for(const r of data)console.log('FIELD_CASE',r.initial.profile,r.case,r.valid,
    r.summary.width,r.summary.height,r.summary.measuredSteps,r.summary.postResetSamples);
  const result=fieldSummary(data);
  assert.equal(result?.length,3);
  assert.ok(result[0].width<result[1].width&&result[1].width<result[2].width);
  assert.equal(await page.locator('#fieldResult div').count(),3);
  assert.equal(await page.isHidden('#comparison'),true);
  assert.deepEqual(errors,[]);
}finally{await browser.close();}
