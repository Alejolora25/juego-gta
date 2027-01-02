// Exercise the same preset as a phone. The reduced viewport keeps software
// rendering affordable. These measurements are never hardware certification.
import {chromium,firefox,webkit} from '@playwright/test';
import assert from 'node:assert/strict';
import {readFile,mkdir} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {auditSeries} from './audit-series.mjs';
import {fieldSummary} from '../src/sandbox/diagnostics.js';

const engine=process.argv[2]??'chromium';
const reference=engine==='reference';
const edge=engine==='msedge';
const driver=edge||reference?chromium:({chromium,firefox,webkit})[engine];
const browser=await driver.launch({
  headless:reference||engine==='chromium',
  ...(edge?{channel:'msedge'}:{}),
  args:driver===chromium?['--use-angle=swiftshader','--enable-unsafe-swiftshader']:[]
});
console.log('FIELD_BROWSER',engine,browser.version());
const page=await browser.newPage({viewport:{width:432,height:228},deviceScaleFactor:1.5,
  offline:true,hasTouch:true,...(engine==='firefox'?{}:{isMobile:true})});
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
try{
  await mkdir('field-results',{recursive:true});
  await page.goto(pathToFileURL('offline/Zona-Cero-V3.html').href+'#series');
  async function download(name){
    const event=page.waitForEvent('download');
    await page.tap('#json');
    const path='field-results/'+name+'.json';
    await (await event).saveAs(path);
    return JSON.parse(await readFile(path,'utf8'));
  }
  if(reference){
    await page.tap('#xiaomi');
    await page.tap('#go');
    await page.waitForFunction(()=>document.querySelector('#running').hidden,null,{timeout:840000});
    const data=await download('reference');
    console.log('REFERENCE_CASES',data.map(r=>[r.case,r.valid,r.summary.frames,r.summary.peakBroken,r.summary.shots]));
    const audit=auditSeries(data);
    assert.equal(audit.mode,'reference');
    assert.equal(audit.verified,8);
    assert.equal(audit.summaryOnly,0);
    assert.equal(audit.comparison.deltaFps,null);
    console.log('REFERENCE_AUDIT',JSON.stringify(audit));
    assert.deepEqual(errors,[]);
  }else await checkProfiles();

  async function checkProfiles(){
    await page.tap('#field');
    await page.tap('#go');
    // Interrupt after a real low-profile trial and restore the portable
    // document. Stop on the next task of the same tab, before trial 2 ends.
    await page.waitForFunction(()=>!!document.querySelector('tbody tr')||
      document.querySelector('#running').hidden,null,{timeout:180000});
    await page.evaluate(()=>document.querySelector('#stop').click());
    assert.equal(await page.locator('tbody tr').count(),1);
    const before=await download('interrupted');
    assert.equal(before.length,1);
    const first=before[0];
    assert.equal(first.seriesStatus,'interrupted');
    assert.equal(first.seriesIndex,1);
    assert.equal(first.seriesTarget,9);
    assert.equal(first.status,'complete');
    assert.ok(!first.resumed&&!first.summaryOnly&&first.rows.length);
    await page.reload();
    await page.tap('#recover');
    const remaining=await page.textContent('#remaining');
    console.log('FIELD_RESUME',remaining);
    assert.ok(remaining.includes('2 de 9'));
    const [saved]=await download('recovered');
    assert.ok(saved.summaryOnly&&!saved.rows);
    assert.equal(saved.seriesStatus,'interrupted');
    assert.deepEqual(saved.summary,first.summary);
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
    assert.deepEqual(data[0].summary,first.summary);
    assert.equal(data[0].resumed,false);
    assert.deepEqual(data.map(r=>r.initial.profile+'-'+r.case),
      ['low','medium','high'].flatMap(p=>['walk','collapse','resets'].map(c=>p+'-'+c)));
    for(const [i,r] of data.entries()){
      assert.equal(r.seriesStatus,'complete');
      assert.equal(r.seriesTarget,9);
      assert.equal(r.seriesCount,9);
      assert.equal(r.seriesIndex,i+1);
      assert.equal(r.status,'complete');
      assert.ok(r.done&&r.valid&&r.exercised);
      const rows=i?r.rows:first.rows;
      assert.equal(r.summary.renderSamples,rows.length);
      const gpu=rows.filter(row=>Number.isFinite(row.gpuMs)).length;
      assert.equal(r.summary.gpuSamples,gpu);
      assert.equal(r.summary.gpuMissingFrames,rows.length-gpu);
      assert.equal(await page.locator('tbody tr').nth(i).locator('td').last().textContent(),gpu+' / '+rows.length);
      assert.equal(r.summary.peakDraws,Math.max(...rows.map(row=>row.draws)));
      assert.equal(r.summary.peakTriangles,Math.max(...rows.map(row=>row.triangles)));
      assert.ok(rows.every(row=>row.draws>0&&row.triangles>1000&&Number.isFinite(row.renderCpuMs)));
      if(!r.summary.gpuSamples)assert.equal(r.summary.gpuMeanMs,null);
    }
    const csv=(await readFile('field-results/series.csv','utf8')).trim().split(/\r?\n/);
    assert.equal(csv.length,10);
    const columns=csv.shift().split(',');
    // The adapter and user agent may themselves contain commas.
    for(const [i,line] of csv.entries()){
      const fields=Array.from(line.matchAll(/"((?:""|[^"])*)"(?:,|$)/g),m=>m[1]);
      assert.equal(fields.length,columns.length);
      assert.ok(data[0].seriesId);
      assert.equal(fields[columns.indexOf('seriesId')],data[0].seriesId);
      assert.equal(fields[columns.indexOf('softFlash')],'false');
      assert.equal(fields[columns.indexOf('seriesIndex')],String(i+1));
      assert.equal(fields[columns.indexOf('seriesStatus')],'complete');
      assert.equal(fields[columns.indexOf('resetScheduleValid')],data[i].case==='resets'?'true':'');
      for(const key of ['gpuSamples','gpuMissingFrames'])
        assert.equal(fields[columns.indexOf(key)],String(data[i].summary[key]));
      if(!data[i].summary.gpuSamples)assert.equal(fields[columns.indexOf('gpuMeanMs')],'');
    }
    console.log('FIELD_PRESERVED',first.build,first.rows.length,first.summary.fps,first.summary.p95,first.summary.p99);
    assert.equal(data[0].summaryOnly,true);
    assert.ok(!data[0].rows);
    assert.equal(data.length,9);
    for(const report of data.slice(1)){
      assert.equal(report.resumed,true);
      assert.equal(report.referenceRun,false);
      const {summary:s,rows}=report;
      if(report.case==='resets'){
        assert.equal(s.resetScheduleValid,true);
        assert.equal(s.scheduledResets,9);
        assert.deepEqual(rows.filter(r=>r.resetEvent).map(r=>r.resetAfterStep),
          [61,121,181,241,301,361,421,481,541]);
      }
      assert.equal(s.gpuSamples,rows.filter(r=>Number.isFinite(r.gpuMs)).length);
      assert.equal(s.peakUpdateCpuMs,Math.max(...rows.map(r=>r.updateCpuMs)));
      console.log('FIELD_TIMES',report.initial.profile,report.case,s.fps.toFixed(2),
        s.p95.toFixed(1),s.p99.toFixed(1),s.peakUpdateCpuMs.toFixed(2),s.gpuSamples,s.peakDraws,s.peakTriangles);
    }
    const audit=auditSeries(data);
    assert.equal(audit.verified,8);
    assert.equal(audit.summaryOnly,1);
    console.log('FIELD_AUDIT',JSON.stringify(audit));
    const result=fieldSummary(data);
    assert.equal(result?.length,3);
    assert.ok(result[0].width<result[1].width&&result[1].width<result[2].width);
    assert.equal(await page.locator('#fieldResult div').count(),3);
    assert.equal(await page.isHidden('#comparison'),true);
    // Prove that the portable build can read the committed bank after a
    // second reload, including the last row and completion marker.
    await page.reload();
    await page.tap('#recover');
    const final=await download('complete-backup');
    assert.equal(final.length,data.length);
    const backup=auditSeries(final);
    assert.equal(backup.summaryOnly,9);
    assert.equal(backup.verified,0);
    assert.deepEqual(backup.comparison,audit.comparison);
    for(const [i,record] of final.entries()){
      assert.equal(record.seriesStatus,'complete');
      assert.equal(record.seriesId,data[0].seriesId);
      assert.equal(record.seriesIndex,i+1);
      assert.ok(record.summaryOnly&&!record.rows);
      assert.deepEqual(record.summary,data[i].summary);
    }
    assert.equal(await page.isHidden('#continuation'),true);
    console.log('FIELD_RELOADED',final.length,final.at(-1).summary.scheduledResets);
    assert.deepEqual(errors,[]);
  }
}finally{await browser.close();}
