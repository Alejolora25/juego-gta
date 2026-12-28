// Isolated lab artifact. Only our HTML and scripts are embedded.
import {mkdir,readFile,writeFile} from 'node:fs/promises';
const read=name=>readFile(new URL(name,import.meta.url),'utf8');
const revision=process.env.GITHUB_SHA??'source';
const source=await read('scene.js'),series=await read('series.js');
const scene=(await read('index.html')).replace(/<nav>.*<\/nav>/,'')
  .replace('<pre id="report">','<pre hidden id="report">')
  .replace('<script type="module" src="./scene.js"></script>',()=>'<script type="module">'+source+'</script>');
const preview=(await read('series.html')).replace('<script type="module" src="./series.js"></script>',()=>
  '<script type="module">window.revision='+JSON.stringify(revision)+';window.sceneHTML='+
  JSON.stringify(scene).replaceAll('<','\\u003c')+';\n'+series+'</script>');
await mkdir('lab-results',{recursive:true});
await writeFile('lab-results/Motores.html',preview);
