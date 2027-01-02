import {test} from 'node:test';
import assert from 'node:assert/strict';
import {auditSeries} from '../tools/audit-series.mjs';
import {cases,summary,gpuTiming} from '../src/sandbox/diagnostics.js';

function fixture(){
  return cases.map((name,index)=>{
    const rows=Array.from({length:600},(_,i)=>({
      steps:1,width:557,height:213,effective:'low',ms:17,physicsMs:1,playerMs:.2,
      meshMs:0,simMs:1000/60,gpuMs:null,
      ...(name==='resets'&&i%60===1&&i>60?{resetAfterStep:i,resetEvent:true}:{})
    }));
    return {case:name,rows,build:'test',browser:'Chromium',version:3,seed:25,dpr:1,
      done:true,valid:true,exercised:true,status:'complete',ticks:600,warmup:60,limit:600,
      adapter:{api:'webgl2',acceleration:'software',renderer:'SwiftShader'},
      initial:{scenario:'port',profile:'low',effective:'low',dusk:false,shadows:false},
      referenceRun:true,seriesIndex:index+1,seriesCount:8,seriesTarget:8,
      seriesId:'a',summaryOnly:false,seriesStatus:'complete',
      summary:{...summary(rows),...gpuTiming(rows),gpuMissingFrames:600,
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
    s=>s[3].rows.pop(),s=>s[3].rows[12].gpuMs=0,s=>s[4].summary.p99++,
    s=>s[5].rows[5].steps++,s=>s[6].rows[1].physicsMs++,s=>s[7].rows[61].resetAfterStep=62
  ]){
    const s=fixture();
    change(s);
    assert.throws(()=>auditSeries(s));
  }
});
