import * as pc from 'playcanvas';

// One alpha mask per world. No dependence on the simulation's random stream.
function soot(device){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=192;
  const ctx=canvas.getContext('2d');
  let seed=25;
  const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  ctx.translate(96,96);
  const gradient=ctx.createRadialGradient(0,0,2,0,0,83);
  for(const [r,a] of [[0,.95],[.25,.84],[.54,.44],[.81,.12],[1,0]])
    gradient.addColorStop(r,'rgba(255,255,255,'+a+')');
  ctx.fillStyle=gradient;
  ctx.fillRect(-96,-96,192,192);
  ctx.fillStyle='#fff';
  for(let i=0;i<140;i++){
    ctx.rotate(noise()*6.283);
    ctx.globalAlpha=.05+.31*noise();
    const end=35+noise()*58;
    ctx.beginPath();
    ctx.moveTo(6,-1);
    ctx.lineTo(end,0);
    ctx.lineTo(26,noise()*6);
    ctx.fill();
    for(let k=0;k<10;k++)
      ctx.fillRect(end*noise(),noise()*8,noise()*5,1+noise());
  }
  const texture=new pc.Texture(device,{width:192,height:192,mipmaps:true,
    addressU:pc.ADDRESS_CLAMP_TO_EDGE,addressV:pc.ADDRESS_CLAMP_TO_EDGE});
  texture.setSource(canvas);
  return texture;
}

export function scorchField(app){
  const limit=20;
  const positions=new Float32Array(limit*12),uv=[],indices=[];
  for(let i=0;i<limit;i++){
    const j=i*4;
    indices.push(j,j+1,j+2,j,j+2,j+3);
    uv.push(0,0,1,0,1,1,0,1);
  }
  const mask=soot(app.graphicsDevice),material=new pc.StandardMaterial();
  material.useLighting=false;
  material.emissive=new pc.Color(.095,.066,.06);
  material.opacityMap=mask;
  material.opacityMapChannel='a';
  material.depthWrite=false;
  material.blendType=pc.BLEND_NORMAL;
  material.cull=pc.CULLFACE_NONE;
  material.update();
  const mesh=new pc.Mesh(app.graphicsDevice);
  mesh.clear(true,false);
  mesh.setPositions(positions);
  mesh.setUvs(0,uv);
  mesh.setIndices(indices);
  mesh.update();
  const node=new pc.Entity('Impact traces');
  app.root.addChild(node);
  node.addComponent('render',{meshInstances:[new pc.MeshInstance(mesh,material,node)],
    castShadows:false,receiveShadows:false});
  node.enabled=false;
  let cursor=0,count=0,dirty=false;
  return {
    add({x,y,z}){
      const bridge=Math.abs(x+45)<7&&Math.abs(z-10)<5;
      if(y<-.1||y>1.8||Math.abs(x)>60||Math.abs(z)>60||
        (!bridge&&Math.abs(x+45)<6))return count;
      const yaw=x*1.7+z*.72+cursor*2.4;
      const size=2.3-.54*Math.max(0,y);
      const c=Math.cos(yaw)*size,s=Math.sin(yaw)*size;
      let j=cursor*12;
      for(const [u,v] of [[-1,-.84],[1,-.84],[1,.84],[-1,.84]]){
        positions[j++]=x+c*u-s*v;
        positions[j++]=bridge ? .102 : .051;
        positions[j++]=z+s*u+c*v;
      }
      cursor=(cursor+1)%limit;
      count=Math.min(count+1,limit);
      dirty=true;
      return count;
    },
    flush(){
      if(!dirty)return;
      mesh.setPositions(positions);
      mesh.update();
      mesh.primitive[0].count=count*6;
      node.enabled=true;
      dirty=false;
    },
    clear(){
      count=cursor=0;
      positions.fill(0);
      dirty=node.enabled=false;
    },
    destroy(){node.destroy();material.destroy();mask.destroy();}
  };
}
