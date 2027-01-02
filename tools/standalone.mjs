// Keep the two audited releases outside the application dependency graph.
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {cpSync,readdirSync,mkdtempSync,readFileSync,rmSync,mkdirSync,writeFileSync} from 'node:fs';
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

// A second, ordinary ES module site for testing under a subpath. Unlike the
// single-file preview, an HTTP browser can cache both versioned engines.
const root='dist-local';
mkdirSync(root,{recursive:true});
const names=[pc[0]+'.min.mjs',rapier[0].split('/').at(-1)+'.mjs'];
const physics='src/infrastructure/physics/PhysicsWorld.js';
const edit=(file,find,replace)=>{
  const text=readFileSync(root+'/'+file,'utf8');
  if(!text.includes(find))throw Error('Missing import in '+file);
  writeFileSync(root+'/'+file,text.replace(find,replace)
    .replace('Revisa la conexión a jsDelivr.','Comprueba los módulos locales.')
    .replace('el acceso a los módulos de jsDelivr','el acceso a los módulos locales'));
};
// One content-addressed tree keeps relative imports intact, including the
// diagnostic page. Hash the actual served bytes, including the local import.
const files=new Map();
const digest=createHash('sha256');
for(const folder of ['src','styles']){
  for(const name of readdirSync('dist/'+folder,{recursive:true}).sort()){
    if(!/\.(?:css|js)$/.test(name))continue;
    const path=folder+'/'+name.replaceAll('\\','/');
    let data=readFileSync('dist/'+path,'utf8');
    if(path===physics){
      const remote='https://cdn.jsdelivr.net/npm/'+rapier[0]+'/+esm';
      if(!data.includes(remote))throw Error('Unexpected Rapier import');
      data=data.replace(remote,'../../../../../vendor/'+names[1])
        .replaceAll('Revisa la conexión a jsDelivr.','Comprueba los módulos locales.');
    }
    files.set(path,data);
    digest.update(path+'\0'+data+'\0');
  }
}
const bundle='assets/'+digest.digest('hex').slice(0,24)+'/';
console.log('APP_ASSETS',bundle,files.size);
for(const [path,data] of files){
  const dest=root+'/'+bundle+path;
  mkdirSync(dest.slice(0,dest.lastIndexOf('/')),{recursive:true});
  writeFileSync(dest,data);
}
for(const path of ['index.html','sandbox.html','bench.html'])
  cpSync('dist/'+path,root+'/'+path);
for(const [page,source] of [['index.html','styles/sandbox.css'],['index.html','src/sandbox/main.js'],['bench.html','src/sandbox/matrix.js']])
  edit(page,'./'+source,'./'+bundle+source);
mkdirSync(root+'/vendor',{recursive:true});
for(const [i,file] of names.entries())writeFileSync(root+'/vendor/'+file,Buffer.from(runtime[i],'base64'));
writeFileSync(root+'/vendor/LICENSES.txt',notices);
edit('index.html','https://cdn.jsdelivr.net/npm/'+pc[0]+'/build/playcanvas.mjs','./vendor/'+names[0]);
// Start both engine requests from HTML rather than waiting for the
// PlayCanvas graph to finish before the dynamic Rapier import.
// The benchmark menu and redirect still load neither engine.
const preload=names.map(name=>'<link rel="modulepreload" href="./vendor/'+name+'">').join('\n  ');
edit('index.html','</head>','  '+preload+'\n</head>');
// One policy for prebuilt static previews. Never give HTML an immutable TTL.
const policy=[
  ['/',{
    'Cross-Origin-Opener-Policy':'same-origin',
    'Cross-Origin-Embedder-Policy':'require-corp',
    'Cross-Origin-Resource-Policy':'same-origin',
    'X-Content-Type-Options':'nosniff'
  }],
  ...['/assets/',...names.map(name=>'/vendor/'+name)].map(path=>[path,{'Cache-Control':'public, max-age=31536000, immutable'}]),
  ...['/','/index.html','/sandbox.html','/bench.html'].map(path=>[path,{'Cache-Control':'no-cache'}])
];
const routes=policy.map(([path,fields],i)=>({
  prefix:i===0||path==='/assets/',path,fields
}));
writeFileSync(root+'/_headers',routes.map(({path,prefix,fields})=>
  [path+(prefix?'*':''),...Object.entries(fields).map(([k,v])=>'  '+k+': '+v)].join('\n')
).join('\n')+'\n');
writeFileSync(root+'/vercel.json',JSON.stringify({
  headers:routes.map(({path,prefix,fields})=>({
    source:path+(prefix?':path*':''),
    headers:Object.entries(fields).map(([key,value])=>({key,value}))
  }))
},null,2)+'\n');
// Inventory only inputs from this build. A stale directory must never pass the preview check.
const paths=['index.html','sandbox.html','bench.html','_headers','vercel.json','vendor/LICENSES.txt',
  ...names.map(file=>'vendor/'+file),...Array.from(files.keys(),file=>bundle+file)];
const manifest=paths.sort().map(path=>{
  const data=readFileSync(root+'/'+path);
  return {path,bytes:data.length,sha256:createHash('sha256').update(data).digest('hex')};
});
mkdirSync('hosting-results',{recursive:true});
writeFileSync('hosting-results/manifest.json',JSON.stringify(manifest,null,2)+'\n');
