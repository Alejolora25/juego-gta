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
  // Compare JS object counts without keeping remote handles or storing a
  // heap snapshot on disk. A snapshot pauses execution, so take it only
  // at the first and last checkpoints, outside the cadence measurements.
  async function census(){
    const chunks=[];
    const collect=({chunk})=>chunks.push(chunk);
    session.on('HeapProfiler.addHeapSnapshotChunk',collect);
    try{await session.send('HeapProfiler.takeHeapSnapshot',{reportProgress:false});}
    finally{session.off('HeapProfiler.addHeapSnapshotChunk',collect);}
    const {snapshot,nodes,strings}=JSON.parse(chunks.join(''));
    const {node_fields:fields,node_types:types}=snapshot.meta;
    const t=fields.indexOf('type'),size=fields.indexOf('self_size'),n=fields.indexOf('name');
    const counts=new Map();
    for(let i=0;i<nodes.length;i+=fields.length){
      const type=types[t][nodes[i+t]];
      // Only class names, never strings or object contents.
      const key=['object','native'].includes(type)?type+' '+strings[nodes[i+n]].slice(0,90):type;
      let row=counts.get(key);
      if(!row){row={count:0,bytes:0};counts.set(key,row);}
      row.count++;
      row.bytes+=nodes[i+size];
    }
    return counts;
  }
  let early;
  page.on('pageerror',e=>errors.push(e.message));
  page.on('crash',()=>errors.push('page crash'));
  // Count handles without retaining objects or requesting synchronous GPU reads.
  await page.addInitScript(()=>{
    // Count connected nodes, not JS references or bytes of audio memory.
    const connected=new WeakSet();
    const returns=new Set();
    const audio={effects:0,loops:0,filters:0,pan:0,delays:0};
    const key=node=>node instanceof AudioBufferSourceNode?(node.loop?'loops':'effects'):
      node instanceof DelayNode?'delays':node instanceof BiquadFilterNode?'filters':node instanceof StereoPannerNode?'pan':null;
    const proto=AudioNode.prototype,connect=proto.connect,disconnect=proto.disconnect;
    proto.connect=function(...args){
      const out=connect.apply(this,args),k=key(this);
      if(k&&!connected.has(this)){audio[k]++;connected.add(this);}
      if(this instanceof DelayNode&&out instanceof BiquadFilterNode)returns.add(out);
      return out;
    };
    proto.disconnect=function(...args){
      const out=disconnect.apply(this,args);
      if(!args.length&&connected.delete(this))audio[key(this)]--;
      if(!args.length)returns.delete(this);
      return out;
    };
    window.connectedAudio=audio;
    window.returnCutoffs=()=>Array.from(returns,node=>node.frequency.value);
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
      const meshes=blocks.flatMap(n=>n.render.meshInstances.map(i=>i.mesh));
      const blockBytes=meshes.reduce((sum,m)=>sum+m.vertexBuffer.numBytes+m.indexBuffer[0].numBytes,0);
      return {blockBytes,returnHz:window.returnCutoffs(),vehicles:state.carsBroken,wrecks:state.wrecks,wheels:state.wheels,
        cargo:state.cargo.length,attempt:state.attemptScore,shots:state.shots,air:state.airRecord,
        flags:state.targets,points:state.destroyed*10+state.collapses*250+state.carsBroken*50,
        trees:window.qaTrees().length,leaves:state.activeLeaves,
        particles:state.particles,submitted:state.submittedParticles,score:state.score,
        traces:state.traces,rubbleLifted:state.rubbleLifted,rubbleLandings:state.rubbleLandings,
        dropping:state.droppingPiles,audio:{...window.connectedAudio},cells:blocks.length,hidden:blocks.filter(n=>!n.enabled).length,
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
    const truck=i%3===1;
    // Alternate a single breach with three distant trees. On Low the
    // third crown must retire the oldest compound before the reset.
    const trees=i%6===3;
    await page.evaluate(([full,truck,trees])=>{
      if(full)for(const [x,z] of [[0,.14],[0,-9],[-4,-8],[4,-8],[-4,-2]])window.qaHit(x,.45,z);
      else if(trees)for(const x of [-32,-12,54])window.qaHit(x,1.4,48);
      else if(truck)window.qaHit(26.8,2.6,7.95);
      else window.qaHit(0,1.6,.14);
    },[collapse,truck,trees]);
    // Alternate an interrupted fall with a fully landed upper group.
    const complete=collapse&&i%6===5;
    await page.waitForFunction(([full,land])=>{
      const s=window.inspectRange();
      return full?s.stagedDrops>0&&(!land||s.secondary>=2&&s.groups===0):s.debris>0;
    },[collapse,complete],{timeout:40000});
    const hit=await page.evaluate(()=>window.sampleWorld());
    assert.ok(hit.hidden>0);
    assert.equal(hit.score,hit.points);
    if(truck)assert.deepEqual([hit.vehicles,hit.wrecks,hit.wheels,hit.cargo],[1,1,2,1]);
    if(trees){
      assert.equal(hit.trees,2);
      assert.ok(hit.leaves>0&&hit.particles<=52&&hit.debris<=38);
    }
    if(collapse)assert.ok(hit.retainedPanels>=8);
    if(complete){
      // Interrupt a second interaction while the batch is moving. A live
      // projectile is fired at an existing fragment, never injected into it.
      await page.evaluate(()=>{
        const [x,y,z]=window.qaRubblePoint();
        window.qaFireFrom([x,y+1.2,z],[x,y,z]);
      });
      await page.waitForFunction(()=>window.inspectRange().rubbleLifted>0);
      hit.lifted=await page.evaluate(()=>window.inspectRange().rubbleLifted);
      assert.ok(hit.lifted<=10);
    }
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
      restored.dom=await session.send('Memory.getDOMCounters');
      if(i===5)early=await census();
    }
    const heap=await session.send('Runtime.getHeapUsage');
    samples.push({i,t,collapse,trees,hit,restored,checkpoint,heap});
    if(checkpoint||i===0){
      await save();
      console.log('CHECKPOINT',i,Math.round(t),heap.usedSize,JSON.stringify(restored));
    }
    assert.deepEqual(restored.returnHz,[1430]);
    assert.deepEqual(restored.audio,{loops:2,filters:2,pan:0,effects:0,delays:1});
    assert.ok(hit.audio.effects<=12&&hit.audio.filters<=5&&hit.audio.pan<=12);
    assert.equal(restored.score+restored.particles+restored.submitted+restored.traces+
      restored.rubbleLifted+restored.rubbleLandings+restored.dropping,0);
    assert.equal(restored.cells,result.setup.initial.cells);
    assert.equal(restored.blockBytes,result.setup.initial.blockBytes);
    for(const key of ['trees','leaves','vehicles','wrecks','wheels','cargo','flags','attempt','shots','air','points'])
      assert.equal(restored[key],0,key+' persisted after reset');
    assert.equal(restored.colliders,result.setup.initial.colliders);
    assert.equal(restored.hidden+restored.debris+restored.groups+restored.sections+restored.piles,0);
    assert.equal(restored.chips+restored.chipBatches+restored.visibleChips+restored.visual+
      restored.stagedDrops+restored.retainedPanels+restored.secondary,0);
    assert.ok(!restored.lost&&restored.same);
    assert.deepEqual(errors,[]);
    i++;
  }while(performance.now()-begin<seconds*1000);
  assert.ok(samples.some(x=>x.trees),'Missing tree eviction and reset');
  result.frameRows=await page.evaluate(()=>window.rangeReport().rows.length);
  assert.equal(result.frameRows,0);
  result.elapsedSeconds=(performance.now()-begin)/1000;
  result.summary={cycles:i,treeResets:samples.filter(x=>x.trees).length,truckResets:samples.filter(x=>x.hit.cargo>0).length,
    blockBytes:result.setup.initial.blockBytes,
    peakSampledVoices:Math.max(...samples.map(s=>s.hit.audio.effects)),
    peakSampledFilters:Math.max(...samples.map(s=>s.hit.audio.filters)),
    restoredReturnHz:samples.at(-1).restored.returnHz,
    restoredAudio:samples.at(-1).restored.audio,frameRows:result.frameRows,collapses:samples.filter(x=>x.collapse).length,
    interrupted:samples.filter(x=>x.collapse&&x.hit.groups>0).length,
    landed:samples.filter(x=>x.collapse&&x.hit.groups===0&&x.hit.secondary>=2).length,
    pulses:samples.filter(s=>s.hit.lifted>0).length,
    first:samples[5]?.restored.gl,last:samples.at(-1).restored.gl,
    liveArrays:samples.filter(x=>x.checkpoint).map(x=>x.restored.liveArrays),
    heap:samples.filter(x=>x.checkpoint).map(x=>x.heap.usedSize)};
  if(early){
    const late=await census();
    const diff=[...new Set([...early.keys(),...late.keys()])].map(type=>{
      const a=early.get(type)??{count:0,bytes:0},b=late.get(type)??{count:0,bytes:0};
      return {type,start:a.count,end:b.count,count:b.count-a.count,bytes:b.bytes-a.bytes};
    });
    result.heapDifference=diff.sort((a,b)=>b.bytes-a.bytes);
    console.log('HEAP_DELTA',JSON.stringify(diff.filter(x=>x.bytes>0).slice(0,12)));
    console.log('HEAP_COUNTS',JSON.stringify([...diff].sort((a,b)=>b.count-a.count).slice(0,10)));
  }
  console.log('SOAK_COMPLETE',result.elapsedSeconds,JSON.stringify(result.summary));
}finally{
  await save();
  await browser.close();
}
