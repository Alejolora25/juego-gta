// ABBA, same executable and camera. Replace only the static geometry module.
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']});
const results=[];
await mkdir('timings',{recursive:true});
try{
  for(const variant of ['reference','current','current','reference']){
    const page=await browser.newPage({viewport:{width:800,height:420}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    let replaced=0;
    if(variant==='reference')await page.route('**/src/sandbox/geometry.js*',route=>{
      replaced++;
      return route.fulfill({path:'reference/src/sandbox/geometry.js',contentType:'text/javascript'});
    });
    await page.goto('http://127.0.0.1:4173/juego-gta/?qa&seed=25&profile=low&map=port');
    await page.click('#start');
    await page.waitForFunction(()=>window.inspectRange().position[1]<2);
    assert.equal(replaced,variant==='reference'?1:0);
    const sample=await page.evaluate(async()=>{
      const pc=await import('playcanvas'),app=pc.Application.getApplication();
      const blocks=app.root.find(n=>n.name==='Block'&&n.render&&n.enabled);
      const instances=blocks.flatMap(n=>n.render.meshInstances);
      const materials=new Set(instances.map(i=>i.material));
      const textures=new Set([...materials].map(m=>m.diffuseMap).filter(Boolean));
      const meshes=[...new Set(instances.map(i=>i.mesh))];
      const bytes=meshes.reduce((n,m)=>n+m.vertexBuffer.numBytes+m.indexBuffer[0].numBytes,0);
      const vertices=meshes.reduce((n,m)=>n+m.vertexBuffer.numVertices,0);
      const samples=[];
      for(let i=0;i<32;i++){
        window.qaNextView([-11,2.05,10.6],[-7,.85,7]);
        await new Promise(done=>app.once('postrender',done));
        if(i>=8)samples.push(window.rangeReport().rows.at(-1));
      }
      const {adapter,build}=window.rangeReport();
      return {adapter,build,vertices,bytes,blocks:blocks.length,materials:materials.size,
        atlases:[...textures].map(t=>[t.width,t.height]),samples};
    });
    assert.deepEqual(errors,[]);
    assert.ok(sample.bytes>0&&sample.vertices>0);
    const {samples,adapter,...data}=sample;
    const median=k=>{
      const a=samples.map(r=>r[k]).filter(Number.isFinite).sort((x,y)=>x-y);
      return a.length?a[Math.floor(a.length/2)]:null;
    };
    const entry={variant,...data,backend:adapter.acceleration,draws:median('draws'),
      triangles:median('triangles'),frameMs:median('ms'),submitMs:median('renderCpuMs'),
      physicsMs:median('physicsMs'),gpuMs:median('gpuMs'),resolution:[median('width'),median('height')]};
    assert.ok(entry.draws>0&&entry.triangles>0);
    console.log('VEHICLE_STUDY',JSON.stringify(entry));
    results.push({variant,...sample});
    await page.close();
  }
  await writeFile('timings/vehicle.json',JSON.stringify(results));
  const [a,b]=results;
  assert.ok(b.bytes<a.bytes&&b.vertices<a.vertices);
  assert.deepEqual([a.blocks,a.materials,a.atlases],[b.blocks,b.materials,b.atlases]);
}finally{await browser.close();}
