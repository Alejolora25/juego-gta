import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';

await mkdir('timings',{recursive:true});
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']});
try{
  // Keep synthetic hits identical and wait on simulation state, not network or wall time.
  for(const [index,version] of ['before','after','after','before'].entries()){
    const page=await browser.newPage({viewport:{width:640,height:360}});
    const base=version==='before'?'http://127.0.0.1:4175/':'http://127.0.0.1:4173/juego-gta/';
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(base+'?qa&profile=low&map=port&seed=25');
    await page.click('#start');
    await page.waitForFunction(()=>window.inspectRange().position[1]<2);
    const initial=await page.evaluate(()=>window.inspectRange().colliders);
    assert.equal(initial,version==='before'?790:794);
    for(let i=0;i<4;i++){
      const hits=await page.evaluate(()=>{
        for(const [x,z] of [[0,.14],[0,-9],[-4,-8],[4,-8],[-4,-2]])window.qaHit(x,.45,z);
        return window.inspectRange().unstable;
      });
      assert.ok(hits>0);
      await page.waitForFunction(()=>window.inspectRange().secondary>0,null,{timeout:35000});
      await page.keyboard.press('r');
      await page.waitForFunction(()=>window.inspectRange().destroyed===0);
      const restored=await page.evaluate(()=>window.inspectRange());
      assert.equal(restored.colliders,initial);
      assert.equal(restored.piles,0);
      assert.ok(restored.repaired>74);
    }
    const data=await page.evaluate(()=>window.rangeReport());
    const resets=data.rows.filter((r,i)=>r.resets>(data.rows[i-1]?.resets??0));
    assert.equal(resets.length,4);
    console.log('REPAIR_CPU',index,version,JSON.stringify(resets.map(r=>[r.resetMs,r.repaired,r.reactivationMs,r.ms])));
    await writeFile('timings/'+index+'-'+version+'.json',JSON.stringify(data));
    assert.deepEqual(errors,[]);
    await page.close();
  }
  const page=await browser.newPage({viewport:{width:480,height:320}});
  await page.goto('http://127.0.0.1:4173/juego-gta/?bench=repair&map=port&seed=25&ticks=600&warmup=60&profile=low');
  await page.click('#start');
  await page.waitForFunction(()=>window.benchmarkDone(),null,{timeout:180000});
  const data=await page.evaluate(()=>window.rangeReport());
  console.log('REPAIR_SANITY',JSON.stringify(data.summary));
  assert.equal(data.valid,true);
  assert.equal(data.rows.at(-1).colliders,794);
  assert.equal(data.summary.resetScheduleValid,true);
  await writeFile('timings/repair.json',JSON.stringify(data));
  await page.close();
}finally{await browser.close();}
