import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {performance} from 'node:perf_hooks';

const seconds=Number(process.env.SOAK_SECONDS??900);
assert.ok(Number.isFinite(seconds)&&seconds>=30&&seconds<=1800);
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--enable-precise-memory-info']});
const samples=[],errors=[];
const result={seconds,seed:25,samples,errors};
await mkdir('soak',{recursive:true});
const save=()=>writeFile('soak/recovery.json',JSON.stringify(result,null,2));
try{
  const page=await browser.newPage({viewport:{width:520,height:320}});
  const session=await page.context().newCDPSession(page);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('crash',()=>errors.push('page crash'));
  // Count handles without retaining objects or requesting synchronous GPU reads.
  await page.addInitScript(()=>{
    // Count connected nodes, not JS references or bytes of audio memory.
    const connected=new WeakSet();
    const audio={effects:0,loops:0,filters:0,pan:0};
    const key=node=>node instanceof AudioBufferSourceNode?(node.loop?'loops':'effects'):
      node instanceof BiquadFilterNode?'filters':node instanceof StereoPannerNode?'pan':null;
    const proto=AudioNode.prototype,connect=proto.connect,disconnect=proto.disconnect;
    proto.connect=function(...args){
      const out=connect.apply(this,args),k=key(this);
      if(k&&!connected.has(this)){audio[k]++;connected.add(this);}
      return out;
    };
    proto.disconnect=function(...args){
      const out=disconnect.apply(this,args);
      if(!args.length&&connected.delete(this))audio[key(this)]--;
      return out;
    };
    window.connectedAudio=audio;
    const gl=WebGL2RenderingContext.prototype;
    // Explicit deletes alone miss single-buffer VAOs reclaimed by Chromium.
    // WeakRefs are sampled only across separate CDP tasks after forced GC.
    const counts={},arrays=new Set();
    window.sampleArrays=()=>{
      let live=0;
      for(const ref of arrays){
        const obj=ref.deref();
        if(!obj||!arrayHandles.has(obj))arrays.delete(ref);
        else live++;
      }
      return live;
    };
    let arrayHandles;
    for(const type of ['Buffer','Texture','Program','VertexArray','Framebuffer','Renderbuffer']){
      const active=new WeakSet();
      counts[type]=0;
      if(type==='VertexArray')arrayHandles=active;
      const create=gl['create'+type],remove=gl['delete'+type];
      gl['create'+type]=function(...args){
        const handle=create.apply(this,args);
        if(handle){
          active.add(handle);
          counts[type]++;
          if(type==='VertexArray')arrays.add(new WeakRef(handle));
        }
        return handle;
      };
      gl['delete'+type]=function(handle){
        if(active.delete(handle))counts[type]--;
        return remove.call(this,handle);
      };
    }
    window.glCounts=counts;
    document.addEventListener('webglcontextlost',()=>window.contextLost=true,true);
  });
  await page.goto('http://127.0.0.1:4173/juego-gta/?qa&inventory&matrix=1&profile=low&map=port&seed=25');
  await page.click('#start');
  await page.waitForFunction(()=>window.inspectRange().position[1]<2);
  result.setup=await page.evaluate(async()=>{
    const {Application}=await import('playcanvas');
    const app=Application.getApplication();
    window.sampleWorld=()=>{
      const state=window.inspectRange();
      const blocks=app.root.find(n=>n.name==='Block'&&n.render);
      return {audio:{...window.connectedAudio},cells:blocks.length,hidden:blocks.filter(n=>!n.enabled).length,
        sections:app.root.find(n=>n.name==='Section'&&n.render).length,
        chips:state.chipCount,chipBatches:state.chipBatches,
        visibleChips:app.root.find(n=>n.name.startsWith('Chips ')&&n.enabled).length,
        stagedDrops:state.stagedDrops,retainedPanels:state.retainedPanels,
        secondary:state.secondary,visual:state.visualGroups,
        colliders:state.colliders,debris:state.debris,piles:state.piles,groups:state.groups,
        lost:!!window.contextLost,same:app===Application.getApplication(),gl:{...window.glCounts}};
    };
    const r=window.rangeReport();
    return {build:r.build,adapter:r.adapter,width:app.graphicsDevice.width,height:app.graphicsDevice.height,initial:window.sampleWorld()};
  });
  const wait=async()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))));
  const begin=performance.now();
  let i=0;
  do{
    const collapse=i%3===2;
    await page.evaluate(full=>{
      if(full)for(const [x,z] of [[0,.14],[0,-9],[-4,-8],[4,-8],[-4,-2]])window.qaHit(x,.45,z);
      else window.qaHit(0,1.6,.14);
    },collapse);
    // Alternate an interrupted fall with a fully landed upper group.
    const complete=collapse&&i%6===5;
    await page.waitForFunction(([full,land])=>{
      const s=window.inspectRange();
      return full?s.stagedDrops>0&&(!land||s.secondary>=2&&s.groups===0):s.debris>0;
    },[collapse,complete],{timeout:40000});
    const hit=await page.evaluate(()=>window.sampleWorld());
    assert.ok(hit.hidden>0);
    if(collapse)assert.ok(hit.retainedPanels>=8);
    await page.keyboard.press('r');
    await page.waitForFunction(()=>window.inspectRange().destroyed===0);
    await wait();
    const restored=await page.evaluate(()=>window.sampleWorld());
    const t=(performance.now()-begin)/1000;
    // Force collection at sparse checkpoints only. This is a lifetime test, not an FPS test.
    const checkpoint=i===5||i>5&&(i%12===5||t>=seconds);
    if(checkpoint){
      await session.send('HeapProfiler.collectGarbage');
      restored.liveArrays=await page.evaluate(()=>window.sampleArrays());
    }
    const heap=await session.send('Runtime.getHeapUsage');
    samples.push({i,t,collapse,hit,restored,checkpoint,heap});
    if(checkpoint||i===0){
      await save();
      console.log('CHECKPOINT',i,Math.round(t),heap.usedSize,JSON.stringify(restored));
    }
    assert.deepEqual(restored.audio,{loops:2,filters:2,pan:0,effects:0});
    assert.ok(hit.audio.effects<=12&&hit.audio.filters<=5&&hit.audio.pan<=12);
    assert.equal(restored.cells,result.setup.initial.cells);
    assert.equal(restored.colliders,result.setup.initial.colliders);
    assert.equal(restored.hidden+restored.debris+restored.groups+restored.sections+restored.piles,0);
    assert.equal(restored.chips+restored.chipBatches+restored.visibleChips+restored.visual+
      restored.stagedDrops+restored.retainedPanels+restored.secondary,0);
    assert.ok(!restored.lost&&restored.same);
    assert.deepEqual(errors,[]);
    i++;
  }while(performance.now()-begin<seconds*1000);
  result.frameRows=await page.evaluate(()=>window.rangeReport().rows.length);
  assert.equal(result.frameRows,0);
  result.elapsedSeconds=(performance.now()-begin)/1000;
  result.summary={cycles:i,
    peakSampledVoices:Math.max(...samples.map(s=>s.hit.audio.effects)),
    peakSampledFilters:Math.max(...samples.map(s=>s.hit.audio.filters)),
    restoredAudio:samples.at(-1).restored.audio,frameRows:result.frameRows,collapses:samples.filter(x=>x.collapse).length,
    interrupted:samples.filter(x=>x.collapse&&x.hit.groups>0).length,
    landed:samples.filter(x=>x.collapse&&x.hit.groups===0&&x.hit.secondary>=2).length,
    first:samples[5]?.restored.gl,last:samples.at(-1).restored.gl,
    liveArrays:samples.filter(x=>x.checkpoint).map(x=>x.restored.liveArrays),
    heap:samples.filter(x=>x.checkpoint).map(x=>x.heap.usedSize)};
  console.log('SOAK_COMPLETE',result.elapsedSeconds,JSON.stringify(result.summary));
}finally{
  await save();
  await browser.close();
}
