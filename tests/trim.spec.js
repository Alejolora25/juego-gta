import {site} from './site.js';
import {test,expect} from '@playwright/test';

test('distant trim saves triangles on the same mesh and returns near the camera',async({page})=>{
  test.setTimeout(75000);
  await page.setViewportSize({width:774,height:296});
  await page.goto(site+'?qa&map=port&profile=low&seed=25');
  await page.click('#start');
  await page.waitForFunction(()=>window.inspectRange().position[1]<2);
  const result=await page.evaluate(async()=>{
    const pc=await import('playcanvas'),app=pc.Application.getApplication();
    const wait=()=>new Promise(resolve=>app.once('postrender',resolve));
    const blocks=app.root.find(n=>!!n.trimRange);
    const foliage=blocks.reduce((n,b)=>n+b.trimRange.leafTriangles,0);
    // Select a tree-only range. The original camera can sit in the
    // hysteresis band after a forced full draw, so use a deliberate exit.
    const target=blocks.find(n=>n.trimRange.leafTriangles&&
      n.trimRange.full-n.trimRange.coarse===3*n.trimRange.leafTriangles&&
      n.trimRange.p.count<n.trimRange.full);
    if(!target)throw Error('No distant tree in the initial range');
    const mesh=target.render.meshInstances[0].mesh;
    // Same FOV, geometry, resolution and pose. Restore the full range
    // only during one draw and read the actual submissions from WebGL.
    await wait();
    await wait();
    const reduced=window.rangeReport().rows.at(-1);
    app.once('prerender',()=>{for(const n of blocks)n.trimRange.p.count=n.trimRange.full;});
    await wait();
    const full=window.rangeReport().rows.at(-1);
    if(!Number.isFinite(full.triangles)||!(reduced.triangles>0&&full.triangles>reduced.triangles))
      throw Error('No measured reduction in the starting view');
    await wait();
    const at=mesh.aabb.center;
    const near=[at.x,at.y+3,at.z+1];
    const counts=()=>blocks.reduce((sum,n)=>sum+n.trimRange.p.count/3,0);
    const baseline=counts(),saved=window.inspectRange().trimmedTriangles;
    const all=blocks.reduce((sum,n)=>sum+n.trimRange.full/3,0);
    window.qaNextView(near,[at.x,at.y,at.z]);
    await wait();
    const nearFull=target.trimRange.p.count===target.trimRange.full;
    const far=[at.x+(at.x<0?55:-55),at.y+7,at.z+1];
    const alongStreet=async()=>{
      window.qaNextView(far,[at.x,at.y,at.z]);
      await wait();
      const {draws,triangles}=window.rangeReport().rows.at(-1);
      return {draws,triangles};
    };
    const street=await alongStreet();
    const range=target.trimRange;
    const farAgain=range.p.count===range.coarse;
    app.once('prerender',()=>{range.p.count=range.full;});
    const untrimmed=await alongStreet();
    const restored=await alongStreet();
    return {foliage,nearFull,farAgain,saved,all,baseline,street,untrimmed,restored,
      leafCount:range.leafTriangles,full:full.triangles,reduced:reduced.triangles,
      same:target.render.meshInstances[0].mesh===mesh};
  });
  console.log('TRIM_RANGE',JSON.stringify(result));
  expect(result.foliage).toBe(15*4*7*4);
  expect(result.untrimmed.draws).toBe(result.street.draws);
  expect(result.untrimmed.triangles-result.street.triangles).toBe(result.leafCount);
  expect(result.restored).toEqual(result.street);
  expect(result.saved).toBeGreaterThan(0);
  expect(result.all-result.baseline).toBe(result.saved);
  expect(result).toMatchObject({nearFull:true,farAgain:true,same:true});
  await page.evaluate(()=>window.qaHit(0,1.4,0));
  await page.waitForFunction(()=>window.inspectRange().destroyed>0);
  await page.keyboard.press('r');
  await page.waitForFunction(()=>window.inspectRange().destroyed===0);
  expect(await page.evaluate(()=>window.inspectRange().colliders)).toBe(794);
});
