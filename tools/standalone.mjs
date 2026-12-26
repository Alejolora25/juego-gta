// Audit the two exact engine releases, independently of npm's tooling graph.
import {execFileSync} from 'node:child_process';
const engines=['playcanvas@2.23.0','@dimforge/rapier3d-compat@0.19.3'];
for(const spec of engines){
  const info=JSON.parse(execFileSync('npm',['view',spec,'license','dist.integrity','module','repository.url','--json']));
  const [pack]=JSON.parse(execFileSync('npm',['pack',spec,'--ignore-scripts','--json'],{maxBuffer:8e6}));
  if(info['dist.integrity']!==pack.integrity)throw Error('npm integrity mismatch');
  console.log('ENGINE',spec,JSON.stringify(info),pack.filename);
  for(const {path,size} of pack.files){
    if(/^(license|notice|copying)|^build\/playcanvas(.min)?\.mjs$|^rapier.*mjs$/i.test(path)){
      console.log('FILE',path,size);
      const data=execFileSync('tar',['-xOf',pack.filename,'package/'+path],{maxBuffer:16e6}).toString();
      console.log('HEADER',data.slice(0,140).replaceAll('\n',' '));
      if(path.endsWith('.mjs'))console.log('DEPS',Array.from(data.matchAll(/(?:from\s*|import\s*\()(['"])([^'"]{1,80})\1/g),m=>m[2]).slice(0,12));
    }
  }
}
