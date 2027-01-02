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
  mat.normalMapTiling.set(2,27);
  mat.bumpiness=.78;
  mat.gloss=.69;
  mat.specular.set(.42,.55,.6);
  mat.update();
  const node=new pc.Entity('Tidal channel');
  node.setPosition(-45,.05,0);
  // Continue to the locks beyond the playable quay. Keep the same ripple
  // density, the same plane and the original bounds for gameplay contacts.
  node.setLocalScale(12,1,180);
  node.addComponent('render',{type:'plane',material:mat,castShadows:false});
  app.root.addChild(node);
  let phase=0,elapsed=0,rings=null;
  return {
    ripple(point,small=false){
      rings??=wakes(app);
      rings.add(point,small);
    },
    tick(dt,low,strength){return rings?.update(dt,low,strength)??0;},
    reset(){rings?.reset();phase=elapsed=0;},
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
    destroy(){rings?.destroy();node.destroy();mat.destroy();normals.destroy();albedo.destroy();}
  };
}

// Up to four overlapping wakes in a single transient mesh. Clip the foam
// to the channel and each bank of the bridge, even for grazing impacts.
function wakes(app){
  const count=4,segments=32;
  const positions=new Float32Array(count*segments*2*4*3);
  const colors=new Uint8Array(positions.length/3*4);
  const triangles=[];
  for(let i=0;i<positions.length/3;i+=4)triangles.push(i,i+1,i+2,i,i+2,i+3);
  const mesh=new pc.Mesh(app.graphicsDevice);
  mesh.clear(true,false);
  mesh.setPositions(positions);
  mesh.setColors32(colors);
  mesh.setIndices(triangles);
  mesh.update();
  const foam=new pc.StandardMaterial();
  foam.useLighting=false;
  foam.emissive=new pc.Color(.79,.98,1);
  foam.opacityVertexColor=true;
  foam.opacityVertexColorChannel='a';
  foam.blendType=pc.BLEND_NORMAL;
  foam.depthWrite=false;
  foam.cull=pc.CULLFACE_NONE;
  foam.update();
  const obj=new pc.Entity('Foam');
  obj.addComponent('render',{meshInstances:[new pc.MeshInstance(mesh,foam,obj)],
    castShadows:false,receiveShadows:false});
  obj.enabled=false;
  app.root.addChild(obj);
  const slots=Array.from({length:count},()=>({life:0}));
  const circle=Array.from({length:segments},(_,i)=>{
    const a=i*Math.PI*2/segments;
    return {x:Math.cos(a),z:Math.sin(a),scale:1+.047*Math.cos(5*a)+.023*Math.sin(9*a)};
  });
  let cursor=0,n=0;
  function point(p,i,r,a){
    const s=circle[i%segments];
    positions[n*3]=Math.max(-51,Math.min(-39,p.x+s.x*r*s.scale));
    positions[n*3+1]=.067;
    positions[n*3+2]=Math.max(p.z<5?-60:15,Math.min(p.z<5?5:60,p.z+s.z*r*s.scale));
    colors[n*4+3]=a;
    n++;
  }
  function reset(){
    cursor=0;
    for(const p of slots)p.life=0;
    obj.enabled=false;
  }
  return {
    add({x,z},small){
      const duration=small?.95:2.1;
      Object.assign(slots[cursor],{x,z,small,duration,life:duration});
      cursor=(cursor+1)%count;
    },
    update(dt,low,strength){
      if(!strength){reset();return 0;}
      n=0;
      let active=0;
      const step=low?2:1;
      for(const p of slots){
        if(p.life<=0||(p.life-=dt)<=0)continue;
        active++;
        const age=1-p.life/p.duration;
        const radius=.12+(p.small?1.16:5.36)*age*(1.66-.66*age);
        for(let k=0;k<(p.small?1:2);k++){
          const r=k?radius*.72:radius,w=p.small?.061:.19+.16*age;
          for(let i=0;i<segments;i+=step){
            const a=(p.small?132:k?175:255)*Math.sqrt(1-age)*Math.min(1,strength)*(.74+.25*Math.sin(i*7+age*9));
            point(p,i,r,a);
            point(p,i+step,r,a);
            point(p,i+step,Math.max(0,r-w),0);
            point(p,i,Math.max(0,r-w),0);
          }
        }
      }
      obj.enabled=n>0;
      if(n){
        mesh.setPositions(positions);
        mesh.setColors32(colors);
        mesh.update();
        mesh.primitive[0].count=n/4*6;
      }
      return active;
    },
    reset,
    destroy(){obj.destroy();foam.destroy();}
  };
}
