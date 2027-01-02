import * as pc from 'playcanvas';

// One equirectangular sky, painted at startup. The dome follows the camera.
// No depth writes, no shadow pass and no static shadow on destructible surfaces.
export function harborSky(app,camera){
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=512;
  const ctx=canvas.getContext('2d');
  function paint(dusk){
    const sky=ctx.createLinearGradient(0,0,0,276);
    if(dusk){
      for(const [height,tint] of [[0,'#101633'],[.41,'#273664'],[.68,'#83577f'],
        [.82,'#f88960'],[.92,'#ffc180'],[1,'#7f4356']])sky.addColorStop(height,tint);
    }else{
    sky.addColorStop(0,'#17395d');
    sky.addColorStop(.52,'#4281ad');
    sky.addColorStop(.77,'#83bde6');
    sky.addColorStop(.94,'#ffe6c4');
    sky.addColorStop(1,'#c3b097');
    }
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
    if(dusk){
      for(let i=0;i<200;i++){
        ctx.fillStyle='rgba(255,245,226,'+rand()*.52+')';
        ctx.fillRect(rand()*1024,rand()*173,1,.85);
      }
      for(const x of [205,717]){
        haze(x,233,97,38,.28);
        haze(x,235,24,21,.69);
      }
    }
    for(let i=0;i<28;i++){
      const cx=rand()*1024,cy=155+rand()*87;
      for(let j=0;j<9;j++){
        const x=cx+rand()*90,y=cy+rand()*12;
        const w=8+rand()*40,h=2+rand()*8;
        for(const offset of [-1024,0,1024])haze(x+offset,y,w,h,dusk ? .07 : .16);
      }
    }
  }
  paint(false);
  const map=new pc.Texture(app.graphicsDevice,{width:1024,height:512,mipmaps:false,
    format:pc.PIXELFORMAT_SRGBA8,flipY:false});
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
  let evening=false;
  return dusk=>{
    if(evening!==dusk){
      evening=dusk;
      paint(dusk);
      map.setSource(canvas);
      map.upload();
    }
    node.setPosition(camera.getPosition());
    const size=1.98*camera.camera.farClip;
    node.setLocalScale(size,size,size);
  };
}
