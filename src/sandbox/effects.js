import * as pc from 'playcanvas';

const between = random => (a,b) => a + random() * (b-a);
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
  // Recessed luminous coils and machined bevels on the emitter.
  for(const z of [-377,-342]) {
    tube(z,z+4,63,67,edge);
    tube(z+4,z+12,67,67,black);
    tube(z+12,z+16,67,62,steel);
  }
  tube(-360,-353,63,63,mint);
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
  for(let i=0;i<7;i++){
    const z=-90+i*16;
    box(-57,50,z,20,3,8,black);
    box(-65,52,z,3,1,8,i<5?mint:orange);
  }
  // Side inlay. The 25 mark shares the shell mesh and costs no extra draw.
  box(-72,34,-30,3,25,117,black);
  box(-74,34,-30,2,21,113,0x124046);
  for(const z of [-80,-75,-70,-65])box(-76,34,z,1,12,2,mint);
  for(const z of [-4,12]){
    for(const y of [27,34,41])box(-76,y,z,1,2,11,white);
    const sign=z<0?1:-1;
    box(-76,38,z+4.5*sign,1,6,2,white);
    box(-76,30,z-4.5*sign,1,6,2,white);
  }
  for(const z of [-102,45])box(-72,34,z,3,15,5,edge);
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
  for(const z of [-28,46]){
    tube(z,z+3,30,33,edge,0,103);
    tube(z+3,z+11,33,33,black,0,103);
    tube(z+11,z+14,33,30,steel,0,103);
  }
  tube(62,66,31,31,orange,0,103);
  tube(75,80,29,26,edge,0,103);
  tube(80,80,26,0,black,0,103);
  tube(81,81,20,0,0x144654,0,103);
  tube(82,82,17,15,mint,0,103);
  for(const s of [-1,1]){
    box(10*s,103,83,4,1,1,white);
    box(0,103+10*s,83,1,4,1,white);
  }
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
  for(const z of [-86,23]){
    box(-94,0,z,4,45,8,steel);
    box(-96,0,z,3,25,3,edge);
  }
  for(let i=0;i<4;i++)box(-95,0,-64+i*21,5,27,9,petrol);
  box(-81,0,59,13,9,3,mint);
  const cell=finish('Flux cartridge');
  mount.setLocalScale(.001,.001,.001);
  let age=0,phase=0,shotAge=1,stride=0;
  return {
    reset(){ age=phase=stride=0;shotAge=1; },
    fire(){shotAge=0;},
    muzzle(){return mount.getWorldTransform().transformPoint(new pc.Vec3(0,0,-380));},
    update(dt,reload,moving,run,crouch){
      age+=dt;
      stride+=(Number(!!moving)-stride)*(1-Math.exp(-12*dt));
      phase+=dt*(2+stride*(run?12:crouch?4:8));
      // Present the initial kick even when several physics ticks ran at once.
      const kick=Math.exp(-13*shotAge)*Math.cos(shotAge*19);
      shotAge+=dt;
      const load=Math.sin(Math.PI*clamp((reload-.1)/.7));
      const bob=Math.sin(phase)*(.0015+stride*(run ? .007 : .004));
      const equip=Math.pow(1-clamp(age/.6),3);
      mount.setLocalPosition(.139+bob,-.163+.005*Math.cos(phase*2)-load*.061-equip*.36,-.416+kick*.053);
      mount.setLocalEulerAngles(5+kick*9-16*equip,9+kick*1.4,-4-load*21+kick*3);
      cell.setLocalPosition(-53*load,-103*load,36*load);
      cell.setLocalEulerAngles(0,8*load,-19*load);
    }
  };
}

// One alpha-blended dynamic mesh for smoke, incandescent gases and sparks.
// Billboard corners follow the camera; the particles stay in world space.
function plume(app,camera,settings,random) {
  const rnd=between(random);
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
  const muzzle=new pc.Vec3();
  let cursor=0,active=0,trailTime=0,trailAge=1,glow=0;
  const cap=()=>settings.low?52:max;

  function spawn(pos,color,size,expand,duration,vx,vy,vz,g=0,alpha=1,stretch=1) {
    const limit=cap();
    const particle=pool[active<limit?active++:cursor++%limit];
    Object.assign(particle,{x:pos.x,y:pos.y,z:pos.z,color,size,expand,stretch,
      duration,life:duration,vx,vy,vz,g,alpha,fresh:true});
  }
  function spray(p,kind,n) {
    const glass=kind==='glass',metal=kind==='car'||kind==='prop';
    const tint=glass?0xa2fcff:metal?0xff993d:0xffd879;
    for(let i=0;i<n;i++){
      spawn(p,i%3?tint:0xfff6cf,glass ? .066 : .038,-.024,rnd(.37,1.03),
        rnd(-11,11),rnd(1,13),rnd(-11,11),-20,.98,glass?1.8:4.4);
    }
  }
  function reset(){
    active=cursor=0;
    obj.enabled=flash.enabled=false;
    glow=trailTime=0;
    trailAge=1;
  }
  return {
    reset,
    count:()=>active,
    trail(p){
      if(!settings.effects||trailTime>0)return;
      trailTime=settings.low ? .05 : .021;
      // Blend the first few plume samples from the emitter into the centre ray.
      const pos=trailAge<.11?new pc.Vec3().lerp(muzzle,p,trailAge/.11):p;
      spawn(pos,0xc1d6d9,.062,.27,.49,0,.48,0,0,.6);
      spawn(pos,0x7dfffa,.104,-.09,.09,0,0,0);
    },
    fire(p){
      if(!settings.effects)return;
      muzzle.copy(p);trailAge=trailTime=0;
      spawn(p,0x2effee,.13,.055,.14,0,.12,0,0,.7);
      spawn(p,0xf8ffdf,.064,.04,.1,0,0,0);
    },
    contact(p,kind){
      if(!settings.effects||active>cap()*.8)return;
      if(kind==='car'||kind==='glass'||kind==='prop')spray(p,kind,settings.low?1:3);
      else spawn(p,0xd0b597,.25,.77,.72,0,.74,0,0,.49);
    },
    explode(p,count,kind){
      if(!settings.effects)return;
      const collapse=kind==='collapse',metal=kind==='car',glass=kind==='glass';
      const k=settings.effects*(settings.low ? .39 : 1);
      // Keep a single short-lived point light. Falling masonry only kicks up dust.
      if(!collapse&&!settings.low){
        glow=.27;
        flash.setPosition(p.x,p.y+1,p.z);
        flash.enabled=true;
      }
      const dust=glass?0xb9dce2:collapse?0xd2b491:0xd6c0a3;
      const steps=Math.ceil((collapse?24:16)*k);
      for(let i=0;i<steps;i++){
        const a=2*Math.PI*i/steps;
        spawn(p,dust,.48,collapse?2:1.4,.7,Math.sin(a)*10,rnd(.4,1.6),Math.cos(a)*10,0,.61);
      }
      const smoke=(collapse?28:glass?7:13)+Math.min(14,count);
      for(let i=0;i<smoke*k;i++){
        const shade=collapse||glass?dust:metal?0x3c4145:i%2?0x5d615d:0x908c86;
        spawn(p,shade,.44,settings.low?1.43:2,rnd(1.35,2.5),rnd(-3,3),rnd(1,4),rnd(-3,3),0,.73);
      }
      if(collapse)return;
      for(let i=0;i<(metal?25:19)*k;i++){
        spawn(p,i%3?0xff5616:0xffcd49,.56,1.26,rnd(.25,metal ? .94 : .63),
          rnd(-6,6),rnd(.2,7),rnd(-6,6),-6);
      }
      spawn(p,0xfff6b9,1.95,.95,.2,0,1,0);
      spray(p,kind,Math.ceil((metal?45:34)*k));
    },
    update(dt){
      if(!settings.effects){reset();return;}
      trailTime-=dt;
      trailAge+=dt;
      glow=Math.max(0,glow-dt);
      flash.enabled=glow>0&&!settings.low;
      if(flash.enabled)flash.light.intensity=glow*43*settings.effects;
      active=Math.min(active,cap());
      obj.enabled=active>0;
      if(!active)return;
      const right=camera.right, up=camera.up;
      let n=0;
      for(let index=0;index<active;){
        const p=pool[index];
        const elapsed=p.fresh?Math.min(dt,.035):dt;
        p.fresh=false;
        if((p.life-=elapsed)<=0){
          // Keep the live prefix dense and recycle the last slot.
          pool[index]=pool[--active];pool[active]=p;
          continue;
        }
        index++;
        p.vy+=elapsed*p.g;
        p.x+=elapsed*p.vx;p.y+=elapsed*p.vy;p.z+=elapsed*p.vz;
        const t=p.life/p.duration,r=p.size+p.expand*(1-t);
        let cos=1,sin=0;
        if(p.stretch!==1){
          const x=p.vx*right.x+p.vy*right.y+p.vz*right.z;
          const y=p.vx*up.x+p.vy*up.y+p.vz*up.z;
          const length=Math.hypot(x,y)||1;
          cos=y/length;sin=x/length;
        }
        const alpha=255*p.alpha*Math.sqrt(t);
        for(let i=0;i<4;i++){
          const u=(i===0||i===3)?-r:r,v=(i<2?-r:r)*p.stretch;
          const a=cos*u+sin*v,b=-sin*u+cos*v;
          positions[n*3]=p.x+right.x*a+up.x*b;
          positions[n*3+1]=p.y+right.y*a+up.y*b;
          positions[n*3+2]=p.z+right.z*a+up.z*b;
          colors[n*4]=p.color>>16;
          colors[n*4+1]=p.color>>8;
          colors[n*4+2]=p.color;
          colors[n*4+3]=alpha;
          n++;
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
  const voices=new Set();
  // Audio randomness must never consume the seeded gameplay or particle streams.
  const rnd=between(Math.random);
  let ctx,master,noise,paused=false,nextImpact=0,volume;
  function voice(type,freq,end,duration,level,delay=0,point=null) {
    if(!ctx||paused||settings.volume===0||voices.size>=(settings.low?12:24))return;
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
    voices.add(source);
    source.onended=()=>{voices.delete(source);source.disconnect();envelope.disconnect();};
    source.start(time);source.stop(time+duration);
  }
  return {
    unlock(){
      if(!window.AudioContext)return;
      if(!ctx){
        ctx=new AudioContext();
        master=ctx.createGain();master.gain.value=volume=paused?0:settings.volume;
        master.connect(ctx.createDynamicsCompressor()).connect(ctx.destination);
        noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);
        const data=noise.getChannelData(0);
        for(let i=0;i<data.length;i++)data[i]=rnd(-1,1);
        const wind=ctx.createBufferSource();wind.buffer=noise;wind.loop=true;
        const breeze=ctx.createBiquadFilter();breeze.frequency.value=320;
        const level=ctx.createGain();level.gain.value=.09;
        wind.connect(breeze).connect(level).connect(master);wind.start();
      }
      if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{});
    },
    reset(){
      nextImpact=0;
      for(const source of voices)source.stop();
      voices.clear();
    },
    pause(on){
      paused=on;
      if(ctx)master.gain.setTargetAtTime(volume=on?0:settings.volume,ctx.currentTime,.025);
    },
    update(){
      if(ctx&&volume!==settings.volume&&!paused)
        master.gain.setTargetAtTime(volume=settings.volume,ctx.currentTime,.025);
    },
    step(){voice('noise',rnd(480,660),100,.17,.27);},
    fire(){
      voice('sine',1350,130,.16,.27);
      voice('triangle',310,37,.38,.59);
      voice('noise',3300,130,.55,.72);
    },
    load(){voice('noise',4300,860,.16,.29);voice('sine',400,820,.17,.08,.04);},
    collide(p,kind){
      if(!ctx||ctx.currentTime<nextImpact)return;
      nextImpact=ctx.currentTime+.075;
      if(kind==='glass')voice('sine',rnd(2100,3000),1900,.18,.1,0,p);
      else if(kind==='car'||kind==='prop')voice('triangle',430,148,.32,.18,0,p);
      voice('noise',rnd(400,1400),110,.21,.4,0,p);
    },
    explode(p,count,kind){
      if(kind==='collapse'){
        voice('noise',760,78,2.5,.98,0,p);
        for(let i=0;i<4;i++)voice('noise',rnd(250,1200),70,.54,.58,i*.17,p);
        return;
      }
      voice('sine',100,23,1.25,.96,0,p);
      voice('noise',4600,145,1.82,1.1,0,p);
      if(kind==='glass'){
        for(const hz of [1700,2250,3050])
          voice('sine',hz,hz*.9,.36,.13,rnd(.04,.29),p);
      }else if(kind==='car'||kind==='prop'){
        voice('triangle',370,95,.55,.4,.19,p);
        voice('noise',3800,640,.46,.35,.33,p);
      }
      if(count>5)voice('noise',700,65,2.4,.82,.28,p);
      for(let i=0;i<Math.min(settings.low?3:8,count);i++){
        voice('noise',rnd(900,6700),300,rnd(.1,.35),.33,rnd(.09,.98),p);
      }
    }
  };
}

export function createEffects(app,camera,settings,random=Math.random){
  const weapon=instrument(app,camera);
  const fx=plume(app,camera,settings,random);
  const audio=soundscape(camera,settings);
  let previous=0,step=0;
  return {
    update(dt,{reload,moving,run=false,crouch=false}){
      if(previous>.2&&reload<=.2)audio.load();
      previous=reload;
      step-=dt;
      if(moving&&step<=0){
        audio.step();
        step=run ? .25 : crouch ? .49 : .34;
      }
      weapon.update(dt,reload,moving,run,crouch);
      fx.update(dt);
      audio.update();
    },
    activeParticles:fx.count,
    fire(){weapon.fire();fx.fire(weapon.muzzle());audio.fire();},
    trail:fx.trail,
    explode(p,count,kind='wall'){fx.explode(p,count,kind);audio.explode(p,count,kind);},
    reset(){previous=step=0;fx.reset();weapon.reset();audio.reset();},
    unlock:audio.unlock,
    pause:audio.pause,
    collide(p,kind='wall'){fx.contact(p,kind);audio.collide(p,kind);}
  };
}
