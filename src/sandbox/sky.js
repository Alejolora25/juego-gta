import * as pc from 'playcanvas';

// One equirectangular sky, painted at startup. The dome follows the camera.
// No depth writes, no shadow pass and no static shadow on destructible surfaces.
export function harborSky(app,camera){
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=512;
  const ctx=canvas.getContext('2d');
  const sky=ctx.createLinearGradient(0,0,0,276);
  sky.addColorStop(0,'#17395d');
  sky.addColorStop(.52,'#4281ad');
  sky.addColorStop(.81,'#8cc0da');
  sky.addColorStop(.96,'#ffe0ba');
  sky.addColorStop(1,'#c3b097');
  ctx.fillStyle=sky;
  ctx.fillRect(0,0,1024,512);
  let seed=25;
  const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
  function haze(x,y,w,h,opacity){
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(w,h);
    const g=ctx.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'rgba(255,243,215,'+opacity+')');
    g.addColorStop(1,'rgba(255,246,225,0)');
    ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);
    ctx.restore();
  }
  for(let i=0;i<28;i++){
    const cx=rand()*1024,cy=135+rand()*104;
    for(let j=0;j<9;j++){
      const x=cx+rand()*90,y=cy+rand()*12;
      const w=8+rand()*40,h=2+rand()*8;
      for(const offset of [-1024,0,1024])haze(x+offset,y,w,h,.16);
    }
  }
  const map=new pc.Texture(app.graphicsDevice,{width:1024,height:512,mipmaps:false,
    format:pc.PIXELFORMAT_SRGBA8,flipY:true});
  map.setSource(canvas);
  const mat=new pc.StandardMaterial();
  mat.useLighting=false;
  mat.useFog=false;
  mat.emissive=new pc.Color(1,1,1);
  mat.emissiveMap=map;
  mat.diffuse=new pc.Color(0,0,0);
  mat.cull=pc.CULLFACE_FRONT;
  mat.depthWrite=false;
  mat.update();
  const node=new pc.Entity('Harbor sky');
  node.addComponent('render',{type:'sphere',material:mat,castShadows:false,receiveShadows:false});
  app.root.addChild(node);
  // Keep the sky inside the far plane without affecting map visibility.
  return ()=>{node.setPosition(camera.getPosition());node.setLocalScale(1.98*camera.camera.farClip,1.98*camera.camera.farClip,1.98*camera.camera.farClip);};
}
