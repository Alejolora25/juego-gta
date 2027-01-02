export const cases=['idle','walk','shot','burst','partial','collapse','debris','resets'];

// Reported by the owner on Xiaomi 17 Ultra. Never use these as current measurements.
const baseline={
  idle:[60.09,17.6,18.3],walk:[60.27,17.6,19.1],shot:[60.01,18.2,26.4],
  burst:[59.98,18.3,20.4],partial:[59.86,17.9,20.3],collapse:[60.19,19.2,27],
  debris:[60.02,18.2,27.7],resets:[58.40,17.9,73.2]
};
export const fieldProfiles=['low','medium','high'];
export const fieldCases=['walk','collapse','resets'];

// The row recording a reset begins AFTER the last step of the old world.
// Verify step accounting independently from the scheduled count. A delayed
// reset must not pass by merely arriving before the end of the trial.
export function resetSchedule(rows,label,limit){
  if(!['endurance','resets','repair'].includes(label))return null;
  const every=label==='endurance'?300:60;
  let count=0,steps=0;
  for(const row of rows){
    if(row.resetEvent){
      count++;
      if(row.resetAfterStep!==steps||steps!==every*count+1)return false;
    }else if(row.resetAfterStep!=null)return false;
    if(!Number.isInteger(row.steps)||row.steps<0)return false;
    steps+=row.steps;
  }
  return steps===limit&&count===Math.floor((limit-1)/every);
}

function validResets(report){
  const s=report.summary;
  return s.resets===9&&s.postResetSamples===9&&s.scheduledResets===9&&
    s.resetScheduleValid===true&&(!report.rows||resetSchedule(report.rows,'resets',600));
}

// Shared checks for a complete matrix and for its saved prefix. Each
// profile has a different framebuffer but must stay consistent internally.
function fieldValid(reports){
  const key=r=>JSON.stringify([r.build,r.browser,r.dpr,r.adapter?.renderer,r.adapter?.api,
    r.adapter?.acceleration,r.viewportWidth,r.viewportHeight]);
  const first=reports[0];
  if(!first?.build||!first.browser||!first.adapter||!first.viewportWidth||!first.viewportHeight)return false;
  for(const r of reports){
    const {summary:s,initial:i}=r??{};
    const profile=i?.profile;
    if(!fieldProfiles.includes(profile)||!fieldCases.includes(r.case))return false;
    const ref=reports.find(row=>row?.initial?.profile===profile);
    if(!r.fieldRun||r.referenceRun||r.lostContext||r.status&&r.status!=='complete'||key(r)!==key(first)||
        !r.valid||!r.exercised||!r.done||r.ticks!==600||r.limit!==600||r.seed!==25||r.warmup!==60||
        i.effective!==profile||i.scenario!=='port'||i.dusk||!sameWorkload(ref.initial,i)||
        !s?.stableResolution||!s.stableSettings||s.measuredSteps!==600||
        !(s.width>0&&s.height>0)||s.width!==ref.summary.width||s.height!==ref.summary.height||
        ![s.fps,s.p95,s.p99].every(v=>Number.isFinite(v)&&v>0)||s.p99<s.p95||
        (r.case==='resets'&&!validResets(r)))return false;
  }
  return true;
}

export function fieldCheckpoint(reports,{build,browser,dpr}){
  const first=reports[0];
  return !!build&&build!=='source'&&first?.build===build&&first.browser===browser&&first.dpr===dpr&&
    !!first.adapter?.renderer&&!!first.adapter.api&&presetPrefix(reports,true);
}

// Each profile keeps its own framebuffer. Reject interrupted or mixed runs.
// Report the slowest trial, never an average across unlike workloads.
export function fieldSummary(reports){
  if(reports.length!==fieldProfiles.length*fieldCases.length)return null;
  if(!fieldValid(reports))return null;
  const groups=[];
  for(const profile of fieldProfiles){
    const group=reports.filter(r=>r.initial?.profile===profile);
    const ref=group[0];
    if(group.length!==fieldCases.length||!fieldCases.every(k=>group.some(r=>r.case===k)))return null;
    let worst=null,slowest=null;
    for(const r of group){
      const s=r.summary;
      if(!worst||worst.summary.p99<s.p99)worst=r;
      if(!slowest||slowest.summary.fps>s.fps)slowest=r;
    }
    groups.push({profile,width:ref.summary.width,height:ref.summary.height,
      fps:slowest.summary.fps,slowest:slowest.case,p99:worst.summary.p99,worst:worst.case});
  }
  return groups;
}

export function xiaomiReference(report){
  const {initial:i,summary:s}=report;
  const values=baseline[report.case];
  if(!Array.isArray(values)||!report.valid||!report.done||report.seed!==25||report.limit!==600||
      s.stableSettings===false||i?.scenario!=='port'||i.effective!=='low'||i.shadows||i.dusk||!s.stableResolution||
      s.width!==557||s.height!==213)return null;
  const [v2Fps,v2P95,v2P99]=values;
  return {v2Fps,v2P95,v2P99};
}

// Compare only a single complete run of the reference workload. An Adreno
// string is a hint about a renderer, never proof of the phone model.
function referenceBatch(reports){
  if(!reports.length||reports.length>cases.length||new Set(reports.map(r=>r.case)).size!==reports.length)return null;
  const identity=r=>JSON.stringify([r.build,r.browser,r.dpr,r.adapter?.renderer,r.adapter?.api,
    r.adapter?.acceleration,r.initial?.scale,r.initial?.adaptive]);
  const first=reports[0],key=identity(first);
  if(!first.build||!first.adapter||!first.browser)return null;
  let fps=0,baselineFps=0,worst=null,resetDelta=null;
  for(const r of reports){
    const s=r.summary;
    if(!s||!r.initial||r.lostContext||r.status&&r.status!=='complete'||(s.measuredSteps!=null&&s.measuredSteps!==600)||!sameWorkload(first.initial,r.initial)||identity(r)!==key||r.ticks!==600||r.warmup!==60||r.exercised!==true||
      r.initial.profile!=='low'||s.stableSettings!==true||!s.stableResolution||
      ![s.fps,s.p95,s.p99].every(v=>Number.isFinite(v)&&v>0)||s.p95>s.p99)return null;
    const ref=xiaomiReference(r);
    if(!ref)return null;
    fps+=s.fps;
    baselineFps+=ref.v2Fps;
    if(!worst||s.p99>worst.p99)worst={name:r.case,p99:s.p99};
    if(r.case==='resets'){
      if(!validResets(r))return null;
      resetDelta=s.p99-ref.v2P99;
    }
  }
  const software=first.adapter.acceleration==='software';
  const similar=!software&&/Adreno[^0-9]*840\b/i.test(first.adapter.renderer??'')&&
    /Android/i.test(first.browser)&&first.dpr===3;
  return {fps:fps/cases.length,worst,software,similar,
    deltaFps:similar?(fps-baselineFps)/cases.length:null,resetDelta:similar?resetDelta:null};
}

export function referenceSeries(reports){
  return reports.length===cases.length?referenceBatch(reports):null;
}

// While a page stays open the browser can legitimately mask the renderer.
// Across reloads the stricter checkpoint checks must also pass.
export function presetPrefix(reports,field){
  if(field)return reports.length<=fieldProfiles.length*fieldCases.length&&reports.every((r,i)=>
    r?.initial?.profile===fieldProfiles[Math.floor(i/fieldCases.length)]&&r.case===fieldCases[i%fieldCases.length])&&
    fieldValid(reports);
  return reports.every((r,i)=>r?.referenceRun===true&&!r.fieldRun&&r.case===cases[i])&&!!referenceBatch(reports);
}

// Only a prefix of independent reference trials can be continued. Never join
// two endurance sessions, or treat restarting the browser as a thermal test.
export function validCheckpoint(reports,{build,browser,dpr}){
  return !!build&&build!=='source'&&reports.length>0&&
    presetPrefix(reports,false)&&reports.every(r=>r.build===build&&r.browser===browser&&
      r.dpr===dpr&&r.adapter?.renderer&&r.adapter.api);
}

// Continuous runs keep one world. Compare matching workloads rather than
// comparing the first breach with the final, more expensive collapse.
export function nextCycle(previous,report){
  const s=report?.summary;
  const n=previous?previous.summary.cycle+1:1;
  return report?.case==='endurance'&&s?.cycle===n&&s.pattern===(n%3?'breach':'collapse')&&
    report.done===true&&report.status==='complete'&&report.valid===true&&report.exercised===true&&
    !report.lostContext&&s.measuredSteps===360&&s.resetScheduleValid===true&&s.resets===1&&
    Number.isFinite(s.totalElapsedMs)&&s.totalElapsedMs>(previous?.summary.totalElapsedMs??0)&&
    (!previous||previous.build===report.build&&previous.seed===report.seed&&
      previous.summary.width===s.width&&previous.summary.height===s.height&&
      sameWorkload(previous.initial,report.initial));
}

export function drift(reports,current){
  const s=current.summary;
  const usable=r=>r.valid&&!r.lostContext&&(!r.status||r.status==='complete')&&
    Number.isSafeInteger(r.summary.cycle)&&r.summary.cycle>0&&r.summary.stableResolution&&r.summary.stableSettings!==false;
  if(!usable(current))return null;
  const peers=[];
  for(const r of reports){
    if(!usable(r)||r.summary.pattern!==s.pattern||r.build!==current.build||
      r.summary.width!==s.width||r.summary.height!==s.height||r.seed!==current.seed||
      r.browser!==current.browser||r.dpr!==current.dpr||r.adapter?.api!==current.adapter?.api||
      r.adapter?.renderer!==current.adapter?.renderer||r.adapter?.acceleration!==current.adapter?.acceleration||
      !sameWorkload(r.initial,current.initial))continue;
    // Duplicated or reordered cycle numbers do not describe one continuous run.
    if(r.summary.cycle>=s.cycle||r.summary.cycle<=peers.at(-1)?.summary.cycle)return null;
    peers.push(r);
  }
  peers.push(current);
  if(peers.length<6)return null;
  function change(field){
    const median=items=>{
      const values=items.map(r=>r.summary[field]);
      return values.every(Number.isFinite)?values.sort((a,b)=>a-b)[1]:null;
    };
    const early=median(peers.slice(0,3)),late=median(peers.slice(-3));
    return early==null||late==null?null:late-early;
  }
  return {samples:peers.length,fps:change('fps'),p95:change('p95'),p99:change('p99'),
    heap:change('endHeap'),reset:change('peakPostResetMs')};
}

// Associate each result with its originating row, even if the driver returns
// it several frames later. Never wait for, or fabricate, an unavailable time.
export function pollTimer(gl,ext,queue){
  if(!queue.length)return;
  const {query,row}=queue[0];
  if(!gl.getQueryParameter(query,gl.QUERY_RESULT_AVAILABLE))return;
  if(gl.getParameter(ext.GPU_DISJOINT_EXT)){
    for(const item of queue)gl.deleteQuery(item.query);
    queue.length=0;
    return;
  }
  queue.shift();
  const ns=gl.getQueryParameter(query,gl.QUERY_RESULT);
  gl.deleteQuery(query);
  if(Number.isFinite(ns)&&ns>=0)row.gpuMs=ns/1e6;
}

// Drain a ready prefix without waiting on the GPU. In particular, a slow
// query must not leave the queue permanently full on a slower device.
export function collectTimers(gl,ext,queue){
  while(queue.length){
    const before=queue.length;
    pollTimer(gl,ext,queue);
    if(queue.length===before)break;
  }
}

// A corrupt optional reading can crash formatting as easily as a bad FPS.
// Keep legacy summaries with missing fields, but never coerce numbers.
export function recoverableSummary(r){
  const s=r?.summary;
  if(!r?.summaryOnly||!r.initial||!r.adapter||r.rows||!s)return false;
  if(![s.fps,s.p95,s.p99].every(v=>Number.isFinite(v)&&v>0)||s.p99<s.p95)return false;
  for(const key of ['peakPostResetMs','gpuMeanMs','gpuP95Ms','v2Fps','v2P95','v2P99','endHeap']){
    const v=s[key];
    if(v!=null&&(!Number.isFinite(v)||v<0))return false;
  }
  if(s.frames!=null&&(!Number.isSafeInteger(s.frames)||s.frames<1))return false;
  if(s.gpuSamples!=null&&(!Number.isSafeInteger(s.gpuSamples)||s.gpuSamples<0||
    s.frames==null||s.gpuSamples>s.frames||s.gpuSamples===0&&(s.gpuMeanMs!=null||s.gpuP95Ms!=null)||
    s.gpuSamples>0&&(s.gpuTimerAvailable===false||s.gpuMeanMs==null||s.gpuP95Ms==null)))return false;
  if(s.gpuMissingFrames!=null&&(s.gpuSamples==null||s.gpuMissingFrames!==s.frames-s.gpuSamples))return false;
  return true;
}

// Counts describe submitted primitives, not the number that survive
// culling, clipping or depth tests. Count every instance in one draw.
export function submittedTriangles(gl,mode,count,instances){
  if(mode===gl.TRIANGLES)return Math.floor(count/3)*instances;
  if(mode===gl.TRIANGLE_STRIP||mode===gl.TRIANGLE_FAN)return Math.max(count-2,0)*instances;
  return 0;
}

export function measuredPeak(rows,key,onlyReset=false){
  let peak=null;
  for(const row of rows){
    if(onlyReset&&!row.resetEvent)continue;
    const value=row[key];
    if(Number.isFinite(value)&&value>=0&&(peak===null||value>peak))peak=value;
  }
  return peak;
}

export function gpuTiming(rows){
  // Asynchronous timer samples can arrive frames later or be unavailable.
  const times=rows.map(r=>r.gpuMs).filter(t=>Number.isFinite(t)&&t>=0).sort((a,b)=>a-b);
  const n=times.length;
  return {gpuSamples:n,gpuMeanMs:n?times.reduce((sum,t)=>sum+t,0)/n:null,
    gpuP95Ms:n?times[Math.ceil(.95*n)-1]:null};
}

export function generator(seed){
  let state=seed>>>0;
  return ()=>{
    state=(Math.imul(1664525,state)+1013904223)>>>0;
    return state/4294967296;
  };
}

// Measurements taken under different workloads must not be pooled, even
// when the device clamps both presets to the same internal resolution.
const workload=['scenario','profile','effective','shadows','dusk','exposure','far','effects',
  'particleLimit','debrisLimit','gravity','scale','filterLevel','effectiveFilter','shadowSize','antialias','fov','steadyView','softFlash','softImpact','pulseTouch','challenge','goalMode','infinite'];
export function sameWorkload(a,b){
  for(const key of workload)if(a[key]!==b[key])return false;
  return true;
}

export function summary(rows){
  if(!rows.length) return {frames:0};
  const times=rows.map(r=>r.ms).sort((a,b)=>a-b);
  const total=key=>rows.reduce((n,r)=>n+r[key],0);
  const at=q=>times[Math.ceil(times.length*q)-1];
  const realMs=total('ms');
  return {frames:times.length,realMs,simulatedMs:total('simMs'),fps:1000*times.length/realMs,
    meanMs:realMs/times.length,p50:at(.5),p95:at(.95),p99:at(.99),
    physicsMs:total('physicsMs'),playerMs:total('playerMs'),meshMs:total('meshMs')};
}

// Cadence measures wall time between frames. Slow simulation by itself
// must never count as a missed presentation.
export function framePacing(rows){
  let longFrames=0,stalls=0,longestRun=0,run=0,worstMs=0;
  for(const {ms} of rows){
    if(ms>1000/30){longFrames++;run++;}else run=0;
    if(ms>=50)stalls++;
    longestRun=Math.max(run,longestRun);
    worstMs=Math.max(worstMs,ms);
  }
  return {longFrames,stalls,longestRun,worstMs};
}

// The presentation interval spanning the NEXT update may contain the
// first render of the repaired scene. Keep it distinct from reset CPU.
export function resetTiming(rows){
  let next=0,peak=null;
  for(let i=1;i<rows.length;i++){
    if(!rows[i-1].resetEvent)continue;
    next++;
    peak=Math.max(peak??0,rows[i].ms);
  }
  return {postResetSamples:next,peakPostResetMs:peak};
}

// Fixed simulation ticks, not wall-clock delays. Direct impacts isolate structure from aiming.
export function script(name,tick,scene,gun,input){
  if(name==='endurance'){
    // Two ordinary breaches followed by a connected remnant. Each cycle ends
    // with a reset and a quiet interval to inspect the restored world.
    const local=tick%360;
    if(Math.floor(tick/360)%3===2){
      if(local<150)script('collapse',local,scene,gun,input);
    }else if(local===12)scene.blast({x:0,y:1.6,z:.14});
    if(local===300)input.reset=true;
  }
  if(name==='walk'){
    input.z=tick<120?1:tick<240?-1:0;
    input.x=tick>=240&&tick<360?1:0;
  }
  if(name==='shot'&&tick===12) gun.fire();
  if(name==='burst'&&tick%85===12) gun.fire();
  if(name==='resets'&&tick>0&&tick%60===0) input.reset=true;
  if(name==='repair'&&tick<540&&tick%60===12)scene.blast({x:0,y:1.6,z:.14});
  if(name==='repair'&&tick>0&&tick%60===0)input.reset=true;
  if(name==='debris'&&tick===222&&scene.activeDebris){
    for(const [x,z] of [[-4,-8],[4,-8],[0,0]]){
      if(scene.activeDebris()>=scene.budget())break;
      scene.blast({x,y:1,z});
    }
  }
  const hits=events;
  const hit=hits[name]?.[(tick-12)/30];
  if(hit)scene.blast({x:hit[0],y:hit[1],z:hit[2]});
}

const events={
    partial:[[0,1.6,.14]],
    collapse:[[0,0.45,.14],[0,0.45,-9],[-4,0.45,-8],[4,0.45,-8],[-4,0.45,-2],[4,0.45,-2],[-7,0.45,-7],[7,0.45,-7],[-7,0.45,-2],[7,0.45,-2]],
    debris:[[0,1.6,0],[-7,1,7],[7,1,13],[-13,1,-2],[3,1,35],[24,1,0],[0,1.6,-9]]
};

// Browser timing entries are relative to this document's navigation. Restrict
// byte counts to resources the browser exposes and never export visited URLs.
export function deliveryMetrics(nav,resources,network){
  const engines=resources.filter(r=>/playcanvas@|rapier3d-compat@/.test(r.name));
  const appFiles=network?resources.filter(r=>/\/assets\/[0-9a-f]{24}\/(src|styles)\//.test(r.name)):[];
  const appBytes=key=>appFiles.length&&appFiles.every(r=>r.decodedBodySize>0&&Number.isFinite(r[key]))
    ?appFiles.reduce((sum,r)=>sum+r[key],0):null;
  const visible=engines.filter(r=>r.decodedBodySize>0);
  const bytes=key=>engines.length===2&&visible.length===2
    ?visible.reduce((sum,r)=>sum+r[key],0):null;
  const duration=pattern=>engines.find(r=>r.name.includes(pattern))?.duration??null;
  return {
    ttfbMs:network&&nav?.responseStart>0?nav.responseStart-nav.startTime:null,
    htmlDownloadMs:network&&nav?.responseStart>0?nav.responseEnd-nav.responseStart:null,
    htmlTransferBytes:network&&nav?.decodedBodySize>0?nav.transferSize:null,
    htmlEncodedBytes:network&&nav?.decodedBodySize>0?nav.encodedBodySize:null,
    htmlDecodedBytes:network&&nav?.decodedBodySize>0?nav.decodedBodySize:null,
    appFiles:appFiles.length,appTransferBytes:appBytes('transferSize'),appEncodedBytes:appBytes('encodedBodySize'),appDecodedBytes:appBytes('decodedBodySize'),
    engineTransferBytes:bytes('transferSize'),engineDecodedBytes:bytes('decodedBodySize'),
    playcanvasFetchMs:duration('playcanvas@'),rapierFetchMs:duration('rapier3d-compat@')
  };
}

export function diagnostics(app,options,seed,dispose){
  // The recovery probe needs the adapter and the initial profile only.
  // Do not retain a growing array of measurements in a heap lifetime test.
  const build=document.querySelector('meta[name="zc-build"]')?.content??'source';
  const inventoryOnly=options.has('qa')&&options.has('inventory')&&!options.has('bench');
  const device=app.graphicsDevice,gl=device.gl;
  // The release build omits profiler counters. Observe triangle submissions on
  // this diagnostic context only, including the shadow pass, without GPU readback.
  let rendering=null,renderStart=0;
  if(gl&&!inventoryOnly){
    for(const name of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){
      const original=gl[name].bind(gl);
      gl[name]=(...args)=>{
        if(rendering){
          const count=args[name.startsWith('drawElements')?1:2];
          const instances=name.endsWith('Instanced')?args.at(-1):1;
          rendering.draws++;
          rendering.triangles+=submittedTriangles(gl,args[0],count,instances);
        }
        return original(...args);
      };
    }
  }
  const ext=gl?.getExtension('WEBGL_debug_renderer_info');
  const renderer=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):null;
  const adapter={renderer,vendor:ext?gl.getParameter(ext.UNMASKED_VENDOR_WEBGL):null,
    api:gl?.getParameter(gl.VERSION)??device.deviceType,
    acceleration:/swiftshader|llvmpipe|softpipe|software rasterizer/i.test(renderer)?'software':'unknown'};
  // Optional asynchronous GPU samples. Never block the frame or substitute CPU time.
  let lostContext=false;
  const extTimer=!inventoryOnly&&gl?.getExtension('EXT_disjoint_timer_query_webgl2');
  const queue=[];
  let current=null,pendingRow=null;
  if(!inventoryOnly){
    app.on('prerender',()=>{
      const row=rendering=pendingRow;
      pendingRow=null;
      if(!row)return;
      renderStart=performance.now();
      if(gl)row.draws=row.triangles=0;
      if(!extTimer||lostContext||queue.length>=6||gl.getQuery(extTimer.TIME_ELAPSED_EXT,gl.CURRENT_QUERY))return;
      const query=gl.createQuery();
      if(query){
        current={query,row};
        gl.beginQuery(extTimer.TIME_ELAPSED_EXT,query);
      }
    });
    app.on('postrender',()=>{
      if(!rendering)return;
      if(current){
        gl.endQuery(extTimer.TIME_ELAPSED_EXT);
        queue.push(current);
        current=null;
      }
      // Main-thread elapsed time, including any driver wait. This does
      // not estimate GPU duration or the time to present on screen.
      rendering.renderCpuMs=performance.now()-renderStart;
      rendering=null;
      if(continuous&&ticks>=limit){
        elapsedMs+=rows.reduce((n,r)=>n+r.ms,0);
        const result=report();
        delete result.rows;
        completed.push({...result,done:true});
        if(completed.length>8)completed.shift();
        recordedTicks=ticks=resets=rows.length=0;
        cycle++;
        clearQueries();
      }else if(rows.length>=12000||label!=='manual'&&ticks>=limit){
        done=true;
        clearQueries();
      }
    });
  }
  const warmup=Math.min(600,Math.max(0,Math.floor(+options.get('warmup')||0)));
  let warming=warmup;
  const bench=options.get('bench');
  const continuous=bench==='endurance'&&options.has('matrix');
  const label=(cases.includes(bench)||bench==='repair'||continuous)?bench:'manual';
  const completed=[];
  let stableSettings=true,baseline=null,cycle=0,elapsedMs=0;
  // Cap the retained frame samples to one cycle even on high-refresh devices.
  if(continuous)window.takeCycles=()=>completed.splice(0);
  const limit=continuous?360:Math.min(3600,Math.max(60,Math.floor(Number(options.get('ticks'))||600)));
  const rows=[];
  const menuMs=performance.now();
  const delivery=deliveryMetrics(performance.getEntriesByType('navigation')[0],
    performance.getEntriesByType('resource'),/^https?:$/.test(location.protocol));
  let clicked=null,firstPlayMs=null;
  document.getElementById('start').addEventListener('click',()=>{
    clicked=performance.now();
  },{once:true,capture:true});
  let previous=null, ticks=0, recordedTicks=0, done=false, first=true, initial;
  let resets=0,resetMs=0,resetEvent=false,scheduled=false,resetAfterStep=null;
  const panel=document.createElement('aside');
  panel.style.cssText='position:fixed;z-index:80;bottom:6px;left:50%;transform:translateX(-50%);background:#071c21ed;color:white;padding:6px 10px;border-radius:8px;font:12px monospace;white-space:nowrap';
  const labelNode=document.createElement('span');
  panel.append(labelNode);
  let interrupted=false;
  function report(){
    const peak=k=>rows.reduce((v,r)=>Math.max(v,r[k]??0),0);
    const moved=rows.some(r=>Math.abs(r.z-16)>.1||Math.abs(r.x)>.1);
    const last=rows.at(-1);
    const exercised={endurance:resets===1&&peak('repaired')>0&&last?.colliders===baseline&&last?.debris===0&&last?.droppingPiles===0&&last?.groups===0&&last?.visualGroups===0&&last?.broken===0&&last?.traces===0&&last?.batches===initial?.batches&&
        (cycle%3!==2||peak('secondary')>0&&peak('contactLandings')===peak('secondary')&&peak('collapses')>0),
      idle:!peak('broken')&&!peak('shots')&&!moved,walk:moved,
      shot:peak('shots')===1&&peak('broken')>0,burst:peak('shots')>=2&&peak('shots')===Math.ceil((limit-12)/85)&&peak('broken')>0,
      partial:peak('broken')>0&&peak('collapses')===0,
      collapse:peak('secondary')>0&&peak('contactLandings')===peak('secondary')&&peak('collapses')>0,
      debris:peak('debris')>=initial?.debrisLimit,
      repair:resets===9&&rows.filter(r=>r.resetEvent&&r.repaired>0&&r.dirtyCells>0).length===9,
      resets:resets>0&&resets===Math.floor((limit-1)/60)}[label]??null;
    const stats={...summary(rows),measuredSteps:recordedTicks,stableSettings,...delivery,firstPlayMs,
      clickToPlayMs:firstPlayMs==null||clicked==null?null:firstPlayMs-clicked,...resetTiming(rows),peakDebris:peak('debris'),peakBroken:peak('broken'),
      peakScore:measuredPeak(rows,'score'),peakCarsBroken:measuredPeak(rows,'carsBroken'),
      peakParticles:peak('particles'),particleSkips:rows.reduce((n,r)=>n+r.particleSkips,0),chipUploads:rows.reduce((n,r)=>n+r.chipUploads,0),
      unchangedBatches:rows.reduce((n,r)=>n+r.chipBatches-r.chipUploads,0),
      peakChipBatches:peak('chipBatches'),peakChips:peak('chipCount'),peakDraws:measuredPeak(rows,'draws'),peakTriangles:measuredPeak(rows,'triangles'),
      peakBodies:peak('awake'),peakHeap:measuredPeak(rows,'heapBytes'),peakResetMs:measuredPeak(rows,'resetMs',true),
      peakRestoreMeshMs:measuredPeak(rows,'reactivationMs',true),maxRepaired:peak('repaired'),
      peakResetFrameMs:measuredPeak(rows,'ms',true),resets,
      scheduledResets:rows.filter(r=>r.resetAfterStep!=null).length,
      peakTraces:peak('traces'),airHits:peak('airHits'),airPanels:peak('airPanels'),
      stagedDrops:peak('stagedDrops'),retainedPanels:peak('retainedPanels'),
      stableResolution:rows.length>0&&rows.every(r=>r.width===rows[0].width&&r.height===rows[0].height),
      peakVisualGroups:peak('visualGroups'),visualContacts:peak('visualContacts'),visualSettled:peak('visualSettled'),
      peakDroppingPiles:peak('droppingPiles'),rubbleLandings:peak('rubbleLandings'),
      secondary:peak('secondary'),shots:peak('shots'),width:rows[0]?.width,height:rows[0]?.height,
      heavyLandings:peak('heavyLandings'),waterLandings:peak('waterLandings'),quenched:peak('quenched'),
      contactLandings:peak('contactLandings'),chains:peak('chains'),vehicleHits:peak('vehicleHits'),stripped:peak('stripped'),
      ...framePacing(rows),...gpuTiming(rows),gpuTimerAvailable:!!extTimer,
      peakUpdateCpuMs:measuredPeak(rows,'updateCpuMs'),peakSyncCpuMs:measuredPeak(rows,'syncCpuMs'),peakEffectsCpuMs:measuredPeak(rows,'effectsCpuMs')};
    stats.peakRenderCpuMs=measuredPeak(rows,'renderCpuMs');
    stats.gpuMissingFrames=stats.frames-stats.gpuSamples;
    stats.gpuStatus=lostContext?'context-lost':!extTimer?'unavailable':stats.gpuSamples?'sampled':'no-samples';
    if(continuous)Object.assign(stats,{cycle:cycle+1,pattern:cycle%3===2?'collapse':'breach',
      endHeap:last?.heapBytes??null,endColliders:last?.colliders,endBatches:last?.batches,
      peakBatches:peak('batches'),totalElapsedMs:elapsedMs});
    const complete=label!=='manual'&&ticks===limit&&recordedTicks===limit;
    stats.renderTiming='prerender-postrender';
    stats.renderSamples=rows.filter(r=>Number.isFinite(r.renderCpuMs)).length;
    const status=lostContext||interrupted?'interrupted':label==='manual'?'manual':
      complete?'complete':done?'incomplete':'running';
    stats.resetScheduleValid=complete?resetSchedule(rows,label,limit):null;
    const valid=exercised==null?null:status==='complete'&&exercised&&stableSettings&&
      stats.stableResolution&&stats.resetScheduleValid!==false;
    return {version:3,build,case:label,exercised,seed,ticks,limit,warmup,done,menuMs,adapter,valid,lostContext,status,
      synthetic:continuous||['partial','collapse','debris','repair'].includes(label),isolated:window.crossOriginIsolated,
      browser:navigator.userAgent,dpr:devicePixelRatio,initial,summary:stats,rows};
  }
  function download(csv=false){
    const a=document.createElement('a');
    const data=report();
    const columns=Object.keys(rows[0]??{});
    const info={build,case:label,status:data.status,valid:data.valid,acceleration:adapter.acceleration,
      gpuStatus:data.summary.gpuStatus,seed,steadyView:data.initial?.steadyView,
      softFlash:data.initial?.softFlash,softImpact:data.initial?.softImpact,pulseTouch:data.initial?.pulseTouch};
    const body=csv?[[...columns,...Object.keys(info)],...rows.map(r=>[...columns.map(k=>r[k]),...Object.values(info)])]
      .map(line=>line.join(',')).join('\r\n'):JSON.stringify(data);
    a.href=URL.createObjectURL(new Blob([body],{type:csv?'text/csv':'application/json'}));
    a.download='zona-cero-'+label+'-'+seed+(csv?'.csv':'.json');
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),3000);
  }
  const button=document.createElement('button');
  button.textContent=' ↓ JSON';
  button.style.cssText='display:inline-block;background:none;color:#70efda;border:0;cursor:pointer';
  button.onclick=()=>download();
  const csv=button.cloneNode(true);
  csv.textContent=' ↓ CSV';
  csv.onclick=()=>download(true);
  panel.append(button,csv);
  if(!options.has('matrix')&&(options.has('diagnostic')||bench)){
    document.body.append(panel);
    if(!matchMedia('(any-pointer:coarse)').matches)labelNode.textContent='Diagnóstico · ';
    document.addEventListener('keydown',event=>{if(event.code==='KeyJ')download();});
  }
  window.rangeReport=report;
  window.benchmarkDone=()=>done;
  function clearQueries(){
    pendingRow=null;
    for(const {query} of queue)gl.deleteQuery(query);
    queue.length=0;
  }
  window.releaseBenchmark=()=>{
    clearQueries();
    window.releaseBenchmark=null;
    try{dispose?.();}finally{app.destroy();}
  };
  panel.hidden=true;
  return {
    graphicsLost(){
      // Old query handles and timer extensions are invalid after restoration.
      lostContext=true;
      rendering=current=pendingRow=previous=null;
      queue.length=0;
    },
    pause(){
      if(ticks&&!done&&label!=='manual')interrupted=true;
      previous=null;
      rendering=null;
      clearQueries();
    },
    get scheduledReset(){return scheduled;},
    reset(ms){
      if(label!=='manual'&&!scheduled&&ticks&&!done)interrupted=true;
      resets++;
      resetAfterStep=scheduled?ticks:null;
      scheduled=false;
      resetMs=ms;
      resetEvent=true;
    },
    step(scene,gun,input){
      if(warming>0){warming--;return;}
      if(done||label!=='manual'&&ticks>=limit){
        if(label==='walk') input.x=input.z=0;
        return;
      }
      if(label!=='manual')script(label,continuous?cycle*limit+ticks:ticks,scene,gun,input);
      ticks++;
      // Render the last damaged frame before the scheduled reset. Do not
      // run extra steps on the old scene when a slow frame has time left.
      scheduled=label!=='manual'&&input.reset===true;
      return scheduled||label!=='manual'&&ticks===limit;
    },
    frame(scene,effects,settings,stepMs,physicsMs,playerMs,updateCpuMs,syncCpuMs,effectsCpuMs){
      if(inventoryOnly&&initial)return;
      if(panel.hidden)panel.hidden=false;
      const now=performance.now(),last=previous;
      previous=now;
      if(first){
        app.once('postrender',()=>{firstPlayMs=performance.now();});
        initial={...settings};
        if(continuous){
          baseline=scene.world.colliders.len();
          initial.batches=scene.batchCount();
        }
        first=false;
        if(inventoryOnly)return;
      }
      if(!done&&stableSettings&&!sameWorkload(initial,settings))stableSettings=false;
      collectTimers(gl,extTimer,queue);
      if(warming||ticks===0||done||last===null||now<=last)return;
      let awake=0,sleeping=0;
      scene.world.bodies.forEach(b=>{
        if(b.isDynamic())b.isSleeping()?sleeping++:awake++;
      });
      const pos=scene.player.body.translation();
      // Account for measured ticks only, even when warm-up ends mid-frame.
      // CPU costs and elapsed wall time still cover the complete frame.
      const steps=ticks-recordedTicks;
      recordedTicks=ticks;
      const row={ms:now-last,steps,dusk:!!settings.dusk,x:pos.x,z:pos.z,collapses:scene.stats.collapses,cascades:scene.stats.cascades,
        updateCpuMs,syncCpuMs,effectsCpuMs,gpuMs:null,effective:settings.effective,simMs:steps*stepMs,physicsMs,playerMs,meshMs:scene.stats.meshMs??0,
        width:device.width,height:device.height,trimmedTriangles:scene.stats.trimmedTriangles??0,shadows:settings.shadows&&!settings.low,
        profile:settings.profile,low:settings.low,scenario:settings.scenario,
        draws:null,triangles:null,renderCpuMs:null,
        awake,sleeping,particles:effects.activeParticles(),particleSkips:effects.activeParticles()-effects.submittedParticles(),
        resets,resetMs,resetEvent,resetAfterStep:resetEvent?resetAfterStep:null,repaired:resetEvent?scene.stats.repaired??0:0,
        dirtyCells:resetEvent?scene.stats.dirtyCells??0:0,reactivationMs:resetEvent?scene.stats.reactivationMs??0:0,
        colliders:scene.world.colliders.len(),shots:scene.stats.shots,secondary:scene.stats.secondary,
        heavyLandings:scene.stats.heavyLandings,waterLandings:scene.stats.waterLandings,quenched:scene.stats.quenched,
        contactLandings:scene.stats.contactLandings,chains:scene.stats.chains,vehicleHits:scene.stats.vehicleHits,stripped:scene.stats.stripped,
        traces:scene.stats.traces,airHits:scene.stats.airHits,airPanels:scene.stats.airPanels,
        stagedDrops:scene.stats.stagedDrops,retainedPanels:scene.stats.retainedPanels,
        chipUploads:scene.stats.chipUploads,chipBatches:scene.stats.chipBatches,chipCount:scene.stats.chipCount,
        visualContacts:scene.stats.visualContacts??0,visualSettled:scene.stats.visualSettled??0,
        droppingPiles:scene.stats.droppingPiles,rubbleLandings:scene.stats.rubbleLandings,
        debris:scene.stats.debris,broken:scene.stats.destroyed,
        score:scene.stats.score,carsBroken:scene.stats.carsBroken,groups:scene.stats.groups??0,visualGroups:scene.stats.visualGroups??0,
        heapBytes:performance.memory?.usedJSHeapSize??null};
      if(continuous)row.batches=scene.batchCount();
      rows.push(row);
      pendingRow=row;
      resetEvent=false;
      resetMs=0;
      const finish=!continuous&&(rows.length>=12000||label!=='manual'&&ticks>=limit);
      if(!options.has('matrix')&&(finish||rows.length%10===1)){
        const s=summary(rows.slice(-60));
        labelNode.textContent=label+' '+device.width+'×'+device.height+' · '+s.fps.toFixed(1)+' FPS · p95 '+Math.round(s.p95)+' ms'+(finish?' · FIN':'');
      }
    }
  };
}
