import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium,firefox,webkit} from '@playwright/test';

const engine=process.argv[2];
const dir='browser-results/';
await mkdir(dir,{recursive:true});
const edge=engine==='msedge';
const browser=edge
  ?await chromium.launch({channel:'msedge',headless:false,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
  :await ({firefox,webkit})[engine].launch({headless:false});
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
  if(edge)assert.match(state.agent,/Edg\//);
  await capture('menu');
  await page.click('#settingsButton');
  await page.check('#steadyView');
  await page.check('#softFlash');
  await page.check('#softImpact');
  await page.click('#closeSettings');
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
    return {adapter,summary,shots,destroyed,map:scenario??settings.scenario,
      comfort:[settings.steadyView,settings.softFlash,settings.softImpact,settings.pulseTouch]};
  });
  console.log('PLAY',JSON.stringify(report));
  assert.deepEqual(report.comfort,[true,true,true,false]);
  assert.equal(report.shots,1);
  assert.equal(report.map,'port');
  await page.keyboard.press('r');
  await page.waitForFunction(()=>window.inspectRange().destroyed===0);
  await page.keyboard.press('p');
  await page.waitForSelector('#reset');
  await capture('pause');
  await page.selectOption('#scenario','yard');
  await page.selectOption('#playMode','air');
  await page.click('#undoSelection');
  assert.equal(await page.inputValue('#scenario'),'port');
  assert.equal(await page.inputValue('#playMode'),'circuit');
  assert.equal(await page.isVisible('#reset'),true);
  const recovered=await page.evaluate(()=>{
    const s=window.inspectRange();
    return [s.droppingPiles,s.rubbleLandings,s.movingShade,s.submittedParticles,s.streetShade];
  });
  assert.deepEqual(recovered.slice(0,4),[0,0,0,0]);
  assert.ok(recovered[4]>0);
  // Exercise the optional emission shader and release its lights on map change.
  await page.click('#settingsButton');
  await page.check('#dusk');
  await page.click('#closeSettings');
  await page.selectOption('#scenario','yard');
  await page.selectOption('#playMode','air');
  await page.click('#start');
  await page.waitForFunction(()=>window.inspectRange().colliders===89);
  const lighting=await page.evaluate(async()=>{
    const pc=await import('playcanvas');
    const root=pc.Application.getApplication().root;
    const lamps=root.find(n=>n.name==='Road lights'&&n.enabled);
    const {settings}=window.inspectRange();
    return {build:window.rangeReport().build,dusk:settings.dusk,mode:settings.goalMode,
      maps:lamps.length,lamps:lamps[0]?.render.meshInstances[0].mesh.primitive[0].count/6};
  });
  console.log('DUSK_MAP',JSON.stringify(lighting));
  assert.equal(lighting.maps,1);
  assert.equal(lighting.lamps,22);
  assert.equal(lighting.dusk,true);
  assert.equal(lighting.mode,'air');
  await capture('dusk');
  await page.click('#game',{position:{x:340,y:190}});
  await page.waitForFunction(()=>window.inspectRange().destroyed>0);
  await page.keyboard.press('r');
  await page.waitForFunction(()=>window.inspectRange().destroyed===0&&window.inspectRange().colliders===89);
  await page.keyboard.press('p');
  await page.click('#settingsButton');
  await page.uncheck('#dusk');
  await page.click('#closeSettings');
  await page.click('#start');
  await page.waitForFunction(()=>!window.inspectRange().settings.dusk);
  await capture('day');
  await page.evaluate(()=>window.qaFireFrom([-45,6,0],[-45,0,0]));
  await page.waitForFunction(()=>window.inspectRange().splashes===1);
  const channels=await page.evaluate(async()=>{
    const pc=await import('playcanvas');
    return pc.Application.getApplication().root.find(n=>n.name==='Tidal channel').length;
  });
  assert.equal(channels,1);
  console.log('CHANNEL_SWITCH',channels);
  await page.keyboard.press('r');
  await page.waitForFunction(()=>!window.inspectRange().shots&&!window.inspectRange().splashes);
  // Exercise the new damage batches under Mesa too. Start with the same
  // synthetic sequence as the Chromium fixture, then use the regular ray.
  await page.evaluate(()=>{
    for(const [x,z] of [[0,.14],[0,-9],[-4,-8],[4,-8],[-4,-2],[4,-2]])
      window.qaHit(x,.45,z);
  });
  await page.waitForFunction(()=>{
    const s=window.inspectRange();
    return s.secondary>0&&!s.groups&&!!window.qaRubblePoint();
  },null,{timeout:60000});
  const score=await page.evaluate(()=>{
    const [x,y,z]=window.qaRubblePoint();
    const before=window.inspectRange().score;
    window.qaFireFrom([x,y+1.2,z],[x,y,z]);
    return before;
  });
  await page.waitForFunction(()=>window.inspectRange().rubbleLifted>0);
  await capture('rubble-impact');
  await page.waitForFunction(()=>window.inspectRange().droppingPiles===0);
  const rubble=await page.evaluate(()=>{
    const {score,rubbleLifted,rubbleLandings,shots,peakDust}=window.inspectRange();
    return {score,rubbleLifted,rubbleLandings,shots,peakDust};
  });
  assert.equal(rubble.score,score);
  assert.equal(score,510);
  assert.ok(rubble.peakDust>0&&rubble.peakDust<=12);
  assert.equal(rubble.shots,1);
  assert.ok(rubble.rubbleLifted<=10&&rubble.rubbleLandings>0);
  await page.keyboard.press('r');
  await page.waitForFunction(()=>window.inspectRange().rubbleLifted===0);
  const restored=await page.evaluate(()=>{
    const {score,colliders,particles,rubbleLandings,piles}=window.inspectRange();
    return {score,colliders,particles,rubbleLandings,piles};
  });
  assert.deepEqual(restored,{score:0,colliders:89,particles:0,rubbleLandings:0,piles:0});
  console.log('RUBBLE_CHECK',JSON.stringify({rubble,restored}));
  await page.goto('http://127.0.0.1:4173/juego-gta/bench.html');
  await page.click('#xiaomi');
  await page.click('#review summary');
  const bench=await page.evaluate(()=>({
    selected:document.querySelectorAll('#cases input:checked').length,
    build:document.querySelector('meta[name="zc-build"]').content,
    aspects:document.querySelectorAll('#scores fieldset').length,
    pending:document.getElementById('saveRating').disabled
  }));
  assert.equal(bench.selected,8);
  assert.equal(bench.aspects,9);
  assert.equal(bench.pending,true);
  assert.match(bench.build,/^3\..+\+(?:[a-f0-9]{12}|local)$/);
  await page.click('#scores label');
  await page.waitForFunction(()=>document.querySelector('#ratingResult').textContent==='1 de 9');
  await page.click('#rating [type=reset]');
  await page.waitForFunction(()=>document.querySelector('#ratingResult').textContent==='0 de 9');
  console.log('RECOVERY_REVIEW',JSON.stringify({recovered,bench}));
  await capture('review');
  assert.deepEqual(errors,[]);
  await writeFile(dir+'result.json',JSON.stringify({engine,state,report,lighting,recovered,rubble,restored,bench},null,2));
} catch(error){
  console.error('BROWSER_FAILURE',errors,error.message);
  await capture('failure').catch(()=>{});
  throw error;
} finally{
  await browser.close();
}
