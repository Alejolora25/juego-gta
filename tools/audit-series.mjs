// Offline review of the two phone presets. Read-only, no upload or device certification.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {summary,gpuTiming,recoverableSummary,presetPrefix,referenceSeries,fieldSummary} from '../src/sandbox/diagnostics.js';

export function auditSeries(series){
  assert.ok(Array.isArray(series)&&series.length,'Falta la serie JSON');
  const first=series[0],field=first.fieldRun===true;
  const size=field?9:8;
  assert.ok(first.seriesId&&first.build&&first.browser&&first.adapter?.api,'Serie sin identificación');
  assert.equal(series.length,size,'Faltan ensayos o hay duplicados');
  let verified=0,gpuSamples=0;
  for(const [i,r] of series.entries()){
    const at='Ensayo '+(i+1);
    assert.equal(r.version,3,at);
    assert.equal(r.seriesStatus,'complete',at+' · serie interrumpida');
    assert.equal(r.seriesIndex,i+1,at+' · orden');
    assert.equal(r.seriesId,first.seriesId,at+' · mezcla de series');
    assert.equal(r.seriesCount,size,at);
    assert.equal(r.seriesTarget,size,at);
    assert.ok(r.valid===true&&r.exercised===true&&r.status==='complete'&&r.done&&!r.lostContext,at);
    const {rows,summary:s}=r;
    assert.ok(recoverableSummary({...r,rows:undefined,summaryOnly:true}),at+' · resumen');
    assert.ok(Number.isSafeInteger(s.frames)&&s.frames>0&&Number.isSafeInteger(s.gpuSamples)&&
      s.gpuMissingFrames===s.frames-s.gpuSamples&&s.measuredSteps===600,at+' · muestras');
    gpuSamples+=s.gpuSamples;
    if(r.summaryOnly===true){
      assert.equal(rows,undefined,at+' · copia ambigua');
      continue;
    }
    assert.ok(r.summaryOnly===false&&Array.isArray(rows)&&rows.length===s.frames,at+' · cuadros');
    let steps=0;
    for(const row of rows){
      assert.ok(row.width===s.width&&row.height===s.height&&row.effective===r.initial.effective,at+' · perfil');
      assert.ok(Number.isInteger(row.steps)&&row.steps>=0,at+' · pasos');
      for(const key of ['ms','physicsMs','simMs','playerMs','meshMs'])
        assert.ok(Number.isFinite(row[key])&&row[key]>=0,at+' · '+key);
      assert.ok(row.gpuMs===null||Number.isFinite(row.gpuMs)&&row.gpuMs>=0,at+' · GPU');
      steps+=row.steps;
    }
    assert.equal(steps,s.measuredSteps,at+' · simulación');
    for(const [key,value] of Object.entries({...summary(rows),...gpuTiming(rows)}))
      assert.equal(s[key],value,at+' · '+key);
    verified++;
  }
  assert.ok(presetPrefix(series,field),'Perfiles, adaptador, reinicios u orden incompatibles');
  const comparison=field?fieldSummary(series):referenceSeries(series);
  assert.ok(comparison,'Comparación incompleta');
  return {build:first.build,mode:field?'profiles':'reference',verified,summaryOnly:size-verified,
    gpuSamples,api:first.adapter.api,acceleration:first.adapter.acceleration,
    hardwareCertified:false,comparison};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  try{
    assert.equal(process.argv.length,3,'Uso · node tools/audit-series.mjs serie.json');
    console.log(JSON.stringify(auditSeries(JSON.parse(await readFile(process.argv[2],'utf8'))),null,2));
  }catch(error){
    console.error('Serie rechazada · '+error.message);
    process.exitCode=1;
  }
}
