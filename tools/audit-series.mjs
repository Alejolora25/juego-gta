// Offline review of the phone presets and continuous sessions. Read-only, no upload or device certification.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {resetSchedule,drift,nextCycle,framePacing,resetTiming,measuredPeak,summary,gpuTiming,recoverableSummary,presetPrefix,referenceSeries,fieldSummary} from '../src/sandbox/diagnostics.js';

// A successful status is insufficient if the recording does not contain
// the requested action. Recovered summaries cannot prove these invariants.
function checkActions(report,at){
  const {rows,initial,summary:s}=report;
  const peak=key=>measuredPeak(rows,key);
  const moved=rows.some(r=>Math.abs(r.z-16)>.1||Math.abs(r.x)>.1);
  const resets=rows.filter(r=>r.resetEvent).length;
  const shots=peak('shots'),broken=peak('broken'),secondary=peak('secondary');
  const actions={
    idle:!shots&&!broken&&!moved,walk:moved,
    shot:shots===1&&broken>0,
    burst:shots===Math.ceil((report.limit-12)/85)&&broken>0,
    partial:broken>0&&peak('collapses')===0,
    collapse:peak('collapses')>0&&secondary>0&&peak('contactLandings')===secondary,
    debris:initial.debrisLimit>0&&peak('debris')>=initial.debrisLimit,
    resets:resets===9&&resetSchedule(rows,'resets',report.limit)
  };
  assert.equal(actions[report.case],true,at+' · acción ausente o incompleta');
  assert.equal(resets,report.case==='resets'?9:0,at+' · reinicio inesperado');
  assert.equal(resets,s.resets,at+' · reinicios');
  for(const [metric,key] of Object.entries({peakParticles:'particles',peakDebris:'debris',
    peakBroken:'broken',shots:'shots',secondary:'secondary',contactLandings:'contactLandings',
    peakScore:'score',peakCarsBroken:'carsBroken'}))
    assert.equal(s[metric],peak(key),at+' · '+metric);
}

export function auditSeries(series){
  assert.ok(Array.isArray(series)&&series.length,'Falta la serie JSON');
  const first=series[0],field=first.fieldRun===true;
  const continuous=first.case==='endurance';
  const size=continuous?series.length:field?9:8;
  if(continuous){
    assert.ok(first.seriesTarget===null||first.seriesTarget===3&&size===3,'Duración no reconocida');
  }
  const trends={breach:null,collapse:null};
  let elapsed=0;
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
    assert.equal(r.seriesTarget,continuous?first.seriesTarget:size,at);
    assert.ok(r.valid===true&&r.exercised===true&&r.status==='complete'&&r.done&&!r.lostContext,at);
    const {rows,summary:s}=r;
    assert.ok(recoverableSummary({...r,rows:undefined,summaryOnly:true}),at+' · resumen');
    assert.ok(Number.isSafeInteger(s.frames)&&s.frames>0&&Number.isSafeInteger(s.gpuSamples)&&
      s.gpuMissingFrames===s.frames-s.gpuSamples&&s.measuredSteps===(continuous?360:600),at+' · muestras');
    assert.ok(s.p50>0&&s.p50<=s.p95&&s.p95<=s.p99&&s.realMs>0,at+' · percentiles');
    assert.equal(s.fps,1000*s.frames/s.realMs,at+' · cadencia');
    assert.ok(Number.isFinite(s.simulatedMs)&&Math.abs(s.simulatedMs-s.measuredSteps*1000/60)<.001,
      at+' · tiempo simulado');
    gpuSamples+=s.gpuSamples;
    if(continuous){
      assert.ok(r.summaryOnly===true&&r.synthetic&&!r.resumed&&!r.fieldRun&&!r.referenceRun&&
        nextCycle(series[i-1],r),at+' · ciclo interrumpido');
      assert.ok(r.browser===first.browser&&r.dpr===first.dpr&&r.adapter.api===first.adapter.api&&
        r.adapter.renderer===first.adapter.renderer&&r.adapter.acceleration===first.adapter.acceleration,
        at+' · cambió el dispositivo');
      elapsed+=s.realMs;
      assert.equal(s.totalElapsedMs,elapsed,at+' · tiempo acumulado');
      assert.ok(s.endColliders>0&&s.endColliders===first.summary.endColliders&&
        s.endBatches===r.initial.batches&&s.maxRepaired>0&&s.scheduledResets===1,at+' · restauración');
      if(s.pattern==='collapse')assert.ok(s.secondary>0&&s.secondary===s.contactLandings,at+' · caída');
      const change=drift(series.slice(0,i),r);
      for(const [key,metric] of Object.entries({matchedCycles:'samples',deltaFps:'fps',deltaP95Ms:'p95',
        deltaP99Ms:'p99',deltaHeapBytes:'heap',deltaPostResetMs:'reset'}))
        assert.equal(s[key],change?.[metric]??null,at+' · '+key);
      trends[s.pattern]=change;
    }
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
      assert.ok(Math.abs(row.simMs-row.steps*1000/60)<.001,at+' · paso simulado');
      assert.ok(Number.isFinite(row.x)&&Number.isFinite(row.z)&&row.scenario===r.initial.scenario&&
        row.profile===r.initial.profile&&row.dusk===r.initial.dusk&&row.shadows===r.initial.shadows,
        at+' · escenario o ajustes');
      for(const key of ['particles','shots','broken','debris','collapses','secondary','contactLandings'])
        assert.ok(Number.isSafeInteger(row[key])&&row[key]>=0,at+' · '+key);
      steps+=row.steps;
    }
    assert.equal(steps,s.measuredSteps,at+' · simulación');
    const recalculated={...summary(rows),...gpuTiming(rows),...framePacing(rows),...resetTiming(rows),
      renderSamples:rows.filter(r=>Number.isFinite(r.renderCpuMs)).length};
    for(const [key,field] of Object.entries({peakDraws:'draws',peakTriangles:'triangles',
      peakUpdateCpuMs:'updateCpuMs',peakSyncCpuMs:'syncCpuMs',peakEffectsCpuMs:'effectsCpuMs',
      peakRenderCpuMs:'renderCpuMs',peakBodies:'awake',peakHeap:'heapBytes'}))
      recalculated[key]=measuredPeak(rows,field);
    for(const [key,value] of Object.entries(recalculated))
      assert.equal(s[key],value,at+' · '+key);
    checkActions(r,at);
    verified++;
  }
  if(!continuous)assert.ok(presetPrefix(series,field),'Perfiles, adaptador, reinicios u orden incompatibles');
  const comparison=continuous?{cycles:size,elapsedMs:elapsed,trends}:field?fieldSummary(series):referenceSeries(series);
  assert.ok(comparison,'Comparación incompleta');
  return {build:first.build,mode:continuous?'endurance':field?'profiles':'reference',verified,summaryOnly:size-verified,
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
