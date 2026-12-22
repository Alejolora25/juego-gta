import {cases} from './diagnostics.js';
const $=id=>document.getElementById(id);
const names=['Reposo','Exploración','Disparo','Serie de disparos','Brecha','Derrumbe','Escombros','Reinicios'];
const labels=['Automático','Bajo','Medio','Alto','Ultra','Personalizado'];
const modes=['auto','low','medium','high','ultra','custom'];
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
let results=[],active=false,frame,interval;
function finish(message){
  active=false;
  clearInterval(interval);
  frame?.contentWindow?.releaseBenchmark?.();
  frame?.remove();
  frame=null;
  $('message').textContent=message;
  $('running').hidden=true;
  $('go').disabled=false;
  $('json').disabled=$('csv').disabled=!results.length;
}
function save(format){
  const values=results.map(({summary,initial,adapter,rows,...rest})=>({
    ...rest,profile:initial.profile,effective:initial.effective,scale:initial.scale,map:initial.scenario,...summary,...adapter
  }));
  const quote=v=>'"'+String(v??'').replaceAll('"','""')+'"';
  const columns=Object.keys(values[0]);
  const csv=[columns.join(','),...values.map(v=>columns.map(k=>quote(v[k])).join(','))].join('\r\n');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([format==='csv'?csv:JSON.stringify(results)],{type:format==='csv'?'text/csv':'application/json'}));
  a.download='zona-cero-v3-'+Date.now()+'.'+format;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
$('json').onclick=()=>save('json');
$('csv').onclick=()=>save('csv');
$('stop').onclick=()=>finish('Serie detenida. Puedes guardar las pruebas completadas.');
document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)$('stop').click();});
$('duration').onchange=()=>{$('repeat').disabled=+$('duration').value>0;};
$('form').onsubmit=e=>{
  e.preventDefault();
  const queue=selected('cases');
  if($('repair').checked)queue.push('repair');
  const plan=selected('profiles').flatMap(profile=>queue.map(bench=>({profile,bench})));
  if(!plan.length)return finish('Elige al menos un perfil y un ensayo.');
  const minutes=+$('duration').value;
  const scenario=$('map').value;
  const start=performance.now(),end=start+minutes*60000;
  const total=plan.length*Number($('repeat').value);
  results=[];
  active=true;
  $('go').disabled=true;
  $('running').hidden=false;
  document.querySelector('tbody').replaceChildren();
  function next(){
    const i=results.length,{profile,bench}=plan[i%plan.length];
    const params=new URLSearchParams({matrix:'1',map:scenario,profile,bench,seed:25,ticks:600,warmup:60});
    frame=document.createElement('iframe');
    frame.title='Zona Cero · '+bench;
    if(window.portableGame){
      frame.srcdoc=window.portableGame.replace('<head>','<head><script>window.testQuery='+JSON.stringify(params.toString())+';</script>');
    }else frame.src='./?'+params;
    $('host').append(frame);
    $('progress').textContent=(i+1)+(minutes?'':'/'+total)+' · '+profile+' / '+bench;
    const opened=performance.now();
    let started=false;
    interval=setInterval(()=>{
      if(!active)return;
      const win=frame.contentWindow;
      if(performance.now()-opened>240000||win.document.body?.dataset.state==='error')
        return finish('Fallo de carga o tiempo agotado en '+profile+' / '+bench);
      if(!started&&win.document.body?.dataset.state==='menu'){
        win.document.getElementById('start').click();
        started=true;
      }
      if(!started||!win.benchmarkDone?.())return;
      const report=win.rangeReport();
      if(minutes)delete report.rows;
      // Copy into the parent realm so old frames and WebGL contexts can be collected.
      results.push(structuredClone({...report,elapsedMs:performance.now()-start}));
      const tr=document.querySelector('tbody').insertRow();
      const {fps,p95,p99}=report.summary;
      for(const value of [profile,bench,fps.toFixed(1),p95.toFixed(1),p99.toFixed(1),report.valid?'OK':'Revisar'])
        tr.insertCell().textContent=value;
      clearInterval(interval);
      win.releaseBenchmark?.();
      frame.remove();
      frame=null;
      if(minutes?performance.now()>=end:results.length>=total)
        finish('Serie terminada · '+results.length+' ensayos. Descarga los resultados antes de salir.');
      else next();
    },250);
  }
  next();
};