import * as pc from 'playcanvas';

// A single opaque plane and scrolling normals. Reflections are painted into
// the water itself, never baked into the walls that can disappear.
export function channel(app){
  const device=app.graphicsDevice;
  function texture(name,width,height,paint){
    const canvas=document.createElement('canvas');
    canvas.width=width;canvas.height=height;
    const ctx=canvas.getContext('2d');
    paint(ctx,width,height);
    const map=new pc.Texture(device,{name,width,height,mipmaps:true,flipY:false});
    map.setSource(canvas);
    return map;
  }
  let seed=73;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const albedo=texture('Tidal reflection',128,512,(ctx,w,h)=>{
    const gradient=ctx.createLinearGradient(0,0,w,0);
    for(const [x,color] of [[0,'#102b34'],[.08,'#336276'],[.27,'#478a94'],[.53,'#78b3bb'],
      [.68,'#67a4af'],[.9,'#2e7581'],[1,'#122e43']])gradient.addColorStop(x,color);
    ctx.fillStyle=gradient;
    ctx.fillRect(0,0,w,h);
    for(let i=0;i<2100;i++){
      const edge=rand()<.5?0:w;
      const x=edge+(edge?-1:1)*rand()*rand()*w*.47;
      ctx.fillStyle=i%5?'#15384d50':'#e8f9ff52';
      ctx.fillRect(x-6,rand()*h,rand()*18,1+rand()*2);
    }
    // Both long edges are permanently shaded by the solid quay.
    ctx.fillStyle='#f8e1aa64';
    for(let i=0;i<110;i++)ctx.fillRect(w*(.39+rand()*.19),rand()*h,rand()*7,1);
  });
  const normals=texture('Short ripples',128,128,(ctx,w,h)=>{
    const pixels=ctx.createImageData(w,h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const a=x*2*Math.PI/w,b=y*2*Math.PI/h;
      const u=.16*Math.sin(4*a+5*b)+.08*Math.sin(11*a-19*b);
      const v=.29*Math.sin(14*b+2*Math.sin(3*a+b))+.15*Math.cos(27*b+5*a)+.08*Math.sin(46*b-7*a);
      const i=(y*w+x)*4;
      pixels.data[i]=128+127*u;
      pixels.data[i+1]=128+127*v;
      pixels.data[i+2]=128+127*Math.sqrt(1-u*u-v*v);
      pixels.data[i+3]=255;
    }
    ctx.putImageData(pixels,0,0);
  });
  const mat=new pc.StandardMaterial();
  mat.diffuseMap=albedo;
  mat.normalMap=normals;
  mat.normalMapTiling.set(2,18);
  mat.bumpiness=.78;
  mat.gloss=.69;
  mat.specular.set(.42,.55,.6);
  mat.update();
  const node=new pc.Entity('Tidal channel');
  node.setPosition(-45,.05,0);
  node.setLocalScale(12,1,120);
  node.addComponent('render',{type:'plane',material:mat,castShadows:false});
  app.root.addChild(node);
  let phase=0,elapsed=0;
  return {
    update(dt,camera,low){
      phase=(phase+dt*.066)%1;
      elapsed+=dt;
      if(elapsed<(low?1/24:1/60))return;
      // A distant or hidden surface doesn't need material changes.
      const p=camera.getPosition();
      if(Math.abs(p.x+45)>55||node.render.meshInstances[0].visibleThisFrame===false)return;
      elapsed=0;
      mat.normalMapOffset.set(phase,phase*2);
      mat.update();
    },
    destroy(){node.destroy();mat.destroy();normals.destroy();albedo.destroy();}
  };
}
