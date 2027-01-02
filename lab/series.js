const $=id=>document.getElementById(id);
const engines=['playcanvas','three','babylon'];
const names=['PlayCanvas','Three.js','Babylon.js'];
const rows=[];
let generation=0,frame,timer,running=false,requestedRounds=0;
const tbody=document.querySelector('tbody');
function median(samples,key){
  const a=samples.map(s=>s[key]).sort((a,b)=>a-b);
  const i=Math.floor(a.length/2);
  return a.length%2?a[i]:(a[i]+a[i-1])/2;
}
function render(){
  tbody.replaceChildren();
  for(const [i,id] of engines.entries()){
    const data=rows.filter(r=>r.engine===id);
    const row=tbody.insertRow();
    const values=['fps','p95','meanCpuMs','meanPhysicsMs'].map(k=>data.length?median(data,k).toFixed(2):'—');
    for(const value of [names[i],data.length,...values])row.insertCell().textContent=value;
  }
}
function release(){
  clearInterval(timer);
  frame?.remove();
  frame=null;
}
function finish(message){
  generation++;
  running=false;
  release();
  $('rounds').disabled=$('start').disabled=false;
  $('stop').disabled=true;
  $('download').disabled=!rows.length;
  $('status').textContent=message;
}
$('stop').onclick=()=>finish('Serie detenida. Se conservan los ensayos completos.');
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&running)finish('Pestaña oculta. Se descartó el ensayo interrumpido.');
});
$('start').onclick=()=>{
  if(running)return;
  const token=++generation;
  requestedRounds=Number($('rounds').value);
  const total=requestedRounds*3;
  running=true;
  rows.length=0;
  render();
  $('device').textContent='';
  $('rounds').disabled=$('start').disabled=$('download').disabled=true;
  $('stop').disabled=false;
  function run(){
    if(token!==generation)return;
    const round=Math.floor(rows.length/3);
    const index=(rows.length+round)%3;
    const engine=engines[index];
    const n=rows.length+1;
    $('status').textContent=n+' / '+total+' · '+names[index];
    frame=document.createElement('iframe');
    frame.title=names[index];
    frame.scrolling='no';
    // One document and WebGL context per pass. The standalone lab contains
    // only the scene code. Libraries still come from their pinned CDN URLs.
    if(window.sceneHTML)frame.srcdoc=window.sceneHTML.replace('<head>','<head><script>window.seriesEngine="'+engine+'";<\/script>');
    else frame.src='./index.html?engine='+engine+'&series=1';
    $('view').replaceChildren(frame);
    const start=performance.now();
    timer=setInterval(()=>{
      if(token!==generation||!frame)return;
      const win=frame.contentWindow;
      if(win.labError||performance.now()-start>120000){
        finish(names[index]+' · '+(win.labError||'Tiempo de espera agotado'));
        return;
      }
      if(!win.labResult)return;
      const r=structuredClone(win.labResult);
      if(r.engine!==engine||r.width!==640||r.height!==360||r.intervals.length!==72||
        r.displaced<=8||!Number.isFinite(r.fps)||r.fps<=0||
        rows.length&&(r.adapter!==rows[0].adapter||r.solver!==rows[0].solver)){
        finish('Condiciones diferentes o medición incompleta en '+names[index]);
        return;
      }
      rows.push({...r,round:round+1,order:n});
      $('device').textContent=r.adapter+(r.software?' · Renderizado por software':' · Aceleración sin certificar');
      release();
      render();
      if(n===total)finish('Serie completa · '+total+' ensayos. Guarda el JSON antes de salir.');
      else setTimeout(run,220);
    },120);
  }
  run();
};
$('download').onclick=()=>{
  const data={kind:'renderer-lab',build:window.revision??'source',browser:navigator.userAgent,
    dpr:devicePixelRatio,requestedRounds,rows};
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
  a.download='zona-cero-motores-'+Date.now()+'.json';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),3000);
};
render();
