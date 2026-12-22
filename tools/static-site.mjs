import {rmSync,cpSync,mkdirSync,readdirSync,readFileSync,existsSync} from 'node:fs';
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
  for(const file of ['index.html','sandbox.html','urban-legacy.html','credits.html','styles','src','assets']){
    cpSync(file,join('dist',file),{recursive:true,filter:path=>!path.endsWith('.blend')&&!path.split(/[\\/]/).includes('original')});
  }
}
