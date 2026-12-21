import * as pc from 'playcanvas';

const rnd = (a,b) => a + Math.random() * (b-a);
const clamp = x => Math.min(1, Math.max(0,x));
const rgb = hex => [hex >> 16, (hex >> 8) & 255, hex & 255];

// The two moving pieces are independent meshes. Bake the work lights into
// their vertex colours so the instrument remains readable facing the sun.
function instrument(app, camera) {
  const layer = new pc.Layer({name:'Launcher', clearDepthBuffer:true});
  app.scene.layers.pushOpaque(layer);
  camera.camera.layers = [...camera.camera.layers, layer.id];
  const mount = new pc.Entity('Impulse projector');
  camera.addChild(mount);
  const mat = new pc.StandardMaterial();
  mat.useLighting = false;
  mat.useFog = false;
  mat.diffuse.set(0,0,0);
  mat.emissive = new pc.Color(1,1,1);
  mat.emissiveVertexColor = true;
  mat.cull = pc.CULLFACE_NONE;
  mat.update();

  const black=0x14212b, steel=0x506776, edge=0xaac2c7, orange=0xff6020,
        white=0xf6e6c4, petrol=0x127977, mint=0x56fff4;
  const xyz=[], rgba=[], indices=[];
  function quad(p,q,r,s,color,lum=1) {
    const n=xyz.length/3;
    const [a,b,c]=rgb(color).map(v=>Math.min(255,Math.round(v*lum)));
    for(const v of [p,q,r,s]) {
      xyz.push(...v);
      rgba.push(a,b,c,255);
    }
    indices.push(n,n+1,n+2,n,n+2,n+3);
  }
  function finish(name) {
    const mesh=new pc.Mesh(app.graphicsDevice);
    mesh.setPositions(new Float32Array(xyz));
    mesh.setColors32(new Uint8Array(rgba));
    mesh.setIndices(new Uint16Array(indices));
    mesh.update();
    const obj=new pc.Entity(name);
    mount.addChild(obj);
    obj.addComponent('render',{meshInstances:[new pc.MeshInstance(mesh,mat,obj)],
      layers:[layer.id],castShadows:false,receiveShadows:false});
    xyz.length=rgba.length=indices.length=0;
    return obj;
  }
  // Local dimensions in millimetres. The barrel faces negative Z.
  function tube(z0,z1,r0,r1,color,x=0,y=0) {
    const step=Math.PI/12;
    for(let i=0;i<24;i++) {
      const a=step*(i-.5), b=a+step;
      const at=(angle,r,z)=>[x+Math.cos(angle)*r,y+Math.sin(angle)*r,z];
      const light=.76+.29*Math.sin(i*step)-.15*Math.cos(i*step);
      quad(at(a,r0,z0),at(b,r0,z0),at(b,r1,z1),at(a,r1,z1),color,
        z0===z1 ? .84 : light);
    }
  }
  function box(x,y,z,w,h,d,color) {
    const l=x-w/2,r=x+w/2,t=y+h/2,b=y-h/2,f=z-d/2,n=z+d/2;
    const A=[l,t,n],B=[r,t,n],C=[r,b,n],D=[l,b,n];
    const E=[l,t,f],F=[r,t,f],G=[r,b,f],H=[l,b,f];
    quad(A,B,C,D,color,.83); quad(E,F,G,H,color,.61);
    quad(A,D,H,E,color,.92); quad(B,C,G,F,color,.56);
    quad(A,B,F,E,color,1.08); quad(D,C,G,H,color,.48);
  }
  tube(-380,180,48,58,black);
  tube(-381,-320,62,62,steel);
  tube(-320,-320,62,48,black);
  tube(-316,-200,55,55,orange);
  for(let i=0;i<4;i++){
    const z=-309+i*23;
    tube(z,z+9,58,58,black);
    tube(z+9,z+9,58,48,steel);
  }
  tube(-204,-193,56,68,steel);
  tube(-193,108,68,68,orange);
  tube(-191,-169,70,70,white);
  tube(-169,-169,70,68,black);
  tube(108,116,68,61,black);
  tube(116,180,61,61,petrol);
  for(const z of [-144,80,156]) {
    tube(z,z+6,68,73,edge);
    tube(z+6,z+23,73,73,black);
    tube(z+23,z+26,73,65,steel);
  }
  tube(180,180,64,0,black);
  box(-51,31,-23,33,32,179,black);
  box(-56,34,-29,31,30,164,petrol);
  for(let i=0;i<7;i++) box(-57,50,-90+i*16,20,3,8,black);
  box(0,66,-32,37,12,314,steel);
  for(let i=0;i<14;i++) box(0,75,-184+21*i,44,9,13,black);
  // Front sight and luminous ranging posts.
  box(0,57,-350,48,19,40,black);
  for(const x of [-17,17]){
    box(x,80,-350,10,34,31,steel);
    box(x,90,-333,6,9,4,mint);
  }
  box(0,79,-344,6,23,10,orange);
  box(0,84,26,49,20,89,black);
  tube(-30,75,30,30,petrol,0,103);
  tube(75,75,30,0,black,0,103);
  tube(75,80,29,26,edge,0,103);
  tube(80,80,26,0,black,0,103);
  tube(81,81,20,0,0x144654,0,103);
  tube(82,82,17,15,mint,0,103);
  box(0,103,83,11,2,1,mint);
  box(0,103,83,2,11,1,mint);
  for(let i=0;i<3;i++) box(-40+i*10,51,28,6,4,51,white);
  finish('Shell and optics');
  box(-69,0,-32,35,48,157,black);
  box(-78,0,-29,31,44,145,white);
  box(-84,21,-23,19,6,115,steel);
  for(let i=0;i<5;i++) box(-85,25,-69+i*22,14,4,12,mint);
  box(-79,1,43,33,47,24,orange);
  box(-80,0,56,21,29,4,black);
  const cell=finish('Flux cartridge');
  mount.setLocalScale(.001,.001,.001);
  let age=0,phase=0;
  return {
    reset(){ age=phase=0; },
    update(dt,reload,moving){
      age+=dt;
      phase+=dt*(moving?10:2);
      const kick=Math.pow(reload,12), load=Math.sin(Math.PI*clamp((reload-.1)/.7));
      const bob=Math.sin(phase)*(moving ? .006 : .0015);
      const equip=Math.pow(1-clamp(age/.6),3);
      mount.setLocalPosition(.139+bob,-.163+.004*Math.cos(phase*2)-load*.074-equip*.36,-.416+kick*.066);
      mount.setLocalEulerAngles(5+kick*11-16*equip,9,-4-load*25);
      cell.setLocalPosition(-39*load,-150*load,38*load);
    }
  };
}

// One alpha-blended dynamic mesh for smoke, incandescent gases and sparks.
// Billboard corners follow the camera; the particles stay in world space.
function plume(app,camera,settings) {
  const max=140;
  const pool=Array.from({length:max},()=>({life:0}));
  const positions=new Float32Array(max*12), colors=new Uint8Array(max*16);
  const uv=[], idx=[];
  for(let i=0;i<max;i++){
    uv.push(0,0,1,0,1,1,0,1);
    const j=i*4;idx.push(j,j+1,j+2,j,j+2,j+3);
  }
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=64;
  const context=canvas.getContext('2d');
  const fade=context.createRadialGradient(32,32,0,32,32,32);
  fade.addColorStop(0,'#fff');fade.addColorStop(.52,'#ffffffc0');fade.addColorStop(1,'#ffffff00');
  context.fillStyle=fade;context.fillRect(0,0,64,64);
  const texture=new pc.Texture(app.graphicsDevice,{width:64,height:64});
  texture.setSource(canvas);
  const material=new pc.StandardMaterial();
  material.diffuse.set(0,0,0);
  material.useLighting=false;material.emissiveVertexColor=true;
  material.emissive=new pc.Color(1,1,1);
  material.opacityMap=texture;material.opacityMapChannel='a';
  material.opacityVertexColor=true;material.opacityVertexColorChannel='a';
  material.blendType=pc.BLEND_NORMAL;material.depthWrite=false;material.cull=pc.CULLFACE_NONE;
  material.update();
  const mesh=new pc.Mesh(app.graphicsDevice);
  mesh.clear(true,false);
  mesh.setPositions(positions);mesh.setColors32(colors);mesh.setUvs(0,uv);mesh.setIndices(idx);
  mesh.update();
  const obj=new pc.Entity('Plume');
  app.root.addChild(obj);
  const instance=new pc.MeshInstance(mesh,material,obj);
  instance.cull=false;
  obj.addComponent('render',{meshInstances:[instance],castShadows:false,receiveShadows:false});
  obj.enabled=false;
  const flash=new pc.Entity('Flash');
  app.root.addChild(flash);
  flash.addComponent('light',{type:'omni',color:new pc.Color(1,.48,.16),range:11,intensity:0});
  flash.enabled=false;
  let cursor=0,trailTime=0,glow=0;
  const cap=()=>settings.low?52:max;
  function spawn(pos,color,size,expand,duration,vx,vy,vz,g=0,alpha=1) {
    const particle=pool[cursor++%cap()];
    Object.assign(particle,{x:pos.x,y:pos.y,z:pos.z,color:rgb(color),size,expand,
      duration,life:duration,vx,vy,vz,g,alpha});
  }
  return {
    reset(){for(const p of pool)p.life=0;obj.enabled=flash.enabled=false;glow=trailTime=0;},
    trail(p){
      if(!settings.effects||trailTime>0)return;
      trailTime=settings.low ? .05 : .021;
      spawn(p,0xdde1d9,.08,.31,.5,0,.48,0,0,.67);
      spawn(p,0xff9f29,.17,-.1,.09,0,0,0);
    },
    fire(){
      if(!settings.effects)return;
      const p=camera.getWorldTransform().transformPoint(new pc.Vec3(.075,-.095,-.82));
      spawn(p,0xffbd52,.09,.06,.1,0,.35,0);
      spawn(p,0xffefa4,.052,0,.08,0,0,0);
    },
    explode(p,count){
      if(!settings.effects)return;
      const k=settings.effects*(settings.low ? .39 : 1);
      glow=.27;flash.setPosition(p.x,p.y+1,p.z);flash.enabled=true;
      for(let i=0;i<16*k;i++){
        const a=2*Math.PI*i/(16*k);
        spawn(p,0xcdb498,.7,1.9,.65,Math.sin(a)*10,1,Math.cos(a)*10,0,.65);
      }
      for(let i=0;i<(15+Math.min(16,count))*k;i++){
        spawn(p,i%2?0x56595e:0x948577,.72,2.25,rnd(1.4,2.7),
          rnd(-3,3),rnd(1,4),rnd(-3,3),0,.86);
      }
      for(let i=0;i<30*k;i++){
        spawn(p,i%3?0xff6013:0xffc239,1.12,1.6,rnd(.27,.85),rnd(-6,6),rnd(.2,7),rnd(-6,6));
      }
      spawn(p,0xfff6b9,3,1,.22,0,1,0);
      for(let i=0;i<42*k;i++){
        spawn(p,0xffc44f,.116,-.09,rnd(.5,1.3),rnd(-11,11),rnd(1,13),rnd(-11,11),-20);
      }
    },
    update(dt){
      trailTime-=dt;
      glow=Math.max(0,glow-dt);
      flash.enabled=glow>0;
      flash.light.intensity=glow*43*settings.effects;
      const right=camera.right, up=camera.up;
      let n=0;
      colors.fill(0);
      for(const p of pool){
        if(p.life<=0||(p.life-=dt)<=0)continue;
        p.vy+=dt*p.g;
        p.x+=dt*p.vx;p.y+=dt*p.vy;p.z+=dt*p.vz;
        const t=p.life/p.duration,r=p.size+p.expand*(1-t);
        for(let i=0;i<4;i++){
          const a=(i===0||i===3)?-r:r,b=i<2?-r:r;
          positions[n*3]=p.x+right.x*a+up.x*b;
          positions[n*3+1]=p.y+right.y*a+up.y*b;
          positions[n*3+2]=p.z+right.z*a+up.z*b;
          colors.set(p.color,n*4);colors[n*4+3]=255*p.alpha*Math.sqrt(t);n++;
        }
      }
      obj.enabled=n>0;
      if(n){
        mesh.setPositions(positions);mesh.setColors32(colors);
        mesh.update(pc.PRIMITIVE_TRIANGLES,false);
        mesh.primitive[0].count=n*1.5;
      }
    }
  };
}

function soundscape(camera,settings) {
  let ctx,master,noise,paused=false,nextImpact=0;
  function voice(type,freq,end,duration,level,delay=0,point=null) {
    if(!ctx||paused||settings.volume===0)return;
    const time=ctx.currentTime+delay;
    const envelope=ctx.createGain();
    envelope.gain.setValueAtTime(.0001,time);
    envelope.gain.exponentialRampToValueAtTime(level,time+.006);
    envelope.gain.exponentialRampToValueAtTime(.0001,time+duration);
    if(point) {
      const delta=new pc.Vec3().sub2(point,camera.getPosition());
      const pan=ctx.createStereoPanner();
      pan.pan.value=Math.max(-1,Math.min(1,delta.dot(camera.right)/(delta.length()+.01)));
      const attenuator=ctx.createGain();
      attenuator.gain.value=1/(1+delta.length()*.038);
      envelope.connect(attenuator).connect(pan).connect(master);
    } else envelope.connect(master);
    let source,pitch;
    if(type==='noise') {
      source=ctx.createBufferSource();source.buffer=noise;
      const filter=ctx.createBiquadFilter();
      pitch=filter.frequency;filter.type='lowpass';
      source.connect(filter).connect(envelope);
    } else {
      source=ctx.createOscillator();source.type=type;
      pitch=source.frequency;source.connect(envelope);
    }
    pitch.setValueAtTime(freq,time);pitch.exponentialRampToValueAtTime(end,time+duration);
    source.start(time);source.stop(time+duration);
  }
  return {
    unlock(){
      if(!window.AudioContext)return;
      if(!ctx){
        ctx=new AudioContext();
        master=ctx.createGain();master.gain.value=settings.volume;
        master.connect(ctx.createDynamicsCompressor()).connect(ctx.destination);
        noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);
        const data=noise.getChannelData(0);
        for(let i=0;i<data.length;i++)data[i]=rnd(-1,1);
        const wind=ctx.createBufferSource();wind.buffer=noise;wind.loop=true;
        const breeze=ctx.createBiquadFilter();breeze.frequency.value=320;
        const level=ctx.createGain();level.gain.value=.09;
        wind.connect(breeze).connect(level).connect(master);wind.start();
      }
      if(ctx.state==='suspended')ctx.resume();
    },
    pause(on){paused=on;if(ctx)master.gain.setTargetAtTime(on?0:settings.volume,ctx.currentTime,.025);},
    update(){if(ctx&&master.gain.value!==settings.volume&&!paused)master.gain.value=settings.volume;},
    step(){voice('noise',rnd(480,660),100,.17,.27);},
    fire(){
      voice('triangle',310,37,.38,.59);
      voice('noise',3300,130,.55,.72);
    },
    load(){voice('noise',4300,860,.16,.29);voice('sine',400,820,.17,.08,.04);},
    collide(p){
      if(!ctx||ctx.currentTime<nextImpact)return;
      nextImpact=ctx.currentTime+.075;
      voice('noise',rnd(400,1400),110,.21,.4,0,p);
    },
    explode(p,count){
      voice('sine',100,23,1.25,.96,0,p);
      voice('noise',4600,145,1.82,1.1,0,p);
      if(count>5)voice('noise',700,65,2.4,.82,.28,p);
      for(let i=0;i<Math.min(12,count);i++){
        voice('noise',rnd(900,6700),300,rnd(.1,.35),.33,rnd(.09,.98),p);
      }
    }
  };
}

export function createEffects(app,camera,settings){
  const weapon=instrument(app,camera);
  const fx=plume(app,camera,settings);
  const audio=soundscape(camera,settings);
  let previous=0, step=0;
  return {
    update(dt,{reload,moving}){
      if(previous>.2&&reload<=.2)audio.load();
      previous=reload;
      step-=dt;
      if(moving&&step<=0){audio.step();step=.34;}
      weapon.update(dt,reload,moving);
      fx.update(dt);
      audio.update();
    },
    fire(){fx.fire();audio.fire();},
    trail:fx.trail,
    explode(p,count){fx.explode(p,count);audio.explode(p,count);},
    reset(){previous=step=0;fx.reset();weapon.reset();},
    unlock:audio.unlock, pause:audio.pause, collide:audio.collide
  };
}
