import * as pc from 'playcanvas';

// Soft contact on the flat street and on surviving decks. Two shared draws
// at most. No light, new physics body, depth pass or shadow map required.
export function contactShade(app,parts,rubble,stats){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=64;
  const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(64,64);
  for(let i=0;i<4096;i++){
    const x=(i%64-31.5)/31,y=(Math.floor(i/64)-31.5)/31;
    const t=Math.min(1,(x**4+y**4)**.25);
    pixels.data[4*i+3]=255*(1-t*t*(3-2*t));
  }
  ctx.putImageData(pixels,0,0);
  const texture=new pc.Texture(app.graphicsDevice,{width:64,height:64,mipmaps:true,
    addressU:pc.ADDRESS_CLAMP_TO_EDGE,addressV:pc.ADDRESS_CLAMP_TO_EDGE});
  texture.setSource(canvas);
  const mat=new pc.StandardMaterial();
  mat.useLighting=false;
  mat.diffuse.set(0,0,0);
  mat.emissive.set(.025,.031,.055);
  mat.opacityMap=texture;
  mat.opacityMapChannel='a';
  mat.opacityVertexColor=true;
  mat.opacityVertexColorChannel='a';
  mat.blendType=pc.BLEND_NORMAL;
  mat.depthWrite=false;
  mat.cull=pc.CULLFACE_NONE;
  mat.update();
  function layer(name,capacity){
    const xyz=new Float32Array(capacity*12),rgba=new Uint8Array(capacity*16);
    const uv=[],indices=[];
    for(let i=0;i<capacity;i++){
      const n=4*i;
      indices.push(n,n+1,n+2,n,n+2,n+3);
      uv.push(0,0,1,0,1,1,0,1);
    }
    const mesh=new pc.Mesh(app.graphicsDevice);
    mesh.clear(true,false);
    mesh.setPositions(xyz);
    mesh.setColors32(rgba);
    mesh.setUvs(0,uv);
    mesh.setIndices(indices);
    mesh.update();
    const node=new pc.Entity(name);
    node.addComponent('render',{meshInstances:[new pc.MeshInstance(mesh,mat,node)],
      castShadows:false,receiveShadows:false});
    app.root.addChild(node);
    node.enabled=false;
    let count=0;
    function add(x,z,w,d,opacity,y=.057){
      if(count>=capacity||opacity<.025)return;
      const i=count++;
      const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2;
      let j=12*i;
      xyz[j++]=a;xyz[j++]=y;xyz[j++]=c;
      xyz[j++]=b;xyz[j++]=y;xyz[j++]=c;
      xyz[j++]=b;xyz[j++]=y;xyz[j++]=e;
      xyz[j++]=a;xyz[j++]=y;xyz[j++]=e;
      for(let j=i*16+3;j<i*16+16;j+=4)rgba[j]=255*opacity;
    }
    function flush(){
      node.enabled=count>0;
      if(count){
        mesh.setPositions(xyz);mesh.setColors32(rgba);
        mesh.update();
        mesh.primitive[0].count=count*6;
      }
      const used=count;
      count=0;
      return used;
    }
    return {add,flush,node,size:()=>count};
  }
  const fixed=parts.filter(p=>p.kind==='car'||p.kind==='tree'||p.kind==='prop'||
    (p.kind==='door'||p.kind==='wall')&&p.level===0);
  const tyrePads=4*fixed.filter(p=>p.kind==='car').length;
  const base=layer('Street shade',fixed.length*2+tyrePads+288);
  const movingLimit=40;
  const live=layer('Moving shade',movingLimit);
  let dirty=true,hadMotion=false,previousBodies=0;
  function rebuild(){
    for(const p of fixed){
      if(p.dead)continue;
      const {x,z,w,d,kind}=p;
      if(kind==='tree'){
        base.add(x,z,2.7,2.7,.64);
        base.add(x+.62,z-.45,5.9,4.7,.43);
      }else if(kind==='car'){
        base.add(x,z,6.9,3.95,.78);
        base.add(x,z,5.3,3.1,.76);
        // Match the intact wheel centres. The four small pads leave with the
        // stationary chassis, before the moving body takes over projection.
        for(const axle of [-1.33,1.32])for(const side of [-1,1])
          base.add(x+axle,z+.934*side,1.16,.93,.97,.049);
      }else if(kind==='prop'&&w===2&&p.h===1){
        base.add(x,z,3.5,1.25,.57,.098);
      }else if(kind==='prop'){
        base.add(x,z,1.46*w+1.04,1.46*d+1.04,.72);
      }else{
        base.add(x,z,w+2.25,d+2.25,.65);
      }
    }
    rubble.eachFoot(printRubble);
    stats.streetShade=base.flush();
    dirty=false;
  }
  function printRubble(p){
    if(p.surface==='glass')return;
    const size=(p.w+p.d)*.95;
    base.add(p.x,p.z,size,size,.55,p.y-.005);
  }
  function project(node){
    const bounds=node.render.meshInstances[0].aabb;
    const c=bounds.center,r=bounds.halfExtents;
    const bottom=c.y-r.y;
    const {height}=rubble.deckBelow(c,bottom);
    const gap=Math.max(0,bottom-height);
    if(gap>8)return;
    const spread=1.18+gap*.14;
    live.add(c.x,c.z,2.68*r.x+spread,2.68*r.z+spread,.77/(1+gap*.65),height+.003);
  }
  function movingFoot(p){
    const gap=Math.max(0,p.y-p.targetY);
    const size=(p.w+p.d)*.95+.24*gap;
    live.add(p.x,p.z,size,size,.55/(1+gap*1.45),p.targetY-.005);
    return live.size()<movingLimit;
  }
  function update(debris,falling){
    if(dirty)rebuild();
    let moving=!!(stats.groups||stats.visualGroups||stats.droppingPiles);
    let bodies=0;
    for(const p of debris)if(p.node){
      bodies++;
      if(!p.body.isSleeping())moving=true;
    }
    if(!moving&&!hadMotion&&bodies===previousBodies)return;
    previousBodies=bodies;
    falling.eachNode(project);
    for(const p of debris)if(p.node)project(p.node);
    // Preserve the original budget. Large sections and rigid bodies get
    // first choice. Never project airborne rubble onto its own moving plane.
    const used=live.size();
    if(stats.droppingPiles&&used<movingLimit)rubble.eachMovingFoot(movingFoot);
    stats.movingShade=live.flush();
    stats.rubbleShade=stats.movingShade-used;
    hadMotion=moving;
  }
  return {update,dirty(){dirty=hadMotion=true;},destroy(){
    base.node.destroy();live.node.destroy();mat.destroy();texture.destroy();
  }};
}
