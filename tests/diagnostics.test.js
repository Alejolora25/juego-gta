import test from 'node:test';
import assert from 'node:assert/strict';
import {nextCycle,collectTimers,recoverableSummary,resetSchedule,submittedTriangles,presetPrefix,measuredPeak,pollTimer,fieldCheckpoint,fieldSummary,fieldProfiles,fieldCases,sameWorkload,gpuTiming,framePacing,drift,resetTiming,generator,summary,script} from '../src/sandbox/diagnostics.js';

test('sampling reports elapsed time, percentiles and deterministic random streams',()=>{
  const a=generator(25),b=generator(25);
  for(let i=0;i<500;i++)assert.equal(a(),b());
  const rows=Array.from({length:100},(_,i)=>({ms:i+1,simMs:10,physicsMs:2,playerMs:1,meshMs:0}));
  assert.deepEqual(summary(rows),{frames:100,realMs:5050,simulatedMs:1000,fps:100000/5050,
    meanMs:50.5,p50:50,p95:95,p99:99,physicsMs:200,playerMs:100,meshMs:0});
});

test('scheduled events are independent of the display frequency',()=>{
  const hits=[];
  for(let t=0;t<600;t++)script('collapse',t,{blast:p=>hits.push(p)});
  assert.equal(hits.length,10);
  assert.equal(hits[0].z,.14);
});

test('benchmarks hold repeatable event counts over 600 simulation ticks',()=>{
  for(const [name,expected] of Object.entries({idle:0,shot:1,burst:7,partial:1,debris:7,resets:9})){
    let events=0;
    const count=()=>events++;
    for(let t=0;t<600;t++){
      const input={};
      script(name,t,{blast:count},{fire:count},input);
      if(input.reset)count();
    }
    assert.equal(events,expected,name);
  }
});

test('the separate repair probe damages each copy before nine resets',()=>{
  let damaged=false,restored=0;
  for(let t=0;t<600;t++){
    const input={};
    script('repair',t,{blast(){assert.equal(damaged,false);damaged=true;}},null,input);
    if(input.reset){assert.ok(damaged);restored++;damaged=false;}
  }
  assert.equal(restored,9);
  assert.equal(damaged,false);
});

test('the extra saturation pass stops as soon as the active budget is met',()=>{
  let active=37;
  const scene={activeDebris:()=>active,budget:()=>38,blast(){active++;}};
  script('debris',222,scene);
  assert.equal(active,38);
  script('debris',222,scene);
  assert.equal(active,38);
});


test('endurance alternates two breaches and a collapse with recovery intervals',()=>{
  const hits=[0,0,0],resets=[];
  for(let t=0;t<1080;t++){
    const input={};
    script('endurance',t,{blast:()=>hits[Math.floor(t/360)]++},null,input);
    if(input.reset)resets.push(t);
  }
  assert.deepEqual(hits,[1,1,5]);
  assert.deepEqual(resets,[300,660,1020]);
});

test('post-reset timing excludes the reset interval and missing successors',()=>{
  const rows=[{ms:77,resetEvent:true},{ms:43},{ms:98},{ms:58,resetEvent:true}];
  assert.deepEqual(resetTiming(rows),{postResetSamples:1,peakPostResetMs:43});
  assert.deepEqual(resetTiming(rows.slice(-1)),{postResetSamples:0,peakPostResetMs:null});
});

test('delivery separates cached responses, hidden cross-origin data and local HTML',async()=>{
  const {deliveryMetrics}=await import('../src/sandbox/diagnostics.js');
  const nav={startTime:0,responseStart:11,responseEnd:14,transferSize:0,encodedBodySize:100,decodedBodySize:300};
  const pc={name:'https://example.com/playcanvas@2/module',duration:28,transferSize:0,decodedBodySize:300};
  const rapier={name:'https://example.com/rapier3d-compat@0/module',duration:17,transferSize:220,decodedBodySize:700};
  const result=deliveryMetrics(nav,[pc,rapier],true);
  assert.equal(result.ttfbMs,11);
  assert.equal(result.htmlDownloadMs,3);
  assert.equal(result.htmlTransferBytes,0);
  assert.equal(result.engineTransferBytes,220);
  assert.equal(result.engineDecodedBytes,1000);
  assert.equal(deliveryMetrics(nav,[pc,{...rapier,decodedBodySize:0}],true).engineTransferBytes,null);
  assert.equal(deliveryMetrics(nav,[],false).htmlTransferBytes,null);
  assert.equal(deliveryMetrics(undefined,[],false).ttfbMs,null);
});

test('all eight Xiaomi V2 readings stay gated on scenario, quality, resolution and executed actions',async()=>{
  const {xiaomiReference,cases}=await import('../src/sandbox/diagnostics.js');
  const report={case:'resets',valid:true,done:true,limit:600,seed:25,initial:{scenario:'port',effective:'low',shadows:false},
    summary:{stableResolution:true,width:557,height:213}};
  assert.deepEqual(cases.map(name=>xiaomiReference({...report,case:name}).v2P99),[18.3,19.1,26.4,20.4,20.3,27,27.7,73.2]);
  for(const change of [{summary:{...report.summary,stableSettings:false}},{initial:{...report.initial,dusk:true}},{valid:false},{done:false},{limit:270},{seed:3},{case:'repair'},
    {initial:{...report.initial,scenario:'yard'}},{initial:{...report.initial,effective:'high'}},
    {summary:{...report.summary,stableResolution:false}},{summary:{...report.summary,width:559}}]){
    assert.equal(xiaomiReference({...report,...change}),null);
  }
});

test('session trends require six comparable cycles and preserve unavailable readings',()=>{
  const row=(cycle,fps)=>({seed:25,valid:true,initial:{effective:'low',scenario:'port'},
    summary:{cycle,fps,pattern:'breach',stableResolution:true,width:557,height:213,
      p95:80-fps,p99:105-fps,peakPostResetMs:90-fps,endHeap:null}});
  const data=[60,59,62,40,51].map((fps,i)=>row(i+1,fps));
  const end=row(6,50);
  const other=row(7,8);
  other.summary.pattern='collapse';
  const wide=row(8,5);
  wide.summary.width=940;
  const bad={...row(9,1),valid:false};
  assert.equal(drift([...data.slice(1),other,wide,bad],end),null);
  const modified=row(7,50);
  modified.initial.gravity=8;
  assert.equal(drift(data,modified),null);
  assert.deepEqual(drift([...data,other,wide,bad],end),{samples:6,fps:-10,p95:10,p99:10,heap:null,reset:10});
  assert.equal(drift([...data,data[4]],end),null);
  assert.equal(drift([data[1],data[0],...data.slice(2)],end),null);
  assert.equal(drift(data,{...end,status:'interrupted'}),null);
  assert.equal(drift(data,{...end,adapter:{acceleration:'software'}}),null);
  assert.equal(drift(data,{...end,summary:{...end.summary,p99:null}}).p99,null);
  assert.equal(drift(data,bad),null);
});

test('frame pacing separates sustained slow frames from isolated stalls',()=>{
  const frames=[17,18,34,35,51,33,50,17,83].map(ms=>({ms,simMs:1}));
  assert.deepEqual(framePacing(frames),{longFrames:5,stalls:3,longestRun:3,worstMs:83});
});

test('GPU timings exclude missing or invalid queries, keeping a legitimate zero',()=>{
  assert.deepEqual(gpuTiming([{ms:24,gpuMs:null},{}]),{gpuSamples:0,gpuMeanMs:null,gpuP95Ms:null});
  const rows=Array.from({length:20},(_,i)=>({ms:90,gpuMs:19-i}));
  assert.deepEqual(gpuTiming([...rows,{gpuMs:NaN},{gpuMs:-1}]),{gpuSamples:20,gpuMeanMs:9.5,gpuP95Ms:18});
});

test('comparisons exclude different graphics, session builds and simulation settings',()=>{
  const preset={effective:'medium',profile:'auto',scale:1,shadows:false,gravity:18,particleLimit:92};
  assert.ok(sameWorkload({...preset,batches:9},{...preset,volume:.3}));
  for(const change of [{shadows:true},{profile:'medium'},{gravity:7},{particleLimit:60},{dusk:true},
    {effectiveFilter:4},{filterLevel:2},{antialias:false},{shadowSize:512},{steadyView:true},{pulseTouch:true}])
    assert.equal(sameWorkload(preset,{...preset,...change}),false);
  const row={build:'rev-a',valid:true,initial:preset,
    summary:{cycle:1,pattern:'breach',stableResolution:true,stableSettings:true,width:480,height:300}};
  assert.equal(drift(Array(5).fill(row),{...row,build:'rev-b'}),null);
  assert.equal(drift(Array(5).fill(row),{...row,summary:{...row.summary,stableSettings:false}}),null);
});

test('reference series rejects incomplete runs and separates software from phone data',async()=>{
  const {cases,referenceSeries,validCheckpoint}=await import('../src/sandbox/diagnostics.js');
  const sample=()=>cases.map(name=>({
    case:name,valid:true,exercised:true,seed:25,done:true,limit:600,ticks:600,warmup:60,build:'test',
    adapter:{renderer:'ANGLE (Qualcomm, Adreno (TM) 840, OpenGL ES)',api:'WebGL 2.0',acceleration:'unknown'},
    browser:'Android Chrome/159',dpr:3,initial:{profile:'low',effective:'low',scenario:'port',shadows:false},
    summary:{stableSettings:true,stableResolution:true,width:557,height:213,
      fps:55,p95:20,p99:name==='resets'?70:26,resets:9,postResetSamples:9,scheduledResets:9,resetScheduleValid:true}
  }));
  const partial=sample().slice(0,3).map(r=>({...r,referenceRun:true}));
  const identity={build:'test',browser:'Android Chrome/159',dpr:3};
  assert.equal(validCheckpoint(partial,identity),true);
  assert.equal(referenceSeries(partial),null);
  for(const key of Object.keys(identity))assert.equal(validCheckpoint(partial,{...identity,[key]:null}),false);
  for(const change of [a=>a.shift(),a=>a.reverse(),a=>a[0].adapter.renderer=null,
    a=>a[2].referenceRun=false,a=>a[2].initial.gravity=1,a=>a[1].adapter.renderer='other']){
    const copy=structuredClone(partial);
    change(copy);
    assert.equal(validCheckpoint(copy,identity),false);
  }
  const ok=referenceSeries(sample().reverse());
  assert.equal(ok.fps,55);
  assert.equal(ok.worst.name,'resets');
  assert.equal(ok.resetDelta.toFixed(1),'-3.2');
  assert.equal(ok.deltaFps.toFixed(2),'-4.85');
  for(const change of [a=>a.pop(),a=>a[1]=a[0],a=>a[0].adapter.renderer='other',
    a=>a[0].build='old',a=>a[1].summary.width++,a=>a[2].ticks--,a=>a[3].summary.p99=NaN,
    a=>a[7].summary.postResetSamples--,a=>a[5].summary.measuredSteps=602,a=>a[4].exercised=false]){
    const series=sample();
    change(series);
    assert.equal(referenceSeries(series),null);
  }
  const sw=sample();
  for(const r of sw)r.adapter.acceleration='software';
  assert.equal(referenceSeries(sw).deltaFps,null);
  const other=sample();
  for(const r of other)r.adapter.renderer=null;
  assert.equal(referenceSeries(other).resetDelta,null);
});

test('profile comparison requires nine consistent trials and keeps different pixel budgets',()=>{
  const reports=fieldProfiles.flatMap((profile,i)=>fieldCases.map((name,j)=>({
    fieldRun:true,build:'fixture',browser:'test',dpr:3,adapter:{acceleration:'software'},
    case:name,seed:25,viewportWidth:800,viewportHeight:340,exercised:true,done:true,
    valid:true,ticks:600,limit:600,warmup:60,
    initial:{scenario:'port',profile,effective:profile,dusk:false},
    summary:{width:550+i*100,height:210+i*40,stableResolution:true,stableSettings:true,
      measuredSteps:600,resets:9,postResetSamples:9,scheduledResets:9,resetScheduleValid:true,fps:42+j,p95:24,p99:31+j}
  })));
  const identity={build:'fixture',browser:'test',dpr:3};
  assert.equal(fieldCheckpoint(reports,identity),false);
  assert.equal(presetPrefix(reports,true),true);
  const second=reports[1];
  for(const changed of [{viewportHeight:800},{status:'interrupted'},{case:'walk'},{valid:false}]){
    assert.equal(presetPrefix([reports[0],{...second,...changed}],true),false);
  }
  for(const r of reports)Object.assign(r.adapter,{renderer:'SwiftShader',api:'WebGL 2'});
  for(let i=1;i<=9;i++)assert.ok(fieldCheckpoint(reports.slice(0,i),identity));
  assert.equal(fieldCheckpoint([],identity),false);
  assert.equal(fieldCheckpoint(reports.slice(1),identity),false);
  assert.equal(fieldCheckpoint(reports.slice(0,5).reverse(),identity),false);
  assert.equal(fieldCheckpoint(reports,{...identity,dpr:2}),false);
  assert.equal(fieldCheckpoint(reports,{...identity,build:'other'}),false);
  const result=fieldSummary(reports);
  assert.equal(result[2].width,750);
  assert.equal(result[1].worst,'resets');
  assert.equal(result[0].slowest,'walk');
  assert.equal(fieldSummary(reports.slice(0,-1)),null);
  for(const [key,value] of [['viewportWidth',700],['fieldRun',false],['referenceRun',true],
    ['case','walk'],['adapter',{renderer:'other'}],['warmup',0],['valid',false]]){
    const copy=reports.slice();
    copy[7]={...copy[7],[key]:value};
    assert.equal(fieldSummary(copy),null);
    assert.equal(fieldCheckpoint(copy,identity),false);
  }
  reports[2].summary.resetScheduleValid=false;
  assert.equal(fieldCheckpoint(reports,identity),false);
  assert.equal(fieldSummary(reports),null);
  reports[2].summary.resetScheduleValid=true;
  reports[2].summary.postResetSamples--;
  assert.equal(fieldSummary(reports),null);
});

test('cached modules are distinct from unavailable API timings and engines',async()=>{
  const {deliveryMetrics}=await import('../src/sandbox/diagnostics.js');
  const mod={name:'https://example.org/sub/assets/'+'a'.repeat(24)+'/src/main.js',
    decodedBodySize:9200,transferSize:0};
  const css={...mod,name:mod.name.replace('src/main.js','styles/base.css'),transferSize:421};
  const read=entries=>deliveryMetrics(null,entries,true);
  assert.equal(read([css,mod]).appTransferBytes,421);
  assert.equal(read([mod]).appTransferBytes,0);
  assert.equal(read([mod]).appEncodedBytes,null);
  assert.equal(read([{...mod,encodedBodySize:231}]).appEncodedBytes,231);
  assert.equal(read([mod,{...css,decodedBodySize:0}]).appTransferBytes,null);
  assert.equal(read([]).appTransferBytes,null);
  assert.equal(read([mod]).engineTransferBytes,null);
});

test('delayed GPU readings return to the submitting frame and disjoint results are dropped',()=>{
  const deleted=[],rows=[0,1,2,3].map(()=>({gpuMs:null}));
  const queue=rows.map((row,i)=>({row,query:i}));
  const ext={GPU_DISJOINT_EXT:3};
  let ready=false,disjoint=false;
  const gl={QUERY_RESULT_AVAILABLE:1,QUERY_RESULT:2,
    getParameter:()=>disjoint,
    getQueryParameter:(q,k)=>k===1?ready:q*1750000,
    deleteQuery:q=>deleted.push(q)};
  pollTimer(gl,ext,queue);
  assert.equal(queue.length,4);
  ready=true;
  pollTimer(gl,ext,queue);
  pollTimer(gl,ext,queue);
  disjoint=true;
  pollTimer(gl,ext,queue);
  assert.deepEqual(rows.map(r=>r.gpuMs),[0,1.75,null,null]);
  assert.deepEqual(deleted,[0,1,2,3]);
  assert.equal(queue.length,0);
});

test('peaks preserve missing observations and distinguish a measured zero',()=>{
  assert.equal(measuredPeak([{v:null},{},{v:NaN},{v:-1}],'v'),null);
  assert.equal(measuredPeak([{v:0}],'v'),0);
  assert.equal(measuredPeak([{v:0}],'v',true),null);
  assert.equal(measuredPeak([{v:9},{v:0,resetEvent:true}],'v',true),0);
  assert.equal(measuredPeak([{v:9},{v:1}],'v'),9);
});

test('draw counters use primitive topology and instance count',()=>{
  const gl={TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6};
  assert.equal(submittedTriangles(gl,4,11,4),12);
  assert.equal(submittedTriangles(gl,5,6,2),8);
  assert.equal(submittedTriangles(gl,6,2,1),0);
  assert.equal(submittedTriangles(gl,6,9,1),7);
  assert.equal(submittedTriangles(gl,1,30,3),0);
});

test('verify the clock before each reset even with multi-step frames',()=>{
  const rows=[{steps:61},...Array.from({length:9},(_,i)=>({
    steps:i===8?59:60,resetEvent:true,resetAfterStep:61+60*i
  }))];
  assert.equal(resetSchedule(rows,'resets',600),true);
  assert.equal(resetSchedule(rows,'repair',600),true);
  assert.equal(resetSchedule(rows,'idle',600),null);
  assert.equal(resetSchedule([{steps:301},{resetEvent:true,resetAfterStep:301,steps:59}],'endurance',360),true);
  rows[2].steps+=2;
  rows[3].steps-=2;
  assert.equal(resetSchedule(rows,'resets',600),false);
  rows[3].resetAfterStep+=2;
  assert.equal(resetSchedule(rows,'resets',600),false);
});

test('drain ready GPU samples in order and stop immediately on an unavailable query',()=>{
  const rows=[0,1,2,3].map(()=>({gpuMs:null}));
  const queue=rows.map((row,query)=>({row,query}));
  const seen=[];
  const gl={QUERY_RESULT_AVAILABLE:1,QUERY_RESULT:2,getParameter:()=>false,
    getQueryParameter(q,k){if(k===2)return q*1e6;seen.push(q);return q!==2;},
    deleteQuery(){}};
  collectTimers(gl,{},queue);
  assert.deepEqual(seen,[0,1,2]);
  assert.deepEqual(rows.map(r=>r.gpuMs),[0,1,null,null]);
  assert.equal(queue.length,2);
});

test('malformed optional timings cannot poison a restored table',()=>{
  const check=extra=>recoverableSummary({initial:{},adapter:{},summaryOnly:true,
    summary:{fps:49,p95:30,p99:40,frames:12,...extra}});
  assert.ok(check({gpuSamples:0,gpuMeanMs:null}));
  assert.ok(check({gpuSamples:1,gpuMeanMs:0,gpuP95Ms:0}));
  assert.ok(check({}));
  for(const invalid of [{gpuSamples:2,gpuMissingFrames:11,gpuMeanMs:2,gpuP95Ms:3},
    {gpuSamples:1,gpuTimerAvailable:false,gpuMeanMs:2,gpuP95Ms:3},{gpuSamples:1},{gpuSamples:13},{gpuSamples:0,gpuMeanMs:2},
    {gpuP95Ms:'9'},{peakPostResetMs:[]},{v2Fps:{}},{p99:10},{fps:0}])
    assert.equal(check(invalid),false);
});

test('continuous play rejects missing cycles, disrupted resets and workload changes',()=>{
  const sample=n=>({case:'endurance',done:true,status:'complete',valid:true,exercised:true,
    build:'test',seed:25,initial:{scale:.72},summary:{cycle:n,pattern:n%3?'breach':'collapse',
      resetScheduleValid:true,resets:1,totalElapsedMs:n*6000,measuredSteps:360,width:557,height:213}});
  const a=sample(1),b=sample(2);
  assert.ok(nextCycle(null,a)&&nextCycle(a,b)&&nextCycle(b,sample(3)));
  assert.equal(nextCycle(null,b),false);
  assert.equal(nextCycle(a,a),false);
  assert.equal(nextCycle(a,sample(3)),false);
  for(const diff of [{width:556},{measuredSteps:359},{totalElapsedMs:6000},
    {resetScheduleValid:false},{pattern:'collapse'},{resets:0}]){
    assert.equal(nextCycle(a,{...b,summary:{...b.summary,...diff}}),false);
  }
  for(const diff of [{lostContext:true},{exercised:false},{valid:false},{status:'interrupted'},{initial:{scale:.9}}]){
    assert.equal(nextCycle(a,{...b,...diff}),false);
  }
});
