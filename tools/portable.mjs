// Optional single HTML preview for opening the candidate without a web server.
// Engine URLs stay pinned and external just like in the production build.
import {readFileSync,writeFileSync,mkdirSync,readdirSync} from 'node:fs';
import {posix} from 'node:path';
const read=path=>readFileSync('dist/'+path,'utf8');
const modules={};
const entry=read('index.html');
const playcanvas=JSON.parse(entry.match(/<script type="importmap">(.+?)<\/script>/)[1]).imports.playcanvas;
modules.playcanvas=playcanvas;
for(const path of readdirSync('dist/src',{recursive:true})){
  if(!path.endsWith('.js'))continue;
  const id='src/'+path.replaceAll('\\','/');
  const code=read(id)
    .replace(/\bfrom\s*(['"])(\.[^'"]+)\1/g,(_,quote,dep)=>"from '"+posix.join(posix.dirname(id),dep)+"'")
    .replaceAll('new URLSearchParams(location.search)','new URLSearchParams(window.testQuery??location.search)');
  modules[id]='data:text/javascript;base64,'+Buffer.from(code).toString('base64');
}
const map='<script type="importmap">'+JSON.stringify({imports:modules})+'</script>';
const game=entry.replace(/<script type="importmap">.+?<\/script>/,map)
  .replace('<link rel="stylesheet" href="./styles/sandbox.css">','<style>'+read('styles/sandbox.css')+'</style>')
  .replace("import('./src/sandbox/main.js')","import('src/sandbox/main.js')")
  .replace('href="./bench.html"','href="#series"');
const bench=read('bench.html').replace('href="./"','href="#play"').replace('href="./?diagnostic"','href="#diagnostic"')
  .replace('<script type="module" src="./src/sandbox/matrix.js"></script>',map+'<script type="module">import "src/sandbox/matrix.js";</script>');
const encode=content=>Buffer.from(content).toString('base64');
const shell=`<!doctype html><html lang="es"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Zona Cero V3</title>
<style>body{background:#06191e;color:white;font:16px system-ui}</style>
<p>Abre este archivo en un navegador con conexión a Internet.</p>
<script>
window.onload=()=>{
const decode=s=>new TextDecoder().decode(Uint8Array.from(atob(s),c=>c.charCodeAt(0)));
window.portableGame=decode('${encode(game)}');
const series=location.hash==='#series';
window.testQuery=location.hash==='#diagnostic'?'?diagnostic':location.search;
document.open();
window.addEventListener('hashchange',()=>location.reload());
document.write(series?decode('${encode(bench)}'):window.portableGame);
document.close();
};
</script></html>`;
mkdirSync('preview',{recursive:true});
writeFileSync('preview/Zona-Cero-V3.html',shell);
