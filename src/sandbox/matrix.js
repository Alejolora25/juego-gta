import {reviewForm} from './review.js';
import {nextCycle,recoverableSummary,presetPrefix,cases,xiaomiReference,referenceSeries,validCheckpoint,drift,fieldCases,fieldProfiles,fieldSummary,fieldCheckpoint} from './diagnostics.js';
const $=id=>document.getElementById(id);
const names=['Reposo','Exploración','Disparo','Serie de disparos','Brecha','Derrumbe','Escombros','Reinicios'];
const labels=['Automático','Bajo','Medio','Alto','Ultra','Personalizado'];
const modes=['auto','low','medium','high','ultra','custom'];
reviewForm(modes,labels);
function choices(id,values,labels){
  values.forEach((value,i)=>{
    const label=document.createElement('label');
    const input=document.createElement('input');
    input.type='checkbox';
    input.checked=id==='cases'||value==='low';
    input.value=value;
    label.append(input,' '+labels[i]);
    $(id).append(label);
  });
}
choices('profiles',modes,labels);
choices('cases',cases,names);
const selected=id=>Array.from($(id).querySelectorAll(':checked'),input=>input.value);
const customLoad=$('customLoad');
for(const [key,title,min,max,step,value] of [
  ['scale','Escala',.65,2,.05,1],['far','Visibilidad',80,280,10,170],
  ['debrisLimit','Escombros',20,120,2,64],['particleLimit','Partículas',30,140,5,90],
  ['exposure','Iluminación',.75,1.35,.05,1],['effects','Efectos',0,1,.1,1]
]){
  const label=document.createElement('label'),input=document.createElement('input');
  const output=document.createElement('output');
  label.className='control';
  Object.assign(input,{type:'range',name:key,min,max,step,value});
  input.oninput=()=>{output.value=input.value;};
  input.oninput();
  input.setAttribute('aria-label',title);
  label.append(title,output,input);
  customLoad.append(label);
}
function readCustom(){
  const params={};
  for(const el of customLoad.querySelectorAll('input,select')){
    if(el.type==='checkbox')params[el.name]=el.checked?'1':'0';
    else if(el.name==='shadowSize'&&el.value==='0')params.shadows='0';
    else params[el.name]=el.value;
  }
  return params;
}
$('profiles').onchange=()=>{customLoad.hidden=!selected('profiles').includes('custom');};
$('profiles').onchange();
let results=[],active=false,frame,interval;
let wakeLock=null,requestId=0;
// A screen lock is optional and scoped to one foreground series. The request
// can resolve after Stop, after switching tabs, or during the next series.
async function keepScreenOn(){
  const id=++requestId;
  const fallback='Mantén la pantalla encendida';
  $('awake').textContent=fallback;
  if(!navigator.wakeLock)return;
  try{
    const lock=await navigator.wakeLock.request('screen');
    if(!active||id!==requestId||document.hidden){await lock.release();return;}
    wakeLock=lock;
    if(!lock.released)$('awake').textContent='Pantalla activa';
    lock.addEventListener('release',()=>{
      if(wakeLock!==lock)return;
      wakeLock=null;
      $('awake').textContent=fallback;
    },{once:true});
  }catch{ /* Playback is still possible with manual screen timeout settings. */ }
}
function releaseScreen(){
  requestId++;
  const lock=wakeLock;
  wakeLock=null;
  if(lock&&!lock.released)lock.release().catch(()=>{});
}
window.addEventListener('pagehide',releaseScreen);
// One small record per completed trial, never the large frame arrays.
const baseKey='zona-cero:series:1:';
const alternate=baseKey+'next:';
let prefix=baseKey,seriesId;
let slot=0,canStore=true,seriesStatus='unknown',seriesTarget=null;
try{if(sessionStorage.getItem(baseKey+'active')==='next')prefix=alternate;}
catch{canStore=false;}
function storedCount(){
  try{
    const n=Number(sessionStorage.getItem(prefix+'count'));
    return Number.isSafeInteger(n)&&n>0&&n<=4096?n:0;
  }
  catch{canStore=false;return 0;}
}
function showBackup(){
  const n=storedCount();
  $('backup').hidden=canStore&&!n;
  $('discard').hidden=!n;
  $('recover').hidden=!n||!!results.length;
  $('backupNote').textContent=!canStore?'Copia local no disponible. Descarga los resultados antes de salir.':
    n+' resúmenes en esta pestaña. El primer resultado de una nueva serie sustituye la copia.';
}
function removeSeries(key,count){
  sessionStorage.removeItem(key+'complete');
  sessionStorage.removeItem(key+'count');
  for(let i=0;i<count;i++)sessionStorage.removeItem(key+i);
}
function clearBackup(){
  removeSeries(prefix,storedCount());
}
// This identifier groups one tab's summaries, never identifies a device.
function newSeriesId(){
  return Date.now().toString(36)+'-'+performance.now().toString(36);
}
function encodeSummary({rows,...report},index){
  return JSON.stringify({...report,seriesTarget,summaryOnly:true,seriesId,seriesIndex:index+1});
}
function checkpoint(report){
  if(!canStore)return;
  if(slot>=4096){canStore=false;return;}
  try{
    const n=storedCount();
    if(!canStore)return;
    if(!slot||n!==slot||!seriesId){
      // Commit a replacement only after every required prefix row fits.
      // The previous bank stays readable even if storage rejects a write.
      seriesId??=newSeriesId();
      const old=prefix,next=old===baseKey?alternate:baseKey;
      let written=0;
      try{
        sessionStorage.removeItem(next+'complete');
        for(const row of results){
          sessionStorage.setItem(next+written,encodeSummary(row,written));
          written++;
        }
        sessionStorage.setItem(next+'count',String(written));
        sessionStorage.setItem(baseKey+'active',next===alternate?'next':'base');
      }catch(error){
        removeSeries(next,written);
        throw error;
      }
      prefix=next;
      slot=written;
      removeSeries(old,n);
    }else{
      sessionStorage.setItem(prefix+slot,encodeSummary(report,slot));
      try{sessionStorage.setItem(prefix+'count',String(slot+1));}
      catch(error){sessionStorage.removeItem(prefix+slot);throw error;}
      slot++;
    }
  }catch{canStore=false;}
}
$('discard').onclick=()=>{
  if(active)return;
  try{clearBackup();}catch{canStore=false;}
  showBackup();
};
$('recover').onclick=()=>{
  if(active)return;
  try{
    const n=storedCount();
    // A truncated tail must not hide preceding valid summaries. Never
    // skip a gap or splice rows from a different tab or previous workload.
    const saved=[];
    for(let i=0;i<n;i++){
      let r;
      try{r=JSON.parse(sessionStorage.getItem(prefix+i));}catch{break;}
      if(!recoverableSummary(r))break;
      // A valid JSON row may still belong to a different series or index.
      // Accept legacy unnumbered backups, including their original prefix.
      if((r.seriesId!==undefined||r.seriesIndex!==undefined)&&
          (r.seriesIndex!==i+1||typeof r.seriesId!=='string'||!r.seriesId))break;
      if(i&&(r.seriesId!==saved[0].seriesId||r.seriesTarget!==saved[0].seriesTarget||
          r.build!==saved[0].build||!!r.fieldRun!==!!saved[0].fieldRun||
          !!r.referenceRun!==!!saved[0].referenceRun))break;
      if(r.case==='endurance'||saved[0]?.case==='endurance'){
        // Legacy exports predate resetScheduleValid. Always validate the
        // sequence, then use full validation for instrumented sessions.
        if(r.case!=='endurance'||r.summary.cycle!==i+1||
          (r.summary.resetScheduleValid!=null&&!nextCycle(saved.at(-1),r)))break;
      }
      if(r.fieldRun||r.referenceRun){
        // Older reports without matching measurement rules remain exportable.
        // Only stop for a misplaced trial. canResume validates measurements.
        const list=r.fieldRun?fieldCases:cases;
        if(i>=list.length*(r.fieldRun?fieldProfiles.length:1)||r.case!==list[i%list.length]||
            r.fieldRun&&r.initial.profile!==fieldProfiles[Math.floor(i/list.length)])break;
      }
      saved.push(r);
    }
    if(!saved.length)throw Error();
    const truncated=saved.length!==n;
    seriesId=saved[0].seriesId;
    seriesTarget=saved[0].seriesTarget??null;
    seriesStatus=(truncated||seriesTarget!=null&&seriesTarget!==n)?'interrupted':sessionStorage.getItem(prefix+'complete')===String(n)?'complete':
      'seriesTarget' in saved[0]?'interrupted':'unknown';
    results=[];
    document.querySelector('tbody').replaceChildren();
    $('trends').hidden=true;
    $('breach').textContent=$('collapse').textContent='';
    for(const report of saved)append(report,report.elapsedMs,true);
    finish('Resúmenes recuperados · '+saved.length+(truncated?' de '+n+'. Copia incompleta':'')+
      '. Sin muestras individuales. Puedes exportar JSON o CSV.');
  }catch{ $('message').textContent='No se pudo leer la copia de esta pestaña.'; }
};
showBackup();
const identity={build:document.querySelector('meta[name="zc-build"]')?.content,
  browser:navigator.userAgent,dpr:devicePixelRatio};
function canResume(){
  if(results[0]?.fieldRun)
    return results.length<fieldCases.length*fieldProfiles.length&&fieldCheckpoint(results,identity);
  return results.length<cases.length&&validCheckpoint(results,identity);
}
function compareSeries(){
  const panel=$('comparison');
  panel.hidden=true;
  if(!results.length||!results.some(r=>r.referenceRun))return;
  const totals=referenceSeries(results);
  panel.hidden=false;
  if(!totals){
    panel.textContent='Serie sin comparación global. Comprueba los ocho ensayos, los reinicios y la resolución de 557 × 213.';
    return;
  }
  const {fps,worst,similar,software,deltaFps,resetDelta}=totals;
  const signed=(n,d)=>(n>0?'+':'')+n.toFixed(d);
  const mean='Media de los 8 ensayos · '+fps.toFixed(2)+' FPS. Mayor P99 · '+
    names[cases.indexOf(worst.name)]+' ('+worst.p99.toFixed(1)+' ms). ';
  panel.textContent=(results.some(r=>r.resumed)?'Serie reanudada · revisa posibles cambios de temperatura. ':'')+mean+(similar?'Adreno 840 detectada. Confirma el teléfono y la versión de Chrome. Frente a V2, '+
    signed(deltaFps,2)+' FPS y '+signed(resetDelta,1)+' ms en P99 de reinicios. Menos milisegundos es mejor.':
    software?'Renderizado por software. Sin comparación física.':'Datos del dispositivo distintos o incompletos. Sin comparación física.');
}
function compareField(){
  const panel=$('fieldResult');
  panel.hidden=!results.some(r=>r.fieldRun)||!!(results[0]?.fieldRun&&canResume());
  if(panel.hidden)return;
  const groups=fieldSummary(results);
  if(!groups){
    panel.textContent='Sin comparativa de perfiles. Comprueba los nueve ensayos, los reinicios, la orientación y las resoluciones.';
    return;
  }
  panel.textContent=results[0].adapter.acceleration==='software'?
    'Renderizado por software. Sin certificación física.':'Resultados de esta sesión. Repite tras enfriar el dispositivo.';
  if(results.some(r=>r.resumed))panel.textContent+=' Serie reanudada. Revisa posibles cambios de temperatura.';
  const name=k=>names[cases.indexOf(k)];
  for(const row of groups){
    const line=document.createElement('div');
    line.textContent=labels[modes.indexOf(row.profile)]+' · '+row.width+' × '+row.height+
      ' · Media más baja '+row.fps.toFixed(1)+' FPS ('+name(row.slowest)+') · Mayor P99 '+
      row.p99.toFixed(1)+' ms ('+name(row.worst)+')';
    panel.append(line);
  }
}
function finish(message,complete=false){
  if(active){
    seriesStatus=complete?'complete':'interrupted';
    if(complete&&canStore&&slot===results.length){
      try{sessionStorage.setItem(prefix+'complete',String(slot));}
      catch{canStore=false;}
    }
  }
  compareField();
  compareSeries();
  $('continuation').hidden=!canResume();
  if(!$('continuation').hidden){
    const field=results[0].fieldRun,i=results.length;
    const profile=fieldProfiles[Math.floor(i/fieldCases.length)];
    const trial=field?labels[modes.indexOf(profile)]+' · '+names[cases.indexOf(fieldCases[i%fieldCases.length])]:names[i];
    $('continue').textContent=field?'Continuar comparación de perfiles':'Continuar referencia Xiaomi';
    $('remaining').textContent='Siguiente ensayo · '+trial+' ('+(i+1)+' de '+(field?9:8)+
      '). Los resúmenes recuperados no incluyen cuadros.'+(field?' Conserva el tamaño original de pantalla.':'');
  }
  showBackup();
  active=false;
  releaseScreen();
  $('field').disabled=$('xiaomi').disabled=false;
  clearInterval(interval);
  try{frame?.contentWindow?.releaseBenchmark?.();}
  catch(error){console.warn('No se pudo liberar el contexto de la prueba',error);}
  frame?.remove();
  frame=null;
  $('message').textContent=message;
  $('running').hidden=true;
  $('go').disabled=false;
  $('json').disabled=$('csv').disabled=!results.length;
}
function save(format){
  const exported=results.map((report,i)=>({...report,seriesId,seriesStatus,seriesTarget,
    seriesIndex:i+1,seriesCount:results.length,summaryOnly:!report.rows,resumed:!!report.resumed}));
  const values=exported.map(({summary,initial,adapter,rows,...rest})=>({
    ...rest,steadyView:initial.steadyView,softFlash:initial.softFlash,softImpact:initial.softImpact,pulseTouch:initial.pulseTouch,
    filterLevel:initial.filterLevel,effectiveFilter:initial.effectiveFilter,antialias:initial.antialias,
    shadows:initial.shadows,shadowSize:initial.shadowSize,exposure:initial.exposure,far:initial.far,
    particleLimit:initial.particleLimit,debrisLimit:initial.debrisLimit,effects:initial.effects,profile:initial.profile,effective:initial.effective,scale:initial.scale,map:initial.scenario,dusk:!!initial.dusk,...summary,...adapter
  }));
  const quote=v=>'"'+String(v??'').replaceAll('"','""')+'"';
  const columns=[...new Set(values.flatMap(v=>Object.keys(v)))];
  const csv=[columns.join(','),...values.map(v=>columns.map(k=>quote(v[k])).join(','))].join('\r\n');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([format==='csv'?csv:JSON.stringify(exported)],{type:format==='csv'?'text/csv':'application/json'}));
  a.download='zona-cero-v3-'+Date.now()+'.'+format;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
$('json').onclick=()=>save('json');
$('csv').onclick=()=>save('csv');
$('stop').onclick=()=>finish('Serie detenida. Puedes guardar las pruebas completadas.');
document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)$('stop').click();});
function modeChanged(){
  const continuous=$('mode').value==='endurance';
  $('repeat').disabled=continuous||+$('duration').value>0;
  for(const id of ['cases','seriesHelp','extra'])$(id).hidden=continuous;
  $('enduranceHelp').hidden=!continuous;
}
$('duration').onchange=$('mode').onchange=modeChanged;
modeChanged();
let referenceMode=false,fieldMode=false;
function preset(field){
  if(active)return;
  for(const el of $('profiles').querySelectorAll('input'))el.checked=field?fieldProfiles.includes(el.value):el.value==='low';
  for(const el of $('cases').querySelectorAll('input'))el.checked=!field||fieldCases.includes(el.value);
  customLoad.hidden=true;
  $('repair').checked=false;
  $('mode').value='series';
  $('map').value='port';
  $('light').value='day';
  $('duration').value='0';
  $('repeat').value='1';
  modeChanged();
  fieldMode=field;
  referenceMode=!field;
  $('fieldNote').hidden=!field;
  $('reference').hidden=field;
}
$('field').onclick=()=>preset(true);
$('xiaomi').onclick=()=>preset(false);
$('form').addEventListener('change',()=>{
  if(active)return;
  referenceMode=fieldMode=false;
  $('fieldNote').hidden=true;
  $('reference').hidden=true;
});
function fitReference(){
  if(!frame||!referenceMode)return;
  const scale=Math.min(innerWidth/774,innerHeight/296,1);
  Object.assign(frame.style,{width:'774px',height:'296px',left:'50%',top:'50%',transform:'translate(-50%,-50%) scale('+scale+')'});
}
window.addEventListener('resize',fitReference);
function append(report,elapsedMs,recovered=false){
  const {initial,summary,valid}=report;
  const tr=document.querySelector('tbody').insertRow();
  const {fps,p95,p99,cycle,pattern,width,height,peakPostResetMs}=summary;
  const profile=labels[modes.indexOf(initial.effective)]??initial.effective;
  const software=report.adapter.acceleration==='software';
  const result=valid?'OK':summary.stableSettings===false?'Ajustes cambiados':
    summary.stableResolution===false?'Resolución variable':'Revisar';
  const label=cycle?cycle+' · '+(pattern==='breach'?'Brecha':'Derrumbe'):names[cases.indexOf(report.case)]??'Reparación';
  const cells=[initial.profile==='auto'?'Auto · '+profile:profile,label,width+' × '+height,
    fps.toFixed(1),p95.toFixed(1),p99.toFixed(1),peakPostResetMs?.toFixed(1)??'—',result];
  const ref=recovered?summary:referenceMode?xiaomiReference(report):null;
  Object.assign(report.summary,{v2Fps:ref?.v2Fps??null,v2P95:ref?.v2P95??null,v2P99:ref?.v2P99??null});
  const delta=drift(results,report);
  Object.assign(summary,{
    matchedCycles:delta?.samples??null,deltaFps:delta?.fps??null,
    deltaP95Ms:delta?.p95??null,deltaP99Ms:delta?.p99??null,deltaHeapBytes:delta?.heap??null,
    deltaPostResetMs:delta?.reset??null
  });
  if(delta){
    const signed=v=>v==null?'—':(v>0?'+':'')+v.toFixed(1);
    const name=pattern==='breach'?'Brechas':'Derrumbes';
    $(pattern).textContent=name+' · '+width+' × '+height+' · '+delta.samples+' ciclos · '+
      signed(delta.fps)+' FPS · '+signed(delta.p95)+' ms P95 · '+signed(delta.p99)+' ms P99 · '+signed(delta.reset)+' ms tras reinicio';
    $('trends').hidden=false;
  }
  if(!recovered)report.referenceRun=referenceMode;
  results.push(structuredClone({...report,elapsedMs}));
  if(!recovered)checkpoint(results.at(-1));
  for(const key of ['v2Fps','v2P95','v2P99'])cells.push(ref?.[key]?.toFixed(key==='v2Fps'?2:1)??'—');
  cells.push(summary.gpuMeanMs?.toFixed(2)??'—',summary.gpuP95Ms?.toFixed(2)??'—',summary.contactLandings);
  cells.push(summary.gpuSamples!=null&&summary.frames>0?summary.gpuSamples+' / '+summary.frames:'—');
  for(const value of cells)tr.insertCell().textContent=value;
  tr.cells[7].className=valid?'valid':'invalid';
  const device=$('device');
  device.textContent=report.build+' · '+(report.initial.dusk?'Atardecer':'Día')+' · '+(software?'Renderizado por software · ':'')+
    (report.adapter.renderer??'Adaptador sin identificar')+' · '+report.adapter.api;
  device.hidden=false;
}
$('form').onsubmit=e=>{
  e.preventDefault();
  run(false);
};
$('continue').onclick=()=>{
  if(active||!canResume())return;
  preset(!!results[0].fieldRun);
  run(true);
};
function run(resuming){
  if(active)return;
  const continuous=$('mode').value==='endurance';
  if(continuous&&selected('profiles').length!==1)return finish('Elige un solo perfil para la partida continua.');
  const queue=continuous?['endurance']:selected('cases');
  if(!continuous&&$('repair').checked)queue.push('repair');
  const plan=selected('profiles').flatMap(profile=>queue.map(bench=>({profile,bench})));
  if(!plan.length)return finish('Elige al menos un perfil y un ensayo.');
  const minutes=+$('duration').value;
  const scenario=$('map').value,light=$('light').value;
  const custom=readCustom();
  const start=performance.now(),end=start+minutes*60000;
  const elapsedBefore=results.at(-1)?.elapsedMs??0;
  const total=continuous?3:plan.length*Number($('repeat').value);
  seriesTarget=minutes?null:total;
  if(!resuming){
    results=[];
    seriesId=newSeriesId();
  }
  $('continuation').hidden=true;
  $('trends').hidden=true;
  $('breach').textContent=$('collapse').textContent='';
  $('comparison').hidden=true;
  slot=results.length;
  $('json').disabled=$('csv').disabled=true;
  $('backup').hidden=true;
  active=true;
  keepScreenOn();
  $('fieldResult').hidden=true;
  $('field').disabled=$('xiaomi').disabled=true;
  $('go').disabled=true;
  $('running').hidden=false;
  $('device').hidden=true;
  if(!resuming)document.querySelector('tbody').replaceChildren();
  function next(){
    const i=results.length,{profile,bench}=plan[i%plan.length];
    const params=new URLSearchParams({matrix:'1',map:scenario,light,profile,bench,seed:25,ticks:600,warmup:60});
    if(profile==='custom')for(const [key,v] of Object.entries(custom))params.set(key,v);
    frame=document.createElement('iframe');
    fitReference();
    frame.title='Zona Cero · '+bench;
    if(window.portableGame){
      frame.srcdoc=window.portableGame.replace('<head>','<head><script>window.testQuery='+JSON.stringify(params.toString())+';</script>');
    }else frame.src='./?'+params;
    $('host').append(frame);
    $('progress').textContent=(i+1)+(minutes?'':'/'+total)+' · '+profile+' / '+bench;
    const opened=performance.now();
    let started=false,watchdog=opened;
    interval=setInterval(()=>{
      if(!active)return;
      const win=frame.contentWindow;
      if(win.document.body?.dataset.state==='error'&&win.rangeReport?.().lostContext)
        return finish('Se perdió el contexto gráfico en '+profile+' / '+bench+'. Se conservaron los ensayos anteriores.');
      if(performance.now()-watchdog>240000||win.document.body?.dataset.state==='error')
        return finish('Fallo de carga o tiempo agotado en '+profile+' / '+bench);
      if(!started&&win.document.body?.dataset.state==='menu'){
        win.document.getElementById('start').click();
        started=true;
      }
      if(continuous&&started){
        for(const report of win.takeCycles?.()??[]){
          watchdog=performance.now();
          if(!nextCycle(results.at(-1),report)){
            return finish('Partida interrumpida en el ciclo '+(results.length+1)+
              '. La secuencia, los reinicios o la resolución cambiaron. Se conservan los ciclos válidos.');
          }
          const elapsed=report.summary.totalElapsedMs;
          append(report,elapsed);
          $('progress').textContent=results.length+' ciclos · '+Math.floor(elapsed/1000)+' s · '+profile;
          if(minutes?elapsed>=minutes*60000:results.length>=total)
            return finish('Partida completa · '+results.length+' ciclos. Descarga los resultados antes de salir.',true);
        }
        return;
      }
      if(!started||!win.benchmarkDone?.())return;
      const report=win.rangeReport();
      if(fieldMode)Object.assign(report,{fieldRun:true,viewportWidth:win.innerWidth,viewportHeight:win.innerHeight});
      if(fieldMode||referenceMode){
        report.resumed=resuming;
        report.referenceRun=referenceMode;
        const compatible=fieldMode?fieldCheckpoint:validCheckpoint;
        const trials=[...results,report];
        if(resuming?!compatible(trials,identity):!presetPrefix(trials,fieldMode))
          return finish('El ensayo no coincide con los anteriores o no se completó. Se conserva la serie previa. Comprueba la orientación, el tamaño de pantalla, la versión y el adaptador.');
      }
      if(minutes)delete report.rows;
      // Copy into the parent realm so old frames and WebGL contexts can be collected.
      append(report,performance.now()-start+(resuming?elapsedBefore:0));
      clearInterval(interval);
      win.releaseBenchmark?.();
      frame.remove();
      frame=null;
      if(minutes?performance.now()>=end:results.length>=total)
        finish('Serie terminada · '+results.length+' ensayos. Descarga los resultados antes de salir.',true);
      else next();
    },250);
  }
  next();
}
