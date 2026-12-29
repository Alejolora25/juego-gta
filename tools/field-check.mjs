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
  // Interrupt after a real low-profile trial and restore the portable
  // document. Stop on the next task of the same tab, before trial 2 ends.
  await page.waitForFunction(()=>!!document.querySelector('tbody tr')||
    document.querySelector('#running').hidden,null,{timeout:180000});
  await page.evaluate(()=>document.querySelector('#stop').click());
  assert.equal(await page.locator('tbody tr').count(),1);
  await page.reload();
  await page.tap('#recover');
  const remaining=await page.textContent('#remaining');
  console.log('FIELD_RESUME',remaining);
  assert.ok(remaining.includes('2 de 9'));
  await page.tap('#continue');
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
  assert.equal(data[0].summaryOnly,true);
  assert.ok(!data[0].rows);
  assert.equal(data.length,9);
  for(const report of data.slice(1)){
    assert.equal(report.resumed,true);
    assert.equal(report.referenceRun,false);
    const {summary:s,rows}=report;
    assert.equal(s.gpuSamples,rows.filter(r=>Number.isFinite(r.gpuMs)).length);
    assert.equal(s.peakUpdateCpuMs,Math.max(...rows.map(r=>r.updateCpuMs)));
    console.log('FIELD_TIMES',report.initial.profile,report.case,s.fps.toFixed(2),
      s.p95.toFixed(1),s.p99.toFixed(1),s.peakUpdateCpuMs.toFixed(2),s.gpuSamples,s.peakDraws,s.peakTriangles);
  }
  const result=fieldSummary(data);
  assert.equal(result?.length,3);
  assert.ok(result[0].width<result[1].width&&result[1].width<result[2].width);
  assert.equal(await page.locator('#fieldResult div').count(),3);
  assert.equal(await page.isHidden('#comparison'),true);
  assert.deepEqual(errors,[]);
}finally{await browser.close();}
