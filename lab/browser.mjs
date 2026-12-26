import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {firefox,webkit} from '@playwright/test';

const engine=process.argv[2];
const dir='browser-results/';
await mkdir(dir,{recursive:true});
const browser=await ({firefox,webkit})[engine].launch({headless:false});
const page=await browser.newPage({viewport:{width:680,height:380}});
const errors=[];
page.on('pageerror',error=>errors.push(error.message));
page.on('requestfailed',request=>console.log('REQUEST',request.url(),request.failure()));
page.on('console',message=>{
  if(message.type()==='error')console.log('CONSOLE',message.text().slice(0,350));
});
const capture=name=>page.screenshot({path:dir+name+'.jpg',quality:84});
try{
  await page.goto('http://127.0.0.1:4173/juego-gta/?qa&profile=low&seed=25&matrix=1');
  await page.waitForFunction(()=>['menu','error'].includes(document.body.dataset.state),null,{timeout:60000});
  const state=await page.evaluate(()=>({
    status:document.body.dataset.state,message:document.querySelector('#message').textContent,
    agent:navigator.userAgent,wasm:!!window.WebAssembly,api:!!document.querySelector('#game').getContext('webgl2')
  }));
  console.log('BOOT',JSON.stringify(state));
  assert.equal(state.status,'menu');
  assert.ok(state.wasm&&state.api);
  await capture('menu');
  await page.selectOption('#playMode','circuit');
  await page.click('#start');
  await page.waitForFunction(()=>window.inspectRange().position[1]<2);
  await page.keyboard.down('w');
  await page.waitForFunction(()=>window.inspectRange().position[2]<15.6);
  await page.keyboard.up('w');
  await page.click('#game',{position:{x:340,y:190}});
  await page.waitForFunction(()=>window.inspectRange().destroyed>0);
  await capture('impact');
  const report=await page.evaluate(()=>{
    const {adapter,summary}=window.rangeReport();
    const {shots,destroyed,scenario,settings}=window.inspectRange();
    return {adapter,summary,shots,destroyed,map:scenario??settings.scenario};
  });
  console.log('PLAY',JSON.stringify(report));
  assert.equal(report.shots,1);
  assert.equal(report.map,'port');
  await page.keyboard.press('r');
  await page.waitForFunction(()=>window.inspectRange().destroyed===0);
  await page.keyboard.press('p');
  await page.waitForSelector('#reset');
  await capture('pause');
  assert.deepEqual(errors,[]);
  await writeFile(dir+'result.json',JSON.stringify({engine,state,report},null,2));
} catch(error){
  console.error('BROWSER_FAILURE',errors,error.message);
  await capture('failure').catch(()=>{});
  throw error;
} finally{
  await browser.close();
}
