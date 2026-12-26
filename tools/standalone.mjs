// Keep the two audited releases outside the application dependency graph.
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdtempSync,readFileSync,rmSync,mkdirSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const engines=[
  ['playcanvas@2.23.0','build/playcanvas.min.mjs','sha512-DNV4AUMqSDkm74P0CdGEi0NJkmDzKzKEtHNW753LPVF0Xd+2YQeNxAprEcPqEpXTo6/o8LXXqpgspYXWYlhDTg=='],
  ['@dimforge/rapier3d-compat@0.19.3','rapier.mjs','sha512-mMVdSj1PRTT108s9Swbu2GQOmHbn8kbJANRV5xfczL3s0T4vkgZAuoMRgvBzQcHanpKusbC0ZJj6z3mC3aj3vg==']
];
const cwd=mkdtempSync(join(tmpdir(),'zona-cero-'));
const [pc,rapier]=engines;
const runtime=[];
let notices='';
try{
  for(const [spec,file,integrity] of engines){
    const [pack]=JSON.parse(execFileSync('npm',['pack',spec,'--ignore-scripts','--json'],{cwd,maxBuffer:8e6}));
    const digest=createHash('sha512').update(readFileSync(join(cwd,pack.filename))).digest('base64');
    if('sha512-'+digest!==integrity)throw Error(spec+' integrity mismatch');
    const extract=name=>execFileSync('tar',['-xOf',pack.filename,'package/'+name],{cwd,maxBuffer:8e6});
    runtime.push(extract(file).toString('base64'));
    notices+=spec+'\n'+(spec===pc[0]?extract('LICENSE'):readFileSync('licenses/rapier-js-0.19.3.txt'))+'\n';
    for(const f of pack.files)if(/^notice(\.txt)?$/i.test(f.path))notices+=extract(f.path)+'\n';
  }
}finally{rmSync(cwd,{recursive:true,force:true});}
const shell=readFileSync('preview/Zona-Cero-V3.html','utf8');
const output=shell.replace('con conexión a Internet','compatible con WebGL 2')
  .replace('window.onload=()=>{',`window.onload=()=>{
const makeModule=data=>{
  const text=atob(data),bytes=new Uint8Array(text.length);
  for(let i=0;i<text.length;i++)bytes[i]=text.charCodeAt(i);
  return URL.createObjectURL(new Blob([bytes],{type:'text/javascript'}));
};
const pcURL=makeModule('${runtime[0]}');
const rapierURL=makeModule('${runtime[1]}');`)
  .replace("const series=location.hash",`window.portableGame=window.portableGame
  .replace('https://cdn.jsdelivr.net/npm/${pc[0]}/build/playcanvas.mjs',pcURL)
  .replace('"imports":{','"imports":{"https://cdn.jsdelivr.net/npm/${rapier[0]}/+esm":"'+rapierURL+'",');
const series=location.hash`);
if(!output.includes('const pcURL='))throw Error('Preview shell changed');
mkdirSync('offline',{recursive:true});
const html=output+'\n<script type="text/plain" id="third-party-notices">'+notices+'</script>\n';
writeFileSync('offline/Zona-Cero-V3.html',html);
writeFileSync('offline/LICENSES.txt',notices);
console.log('OFFLINE_HTML',Buffer.byteLength(html),createHash('sha256').update(html).digest('hex'));
