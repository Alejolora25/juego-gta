import {writeFileSync,rmSync,cpSync,mkdirSync,readdirSync,readFileSync,existsSync} from 'node:fs';
import {join,dirname,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';

const lint=process.argv.includes('--lint');
if(lint){
  for(const dir of ['src','tests','tools']){
    for(const name of readdirSync(dir,{recursive:true})){
      if(!/\.m?js$/.test(name)) continue;
      const file=join(dir,name);
      execFileSync(process.execPath,['--check',file]);
      for(const [,spec] of readFileSync(file,'utf8').matchAll(/\bfrom\s*['"](\.[^'"]+)['"]/g)){
        const dep=resolve(dirname(file),spec.split('?')[0]);
        if(!existsSync(dep)) throw new Error(file+' cannot resolve '+spec);
      }
    }
  }
}else{
  // Only clean the generated directory with our marker, never an unknown local folder.
  if(existsSync('dist')&&readdirSync('dist').length&&!existsSync('dist/.generated-site')){
    throw new Error('Move the previous dist directory before building into it.');
  }
  rmSync('dist',{force:true,recursive:true});
  mkdirSync('dist',{recursive:true});
  mkdirSync('dist/.generated-site');
  for(const file of ['index.html','sandbox.html','bench.html','styles','src']){
    cpSync(file,join('dist',file),{recursive:true});
  }
  // Capture the source SHA, not the synthetic merge SHA of pull_request jobs.
  const pkg=JSON.parse(readFileSync('package.json','utf8'));
  const event=process.env.GITHUB_EVENT_PATH?JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH,'utf8')):{};
  let revision=event.pull_request?.head?.sha||process.env.GITHUB_SHA;
  if(!revision&&existsSync('.git')){
    try{revision=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();}catch{}
  }
  const build=pkg.version+'+'+(/^[0-9a-f]{40}$/.test(revision)?revision.slice(0,12):'local');
  const page=readFileSync('dist/index.html','utf8').replace('<head>','<head>\n  <meta name="zc-build" content="'+build+'">');
  writeFileSync('dist/index.html',page);
  const bench=readFileSync('dist/bench.html','utf8');
  writeFileSync('dist/bench.html',bench.replace('<head>','<head><meta name="zc-build" content="'+build+'">'));
}
