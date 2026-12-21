import {cpSync,mkdirSync,readdirSync,readFileSync,existsSync} from 'node:fs';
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
  mkdirSync('dist',{recursive:true});
  for(const file of ['index.html','sandbox.html','credits.html','styles','src','assets']){
    cpSync(file,join('dist',file),{recursive:true,filter:path=>!path.endsWith('.blend')&&!path.includes('/original/')});
  }
}
