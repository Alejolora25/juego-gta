import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
await mkdir('timings',{recursive:true});
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']});
try{
  // Alternate order, same machine, resolution and profile. V2 retains its historical clock.
  for(const [index,version] of ['v2','v3','v3','v2'].entries()){
    const page=await browser.newPage({viewport:{width:774,height:296},deviceScaleFactor:3});
    const base=version==='v2'?'http://127.0.0.1:4175/':'http://127.0.0.1:4173/juego-gta/';
    await page.goto(base+'?map=port&profile=low&bench=resets&seed=25&ticks=600');
    await page.click('#start');
    await page.waitForFunction(()=>window.rangeReport().done,null,{timeout:120000,polling:400});
    const data=await page.evaluate(()=>window.rangeReport());
    const last=data.rows.at(-1);
    assert.equal(last.resets,9);
    assert.equal(last.colliders,version==='v2'?790:794);
    assert.deepEqual([last.width,last.height],[557,213]);
    if(version==='v3'){
      assert.equal(data.valid,true);
      assert.equal(data.summary.resetScheduleValid,true);
      assert.equal(data.summary.postResetSamples,9);
      assert.deepEqual(data.rows.filter(r=>r.resetEvent).map(r=>r.resetAfterStep),
        Array.from({length:9},(_,i)=>(i+1)*60+1));
    }
    await writeFile('timings/'+index+'-'+version+'.json',JSON.stringify(data));
    const times=data.rows.filter((r,i)=>r.resets>(data.rows[i-1]?.resets??0)).map(x=>x.ms);
    console.log('AB_RESET',version,last.width,last.height,data.adapter.acceleration,
      JSON.stringify(data.summary),JSON.stringify(times));
    await page.close();
  }
}finally{await browser.close();}
