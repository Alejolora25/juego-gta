import {test} from 'node:test';
import assert from 'node:assert/strict';
import {auditSeries} from '../tools/audit-series.mjs';
import {cases,drift,framePacing,resetTiming,summary,gpuTiming} from '../src/sandbox/diagnostics.js';

function fixture(){
  return cases.map((name,index)=>{
    const shots=name==='shot'?1:name==='burst'?7:0;
    const broken=Number(!!shots||['partial','collapse'].includes(name));
    const secondary=Number(name==='collapse'),debris=name==='debris'?38:0;
    const rows=Array.from({length:600},(_,i)=>({
      steps:1,width:557,height:213,effective:'low',ms:17,physicsMs:1,playerMs:.2,
      x:0,z:name==='walk'?15:16,scenario:'port',profile:'low',shadows:false,dusk:false,
      shots,broken,secondary,contactLandings:secondary,collapses:secondary,debris,particles:0,
      meshMs:0,simMs:1000/60,gpuMs:null,
      ...(name==='resets'&&i%60===1&&i>60?{resetAfterStep:i,resetEvent:true}:{})
    }));
    return {case:name,rows,build:'test',browser:'Chromium',version:3,seed:25,dpr:1,
      done:true,valid:true,exercised:true,status:'complete',ticks:600,warmup:60,limit:600,
      adapter:{api:'webgl2',acceleration:'software',renderer:'SwiftShader'},
      initial:{debrisLimit:38,scenario:'port',profile:'low',effective:'low',dusk:false,shadows:false},
      referenceRun:true,seriesIndex:index+1,seriesCount:8,seriesTarget:8,
      seriesId:'a',summaryOnly:false,seriesStatus:'complete',
      summary:{...summary(rows),...gpuTiming(rows),...framePacing(rows),...resetTiming(rows),renderSamples:0,
        peakDraws:null,peakTriangles:null,peakUpdateCpuMs:null,peakSyncCpuMs:null,peakEffectsCpuMs:null,
        peakRenderCpuMs:null,peakBodies:null,peakHeap:null,gpuMissingFrames:600,
        peakScore:null,peakCarsBroken:null,peakDebris:debris,peakParticles:0,peakBroken:broken,shots,
        secondary,contactLandings:secondary,resets:0,
        width:557,height:213,measuredSteps:600,stableSettings:true,stableResolution:true,
        ...(name==='resets'?{resets:9,scheduledResets:9,postResetSamples:9,resetScheduleValid:true}:{})}};
  });
}

test('phone export review distinguishes raw frames from recovered summaries',()=>{
  const s=fixture();
  const all=auditSeries(s);
  assert.equal(all.verified,8);
  assert.equal(all.comparison.deltaFps,null);
  delete s[0].rows;
  s[0].summaryOnly=true;
  const mixed=auditSeries(s);
  assert.equal(mixed.verified,7);
  assert.equal(mixed.summaryOnly,1);
  assert.equal(mixed.hardwareCertified,false);
  assert.deepEqual(mixed.comparison,all.comparison);
});

test('export audit refuses mixed or interrupted series and inconsistent frame data',()=>{
  for(const change of [
    s=>s[1].seriesStatus='interrupted',s=>s[2].seriesId='other',s=>s[2].seriesIndex=2,
    s=>s[2].summary.longFrames++,s=>s[0].summary.peakDraws=100,s=>s[3].rows.pop(),s=>s[3].rows[12].gpuMs=0,s=>s[4].summary.p99++,
    s=>s[0].rows[4].x=2,s=>s[1].rows.forEach(r=>r.z=16),
    s=>s[2].rows.forEach(r=>r.shots=0),s=>s[3].rows[50].profile='high',
    s=>s[4].rows[40].collapses=1,s=>s[5].rows.forEach(r=>r.contactLandings=0),
    s=>s[6].initial.debrisLimit=39,s=>s[7].rows[3].resetEvent=true,
    s=>{s[1].rows[0].steps=2;s[1].rows[1].steps=0;},
    s=>s[5].rows[5].steps++,s=>s[6].rows[1].physicsMs++,s=>s[7].rows[61].resetAfterStep=62
  ]){
    const s=fixture();
    change(s);
    assert.throws(()=>auditSeries(s));
  }
});

test('audit separates both continuous patterns and detects inconsistent trend and reset data',()=>{
  const {rows,...base}=fixture()[0];
  const series=[];
  for(let n=1;n<=18;n++){
    const collapse=n%3===0;
    const r={...base,case:'endurance',synthetic:true,summaryOnly:true,referenceRun:false,
      initial:{...base.initial,batches:99},seriesIndex:n,seriesTarget:null,seriesCount:18,
      summary:{...base.summary,cycle:n,pattern:collapse?'collapse':'breach',totalElapsedMs:n*base.summary.realMs,
        simulatedMs:6000,measuredSteps:360,maxRepaired:12,scheduledResets:1,resetScheduleValid:true,resets:1,
        endColliders:794,endBatches:99,secondary:collapse?1:0,contactLandings:collapse?1:0,p99:20+n}};
    const delta=drift(series,r);
    Object.assign(r.summary,{matchedCycles:delta?.samples??null,deltaFps:delta?.fps??null,
      deltaP95Ms:delta?.p95??null,deltaP99Ms:delta?.p99??null,deltaHeapBytes:null,deltaPostResetMs:null});
    series.push(r);
  }
  const report=auditSeries(series);
  assert.equal(report.verified,0);
  assert.equal(report.comparison.trends.collapse.p99,9);
  assert.equal(report.comparison.trends.breach.samples,12);
  for(const change of [
    s=>s[5].summary.endBatches++,s=>s[5].summary.endColliders++,s=>s[8].summary.contactLandings=0,
    s=>s[10].summary.totalElapsedMs++,s=>s[16].summary.deltaP99Ms=null,s=>s[1].resumed=true
  ]){
    const copy=structuredClone(series);
    change(copy);
    assert.throws(()=>auditSeries(copy));
  }
});
