import {surfaceAt,splashRim} from './city.js';
import {soundscape} from './audio.js';
import * as pc from 'playcanvas';

const between = random => (a,b) => a + random() * (b-a);
const clamp = x => Math.min(1, Math.max(0,x));
const rgb = hex => [hex >> 16, (hex >> 8) & 255, hex & 255];

// The two moving pieces are independent meshes. Bake the work lights into
// their vertex colours so the instrument remains readable facing the sun.
function instrument(app,camera,settings) {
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
    for(const v of s?[p,q,r,s]:[p,q,r]) {
      xyz.push(...v);
      rgba.push(a,b,c,255);
    }
    indices.push(n,n+1,n+2);
    if(s)indices.push(n,n+2,n+3);
  }
  function finish(name,world=false) {
    const mesh=new pc.Mesh(app.graphicsDevice);
    mesh.setPositions(new Float32Array(xyz));
    mesh.setColors32(new Uint8Array(rgba));
    mesh.setIndices(new Uint16Array(indices));
    mesh.update();
    const obj=new pc.Entity(name);
    (world?app.root:mount).addChild(obj);
    obj.addComponent('render',{meshInstances:[new pc.MeshInstance(mesh,mat,obj)],
      layers:[world?pc.LAYERID_WORLD:layer.id],castShadows:false,receiveShadows:false});
    xyz.length=rgba.length=indices.length=0;
    return obj;
  }
  // Local dimensions in millimetres. The barrel faces negative Z.
  function tube(z0,z1,r0,r1,color,x=0,y=0,segments=24) {
    // One vertex per rim and angle. Adjacent faces share their light
    // gradient, but distinct materials keep sharp boundaries at each seam.
    const [red,green,blue]=rgb(color);
    const base=xyz.length/3,cap=!r0||!r1;
    const stride=cap?1:2,center=base+segments;
    const flat=z0===z1;
    const vertex=(px,py,pz,light,glint)=>{
      xyz.push(px,py,pz);
      const byte=v=>Math.min(255,Math.round(v*light+glint));
      rgba.push(byte(red),byte(green),byte(blue),255);
    };
    for(let i=0;i<segments;i++){
      const a=Math.PI*2*(i-.5)/segments,dx=Math.cos(a),dy=Math.sin(a);
      const shine=Math.max(0,.80*dy-.60*dx);
      const enamel=color===petrol||color===orange;
      const light=flat ? .68+dy*.17:.62+.31*dy-.18*dx;
      const glint=flat||color===mint?0:(enamel?68:color===steel?52:22)*shine**32;
      if(r0)vertex(x+dx*r0,y+dy*r0,z0,light,glint);
      if(r1)vertex(x+dx*r1,y+dy*r1,z1,light,glint);
      const j=base+i*stride,k=base+((i+1)%segments)*stride;
      if(cap)indices.push(j,k,center);
      else indices.push(j,k,k+1,j,k+1,j+1);
    }
    if(cap)vertex(x,y,r0?z1:z0,.74,0);
  }
  function box(x,y,z,w,h,d,color) {
    const l=x-w/2,r=x+w/2,t=y+h/2,b=y-h/2,f=z-d/2,n=z+d/2;
    const A=[l,t,n],B=[r,t,n],C=[r,b,n],D=[l,b,n];
    const E=[l,t,f],F=[r,t,f],G=[r,b,f],H=[l,b,f];
    quad(A,B,C,D,color,.83); quad(E,F,G,H,color,.61);
    quad(A,D,H,E,color,.92); quad(B,C,G,F,color,.56);
    quad(A,B,F,E,color,1.08); quad(D,C,G,H,color,.48);
  }
  tube(-380,180,48,58,black,0,0,12);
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
    tube(z+9,z+9,58,54,steel);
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
  // Recessed aft badge. The concentric lips catch skylight above
  // the deep inset so the back stays readable even in focus mode.
  tube(182,186,67,60,steel);
  tube(186,186,60,54,black);
  tube(186,181,54,50,0x30444f);
  tube(181,181,50,47,orange);
  tube(181,178,47,44,black);
  tube(178,178,44,0,0x122e39);
  for(const side of [-1,1]){
    box(side*18,16,179,13,4,2,white);
    box(side*9,5,179,4,22,2,white);
  }
  box(0,15,179,19,5,2,mint);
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

  for(const z of [-28,46]){
    tube(z,z+3,30,33,edge,0,103);
    tube(z+3,z+11,33,33,black,0,103);
    tube(z+11,z+14,33,30,steel,0,103);
  }
  tube(62,66,31,31,orange,0,103);
  tube(75,80,29,26,edge,0,103);
  tube(80,80,26,0,black,0,103);
  tube(81,81,20,0,0x0c3140,0,103);
  tube(81.4,81.4,3,0,0x99dae8,-10,113,10);
  tube(82,82,17,15,mint,0,103);
  for(const s of [-1,1]){
    box(10*s,103,83,4,1,1,white);
    box(0,103+10*s,83,1,4,1,white);
  }
  box(0,103,83,11,2,1,mint);
  box(0,103,83,2,11,1,mint);
  for(let i=0;i<3;i++) box(-40+i*10,51,28,6,4,51,white);
  // Left support arm, layered glove and wrist display. Attached to the shell,
  // so the wrist follows both kickback and the roll for cartridge replacement.
  const cloth=0x234653, rubber=0x141e27;
  function cuff(a,b,r,s,color){
    const ring=(p,r,t)=>[p[0]+r*Math.cos(t),p[1]+r*Math.sin(t)*.72,p[2]+r*Math.sin(t)*.69];
    for(let i=0;i<16;i++){
      const t=i*Math.PI/8,u=t+Math.PI/8;
      quad(ring(a,r,t),ring(b,s,t),ring(b,s,u),ring(a,r,u),color,.78+.26*Math.sin(t));
    }
  }
  const line=t=>[-184+117*t,-228+160*t,-108-141*t];
  for(const [a,b,r,s,c] of [
    [0,.52,53,41,cloth],[.52,.55,42,44,petrol],[.55,.62,44,40,cloth],
    [.62,.65,40,43,black],[.65,.69,43,43,orange],[.69,.72,43,42,black],
    [.72,.78,42,36,steel],[.78,.86,37,33,rubber],[.86,1,33,35,cloth]
  ])cuff(line(a),line(b),r,s,c);
  box(-121,-101,-189,36,12,30,rubber);
  box(-121,-94,-189,30,3,23,petrol);
  box(-121,-92,-189,23,2,3,mint);
  tube(-298,-188,42,39,rubber,-39,-63,16);
  tube(-188,-188,39,0,black,-39,-63,16);
  for(let i=0;i<4;i++){
    const z=-282+i*25;
    tube(z,z+21,19,19,cloth,-57,-46,12);
    tube(z+21,z+21,19,0,black,-57,-46,12);
    box(-73,-41,z+11,10,20,17,steel);
    box(-78,-41,z+11,3,6,15,rubber);
  }
  tube(-252,-199,13,19,rubber,-64,-23,12);
  tube(-199,-199,19,0,cloth,-64,-23,12);
  box(-79,-20,-225,7,14,42,petrol);
  for(let i=0;i<3;i++)box(-83,-19,-241+9*i,2,9,3,mint);

  // Vent lips, ceramic seam lines and fasteners, batched with the shell.
  for(let i=0;i<6;i++){
    box(-37,57,-122+28*i,13,4,20,black);
    box(-39,60,-122+28*i,7,2,15,edge);
  }
  for(const z of [-161,64,124]){
    box(-63,27,z,9,19,9,steel);
    box(-68,27,z,2,7,7,black);
    box(-69,27,z,1,2,6,edge);
  }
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
  // Reuse the unlit vertex palette but depth-test against the world. Keep
  // these nodes outside the view model, so a turn never steers a flying pulse.
  const bolts=[];
  function acquirePulse(){
    const free=bolts.find(node=>!node.enabled);
    if(free){free.enabled=true;return free;}
    const ice=0xedffff;
    const sides=8;
    tube(-130,-45,0,46,ice,0,0,sides);
    tube(-45,22,46,51,petrol,0,0,sides);
    tube(22,38,51,60,mint,0,0,sides);
    tube(38,44,60,44,black,0,0,sides);
    tube(44,60,44,48,orange,0,0,sides);
    tube(60,68,48,22,mint,0,0,sides);
    tube(68,144,22,0,ice,0,0,sides);
    // Four swept, luminous prongs visible from behind in slow motion.
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2+Math.PI/4;
      const point=(radius,z,offset=0)=>[radius*Math.cos(a+offset),radius*Math.sin(a+offset),z];
      quad(point(34,-40),point(88,35),point(97,94),point(38,47),petrol);
      quad(point(87,35),point(96,94),point(96,94,.25),point(87,35,.25),mint);
      quad(point(34,-40,.25),point(88,35,.25),point(97,94,.25),point(38,47,.25),orange);
      quad(point(97,94),point(97,94,.25),point(38,47,.25),point(38,47),mint);
    }
    const node=finish('Pulso 25',true);
    node.setLocalScale(.001,.001,.001);
    bolts.push(node);
    return node;
  }
  mount.setLocalScale(.001,.001,.001);
  let age=0,phase=0,shotAge=1,stride=0;
  return {
    reset(){ age=phase=stride=0;shotAge=1; },
    acquirePulse,
    fire(){shotAge=0;},
    muzzle(){return mount.getWorldTransform().transformPoint(new pc.Vec3(0,0,-380));},
    update(dt,reload,pace,run,crouch,focus){
      age+=dt;
      stride+=(pace-stride)*(1-Math.exp(-12*dt));
      phase+=dt*(2+stride*(run?12:crouch?4:8));
      // Present the initial kick even when several physics ticks ran at once.
      const motion=settings.steadyView?0:1;
      const kick=motion*Math.exp(-13*shotAge)*Math.cos(shotAge*19);
      shotAge+=dt;
      const load=Math.sin(Math.PI*clamp((reload-.1)/.7));
      const roll=motion*load;
      const bob=motion*Math.sin(phase)*(.0015+stride*(run ? .007 : .004));
      const equip=motion*Math.pow(1-clamp(age/.6),3);
      // Frame the optic below the reticle in portrait. Move the whole
      // instrument, including the visual emitter, without scaling the arm.
      const narrow=clamp((1.12-camera.camera.aspectRatio)/.63);
      const side=.139-.060*focus-narrow*(.087-.026*focus);
      const drop=.163-.034*focus+narrow*.040;
      mount.setLocalPosition(side+bob*(1-.6*focus),-drop+motion*.005*Math.cos(phase*2)-roll*.061-equip*.36,
        -.416-.075*focus+kick*.053-.084*narrow);
      // Keep the focused reticle and the first metres of flight visible.
      // The cartridge still kicks back, but the sights rise less under zoom.
      mount.setLocalEulerAngles(5+kick*(9-6*focus)-16*equip,9-5*narrow+kick*(1.4-3*focus),-4-roll*21+kick*3);
      cell.setLocalPosition(-53*load,-103*load,36*load);
      cell.setLocalEulerAngles(0,8*load,-19*load);
    }
  };
}

// Four procedural tiles. Noise is anchored to each sprite so the silhouette
// remains stable while it rolls. No image requests or per-frame canvas work.
function makeAtlas(device){
  const canvas=document.createElement('canvas');
  const size=128;
  canvas.width=canvas.height=2*size;
  const ctx=canvas.getContext('2d'),image=ctx.createImageData(2*size,2*size);
  const noise=new Float32Array(64*64);
  let seed=168;
  for(let i=0;i<noise.length;i++)noise[i]=((seed=Math.imul(seed,16807)>>>0)/4294967296);
  const at=(x,y)=>noise[(x&63)+64*(y&63)];
  const lerp=(a,b,t)=>a+(b-a)*t*t*(3-2*t);
  function field(x,y){
    const i=Math.floor(x),j=Math.floor(y);
    return lerp(lerp(at(i,j),at(i+1,j),x-i),lerp(at(i,j+1),at(i+1,j+1),x-i),y-j);
  }
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const x=i/64-1,y=j/64-1,r=Math.hypot(x,y);
    const u=x*3.1+13,v=y*3.1+23;
    const n=.46*field(u,v)+.28*field(2*u,2*v)+.17*field(4*u,4*v)+.09*field(8*u,8*v);
    const edge=clamp((.97-r)*6),cloud=clamp((1.02-r)*1.18+(n-.52)*2.5);
    const masks=[
      cloud*edge*(.55+.62*n),
      edge*clamp(1.56-r*2.24+(n-.49)*5.6),
      clamp(1-r)**2,
      edge*Math.exp(-(((r-.806-.043*n)*24)**2))*(.36+n)
    ];
    for(let tile=0;tile<4;tile++){
      const offset=4*(i+(tile%2)*size+(j+(tile>>1)*size)*size*2);
      // Light and dark lobes reveal the rolling silhouette even against concrete.
      const shade=tile===0?clamp(.04+1.34*n-.27*y-.13*x):tile===1 ? .54+.46*cloud:1;
      image.data[offset]=image.data[offset+1]=image.data[offset+2]=255*shade;
      if(tile===1){
        // Filaments of hot gas between darker curling lobes. Use the same
        // noise field as the opacity mask so edges don't glow through gaps.
        const ridge=clamp(1-Math.abs(n-.56)*8);
        image.data[offset]=255*clamp(shade+.17*ridge);
        // A pale centre, hot filaments and cooler lobes share one mask.
        const core=clamp(1.25-2.1*r+.85*(n-.5));
        image.data[offset+1]=255*clamp(.2+ridge*.64+.08*cloud+.72*core);
        image.data[offset+2]=255*clamp(ridge*cloud+.96*core);
      }
      image.data[offset+3]=255*masks[tile];
    }
  }
  ctx.putImageData(image,0,0);
  const tex=new pc.Texture(device,{width:2*size,height:2*size,mipmaps:false,
    minFilter:pc.FILTER_LINEAR,magFilter:pc.FILTER_LINEAR,flipY:false});
  tex.setSource(canvas);
  return tex;
}

// One alpha-blended dynamic mesh for smoke, incandescent gases and sparks.
// Billboard corners follow the camera; the particles stay in world space.
function plume(app,camera,settings,random) {
  const rnd=between(random);
  const max=140;
  const pool=Array.from({length:max},()=>({life:0}));
  // Alpha blending needs depth order even after expired slots are swapped.
  // Sort references only. Keep the pool and eviction order independent.
  const draw=[];
  // Shared by all plumes. Decay even while a burst is behind the player.
  // Keep draw order separate from gameplay and from the live pool.
  const pulse={x:0,y:0,z:0,life:0};
  let submitted=0;
  const farFirst=(a,b)=>b.depth-a.depth;
  const positions=new Float32Array(max*12), colors=new Uint8Array(max*16);
  const uv=new Float32Array(max*8), idx=[];
  for(let i=0;i<max;i++){
    const j=i*4;idx.push(j,j+1,j+2,j,j+2,j+3);
  }
  const texture=makeAtlas(app.graphicsDevice);
  const material=new pc.StandardMaterial();
  material.diffuse.set(0,0,0);
  material.useLighting=false;material.emissiveVertexColor=true;
  material.emissive=new pc.Color(1,1,1);
  material.emissiveMap=texture;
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
  let cursor=0,active=0,glow=0,settled=0,peakDust=0;
  const cap=()=>settings.particleLimit??(settings.low?52:settings.profile==='medium'?92:max);

  function spawn(pos,color,size,expand,duration,vx,vy,vz,g=0,alpha=1,stretch=1,tile=0) {
    const limit=Math.min(max,cap());
    const particle=pool[active<limit?active++:cursor++%limit];
    Object.assign(particle,{x:pos.x,y:pos.y,z:pos.z,color,size,expand,stretch,
      tile,angle:rnd(0,6.28),spin:rnd(-1.52,1.52),duration,life:duration,vx,vy,vz,g,alpha,fresh:true,
      column:false,jet:false,ember:false,leaf:false});
    return particle;
  }
  function spray(p,kind,n) {
    const glass=kind==='glass',metal=kind==='car'||kind==='prop';
    const tint=glass?0xa2fcff:metal?0xff993d:0xffd879;
    for(let i=0;i<n;i++){
      if(kind==='tree'){
        // Reuse the spark slots and preserve the six random draws per slot.
        const leaf=spawn(p,i%4===0?0xd6a24b:i%2?0xb3ce58:0x678e37,
          .095,-.024,rnd(2.4,3.6),rnd(-8,8),rnd(1,6),rnd(-8,8),0,1,1.83,2);
        leaf.leaf=true;
        leaf.y+=1.6+.8*Math.cos(leaf.angle);
        leaf.spin+=leaf.spin<0?-3:3;
        continue;
      }
      spawn(p,i%3?tint:0xfff6cf,glass ? .153 : .106,-.045,rnd(.37,1.03),
        rnd(-11,11),rnd(1,13),rnd(-11,11),-20,.98,glass?2.5:6.5,2);
    }
  }
  function reset(){
    active=cursor=submitted=pulse.life=settled=peakDust=0;
    obj.enabled=flash.enabled=false;
    glow=0;
  }
  return {
    reset,
    count:()=>active,
    visible:()=>submitted,
    activeLeaves:()=>{
      let leaves=0;
      for(let i=0;i<active;i++)if(pool[i].leaf)leaves++;
      return leaves;
    },
    peakDust:()=>peakDust,
    settle(chips){
      // All fixed steps and secondary landings share one render-frame quota.
      // Sample the whole footprint even when there are fewer slots than tiles.
      const available=Math.ceil(cap()*.23*settings.effects)-settled;
      const count=Math.min(available,4*Math.ceil(chips.length/10));
      if(count<=0)return;
      settled+=count;
      peakDust=Math.max(peakDust,settled);
      for(let i=0;i<count;i++){
        const chip=chips[Math.floor((i+.5)*chips.length/count)];
        const glass=chip.surface==='glass',slab=chip.surface==='slab';
        const shade=glass?0xb3d1db:slab?(i%2?0xc9b99d:0x917d69):(i%2?0xb7a997:0x73665b);
        const puff=spawn(chip,shade,glass?.28:.62,glass?1.2:2.9,
          glass?rnd(.6,1.2):rnd(1.8,3.4),rnd(-3,3),rnd(.8,3),rnd(-3,3),0,glass?.58:.88);
        puff.y+=.12;
      }
    },
    trail(pos){
      if(!settings.effects)return;
      spawn(pos,0xc1d6d9,.062,.27,.49,0,.48,0,0,.6);
      spawn(pos,0x7dfffa,.104,-.09,.09,0,0,0,0,1,1,2);
    },
    fire(p){
      if(!settings.effects)return;
      spawn(p,0x2effee,.13,.055,.14,0,.12,0,0,.7,1,3);
      spawn(p,0xf8ffdf,.064,.04,.1,0,0,0,0,1,1,2);
    },
    steam(p,tail){
      if(!settings.effects||active>=cap()*.96)return false;
      spawn(p,0xd7f5ff,.46,1.42,rnd(.91,1.43),rnd(-.43,.43),rnd(1.32,2.14),
        rnd(-.4,.4),0,.64*tail);
      return true;
    },
    smoulder(p){
      if(!settings.effects||active>=cap()*.8)return;
      spawn(p,0x35323a,.34,1.37,rnd(1.8,2.9),rnd(-.6,.6),rnd(1.5,3),rnd(-.6,.6),0,.69);
      spawn(p,0xff7612,.24,.25,rnd(.3,.58),rnd(-.4,.4),1.4,0,0,.92,1,1);
    },
    sift(panel,stage){
      if(!settings.effects)return 0;
      // Two small puffs at the top seam of a still-connected tile.
      // Keep the first burst legible without starting another explosion.
      const across=panel.w>=panel.d;
      const tint=panel.kind==='glass'?0xbfe5ef:0xe6c593;
      // Start beyond the lintel, including projecting awnings. Rear and
      // side trim may point away from the positive face.
      const axis=across?2:0;
      let lip=(across?panel.d:panel.w)*.5;
      for(const detail of panel.details??[]){
        const edge=Math.sign(detail[axis])*(Math.abs(detail[axis])+detail[axis+3]*.5);
        if(Math.abs(edge)>Math.abs(lip))lip=edge;
      }
      const out=lip+Math.sign(lip)*.09;
      for(const side of [-1,1]){
        const along=side*(stage ? .34 : .16);
        const at={x:panel.x+(across?panel.w*along:out),
          y:panel.y+panel.h*.5-.18,
          z:panel.z+(across?out:panel.d*along)};
        const drift=Math.sign(out)*.92;
        spawn(at,tint,.26,stage ? .97 : .78,.88,across?side*.53:drift,-3.3,
          across?drift:side*.53,0,1);
        spawn(at,0xffdba3,.049,.021,.45,side*.15,-2.6,0,-6,.86,2.7,2);
      }
      return 2;
    },
    separate(parts){
      if(!settings.effects)return;
      // Distribute dust over real panel edges, leaving room for the landing.
      const count=Math.min(parts.length,Math.ceil(settings.effects*cap()*.11));
      for(let i=0;i<count;i++){
        const p=parts[Math.floor(i*parts.length/count)];
        const glass=p.kind==='glass',dir=i%2?1:-1;
        const edge={x:p.x+dir*p.w*.47,y:p.y-p.h*.48,z:p.z+p.d*.48};
        spawn(edge,glass?0x93bac3:0xd1b89c,.28,1.35,rnd(.62,1.58),
          dir*rnd(.3,2.4),rnd(-1.7,.45),rnd(-1.2,2.2),-1.8,.81);
        if(glass)spray(edge,'glass',1);
      }
    },
    drench(speed,center,q,cargo){
      if(!settings.effects)return;
      const n=Math.ceil(Math.min(24,cap()*.36)*settings.effects);
      const force=Math.min(1,.35+speed*.08);
      for(let i=0;i<n;i++){
        const rim=splashRim(center,q,cargo,i,n);
        if(!rim)continue;
        const drift=force*rnd(1.55,4.25);
        const vx=rim.dx*drift,vz=rim.dz*drift;
        if(i%3===0)spawn(rim,0xb7eaff,.51,.68,.89,vx,rnd(3,6)*force,vz,0,.83);
        else spawn(rim,i%2?0xebffff:0x64d2fb,.21,-.09,.77,
          vx,rnd(5,9)*force,vz,-19,.97,2.32,2);
      }
    },
    contact(p,kind){
      if(!settings.effects||active>cap()*.8)return;
      if(kind==='water'){
        for(let i=0;i<(settings.low?5:11);i++){
          const a=i*2.4;
          spawn(p,0xc0f1ff,rnd(.09,.17),.04,.61,
            Math.cos(a)*2.7,rnd(3,6),Math.sin(a)*2.7,-16,.94,2.4,2);
        }
        spawn(p,0xafe2f4,.42,.91,.69,0,2.8,0,0,.76);
        return;
      }
      if(kind==='metal'||kind==='glass')spray(p,kind==='metal'?'prop':kind,settings.low?1:3);
      else spawn(p,0xd0b597,.25,.77,.72,0,.74,0,0,.49);
    },
    downwash(p,force,glass){
      if(!settings.effects)return;
      // A short skirt of rolling dust follows the impact plane. Share the
      // burst budget with the plume, keeping a few slots for chips.
      const count=Math.ceil(cap()*.105*settings.effects*force);
      for(let i=0;i<count;i++){
        const a=(i+rnd(.12,.88))*Math.PI*2/count;
        const speed=force*rnd(7,14);
        const shade=glass?0xafced2:i%2?0xd1b497:0x836c54;
        spawn(p,shade,.62,2*force,rnd(.9,1.56),Math.sin(a)*speed,
          rnd(.2,1.15),Math.cos(a)*speed,0,.86);
      }
      if(glass)spray(p,'glass',settings.low?2:5);
    },
    explode(p,count,kind){
      if(!settings.effects)return;
      if(kind==='water'){
        // One cool plume, outward droplet crown and flash in the same pool.
        // No warm light, scorch, rubble or extra light source for water.
        const n=Math.ceil(Math.min(34,cap()*.62)*settings.effects);
        for(let i=0;i<n;i++){
          const a=i*2.4,speed=rnd(1.7,6);
          spawn(p,i%3?0x98e1fb:0xf2ffff,rnd(.08,.15),.02,rnd(.39,.95),
            Math.cos(a)*speed,rnd(3,12),Math.sin(a)*speed,-23,.96,2.65,2);
          if(i%3===0)spawn(p,0xbbe8ed,.45,1.16,rnd(.61,1.22),
            rnd(-4,4),rnd(3,11),rnd(-4,4),0,.77);
        }
        spawn(p,0xd2ffff,1.26,1.85,.24,0,1.2,0,0,.83,1,2);
        return;
      }
      if(kind!=='collapse'){
        pulse.x=p.x;pulse.y=p.y;pulse.z=p.z;pulse.life=.64;
      }
      const collapse=kind==='collapse',metal=kind==='car'||kind==='prop',glass=kind==='glass';
      // Scale a whole burst to its budget. A volley must leave room for
      // dust and soot even on Low or a custom 30-particle device.
      const k=settings.effects*Math.min(1,cap()/(metal?158:132));
      // One transient point light. The low preset gets the textured bloom only.
      if(!collapse&&!settings.low&&!settings.softFlash){
        glow=.31;
        flash.setPosition(p.x,p.y+1,p.z);
        flash.enabled=true;
      }
      const canopy=kind==='tree';
      const dust=canopy?0xc8ab68:glass?0xafd2dd:collapse?0xd2b491:kind==='wood'?0xdf9954:0xcfb28d;
      const steps=Math.ceil((collapse?23:15)*k);
      for(let i=0;i<steps;i++){
        const a=2*Math.PI*i/steps,drift=rnd(6,13);
        spawn(p,dust,.43,collapse?2.7:1.77,rnd(.74,1.48),Math.sin(a)*drift,
          rnd(.1,1.92),Math.cos(a)*drift,0,.84);
      }
      // A column of soot decelerates before rising. Wisps drift sideways.
      const smoke=(collapse?38:metal?24:18)+Math.min(12,count);
      for(let i=0;i<smoke*k;i++){
        const shade=collapse?i%2?dust:0x978577:metal?0x282834:i%2?0x353643:0x76685b;
        const duration=rnd(1.9,metal?5.1:3.65);
        // Alternate a rising, slowly rolling core with lateral curls of soot.
        const core=i%3===0;
        const puff=spawn(p,shade,core?1.08:.55,rnd(2.1,3.7),duration,
          core?rnd(-1,2):rnd(-7,8),core?rnd(6,10):rnd(1,5),core?rnd(-2,2):rnd(-6,6),0,.98);
        puff.column=!collapse;
        if(canopy){
          puff.alpha=.44;
          puff.expand*=.72;
          puff.duration=puff.life=duration*.62;
        }
      }
      if(collapse)return;
      // Fire rolls upward, changing from white to amber to charcoal. Thin
      // cyan arcs and shard streaks signal a pulse striking glass or steel.
      for(let i=0;i<(metal?25:19)*k;i++){
        const flame=spawn(p,i%3?0xff6816:0xffcf49,rnd(.7,1.27),1.76,rnd(.36,metal?1.22:.84),
          rnd(-8,8),rnd(.2,9),rnd(-7,7),-6,.99,1,1);
        flame.column=true;
        if(canopy){
          flame.expand*=.5;
          flame.life*=.62;
          flame.duration=flame.life;
        }
      }
      // Streaks cool into ash. Keep the original count and random sequence.
      const jets=Math.ceil(9*k);
      for(let j=0;j<jets;j++){
        const angle=(j+rnd(.12,.88))*Math.PI*2/jets;
        const speed=rnd(10,18),rise=rnd(3,14);
        for(let i=0;i<3;i++){
          const v=(1-i*.25)*speed;
          const tip=spawn(p,i?0x6d5042:0xff9136,.27-i*.046,.67,.47+i*.16,
            Math.cos(angle)*v,rise*(1-i*.25),Math.sin(angle)*v,0,.95,1,i?0:1);
          tip.jet=true;
          tip.ember=!i;
        }
      }
      spray(p,kind,Math.ceil((metal?34:24)*k));
      if(metal){
        // Delayed embers in the smoke.
        for(let i=0;i<9*k;i++){
          spawn(p,0xff9338,.085,-.051,rnd(1.3,2.4),rnd(-2,2),rnd(1,4),rnd(-2,2),-.8,.99,1.4,2);
        }
      }
      // Reserve the final slots of the ring buffer for the flash and wave.
      // They must survive even when the budget is saturated by a second blast.
      spawn(p,0xff8832,3.1,2.28,.24,0,1,0,0,.97,1,2);
      spawn(p,0xfffdf0,1.35,.45,.15,0,1,0,0,1,1,2);
      spawn(p,glass?0x70f4ff:0xffe5ae,.85,5.6,.39,0,1,0,0,.69,1,3);
    },
    update(dt){
      if(!settings.effects){reset();return;}
      settled=0;
      glow=Math.max(0,glow-dt);
      flash.enabled=glow>0&&!settings.low&&!settings.softFlash;
      if(flash.enabled)flash.light.intensity=glow*43*settings.effects;
      active=Math.min(active,cap());
      pulse.life=Math.max(0,pulse.life-dt);
      submitted=0;
      obj.enabled=active>0;
      if(!active)return;
      const right=camera.right, up=camera.up, forward=camera.forward;
      const eye=camera.getPosition();
      const eyeDepth=eye.x*forward.x+eye.y*forward.y+eye.z*forward.z;
      const lens=camera.camera;
      const near=eyeDepth+lens.nearClip,far=eyeDepth+lens.farClip;
      const tangent=Math.tan(lens.fov*Math.PI/360);
      const limitY=lens.horizontalFov?tangent/lens.aspectRatio:tangent;
      const limitX=lens.horizontalFov?tangent:tangent*lens.aspectRatio;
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
        const t=p.life/p.duration;
        const cloud=p.tile===0,fire=p.tile===1;
        if(p.leaf){
          const drag=Math.exp(-elapsed*1.65);
          const sway=Math.cos(p.angle+p.spin*p.life);
          p.vx=p.vx*drag+(.54+sway)*(1-drag);
          p.vz=p.vz*drag+.75*sway*(1-drag);
          p.vy=p.vy*drag-(2.6+sway)*(1-drag);
        }else if(cloud||fire){
          const drag=Math.exp(-elapsed*(fire?2.1:1.55));
          p.vx=p.vx*drag+(1-drag)*.41;
          p.vz*=drag;
          p.vy=p.vy*drag+(1-drag)*(fire?2.3:1.12);
          if(p.column){
            // Let the crown roll outward, then pull the slower soot upward.
            // Keep water, dust and contact puffs independent of this drift.
            const curl=p.angle+(1-t)*3.8;
            const drift=elapsed*(fire?3.4:1.55)*t;
            p.vx+=Math.cos(curl)*drift;
            p.vz+=Math.sin(curl)*drift;
            p.vy+=elapsed*(fire?4.8:1.5)*t;
          }
        }else p.vy+=elapsed*p.g;
        p.x+=elapsed*p.vx;p.y+=elapsed*p.vy;p.z+=elapsed*p.vz;
        if(cloud&&p.y<.08)p.y=.08;
        if(p.leaf&&p.y<.18){
          p.y=.18;
          p.vx=p.vy=p.vz=0;
          p.life=Math.min(p.life,.28);
        }
        // Bias the brief core and sparks towards the viewer at birth.
        // The four corners of a billboard have identical view-space depth.
        const depth=p.x*forward.x+p.y*forward.y+p.z*forward.z;
        if(depth<near||depth>far)continue;
        // Conservative screen-plane radius includes the full rotated streak.
        // Cull only draws. Keep the pool alive for camera turns and keep RNG order.
        const age=1-t;
        p.radius=p.size+p.expand*(cloud||fire?age*(2-age):age);
        // A slower outer curl of smoke keeps the short-lived filaments
        // readable. The tips darken into airborne cinders.
        if(p.column&&cloud)p.radius*=.74+.26*clamp(age*3);
        if(p.ember)p.radius*=.74;
        const bound=p.radius*(1+(p.jet?2.4:p.stretch));
        const ex=p.x-eye.x,ey=p.y-eye.y,ez=p.z-eye.z;
        if(Math.abs(ex*right.x+ey*right.y+ez*right.z)>(depth-eyeDepth)*limitX+bound||
          Math.abs(ex*up.x+ey*up.y+ez*up.z)>(depth-eyeDepth)*limitY+bound)continue;
        p.depth=depth-(p.tile===2&&p.size>1?2.5:p.tile>=2?.55:fire?.27:0)*t;
        draw[submitted++]=p;
      }
      draw.length=submitted;
      draw.sort(farFirst);
      for(const p of draw){
        const t=p.life/p.duration,age=1-t;
        const cloud=p.tile===0,fire=p.tile===1;
        const r=p.radius;
        const turn=p.angle+p.spin*age;
        let cos=Math.cos(turn),sin=Math.sin(turn);
        if(!p.leaf&&(p.stretch!==1||p.jet)){
          const x=p.vx*right.x+p.vy*right.y+p.vz*right.z;
          const y=p.vx*up.x+p.vy*up.y+p.vz*up.z;
          const length=Math.hypot(x,y)||1;
          cos=y/length;sin=x/length;
        }
        // Soften very near puffs before their billboard crosses the eye.
        const eyeFade=cloud?clamp((p.depth-eyeDepth-lens.nearClip)/Math.max(.1,r*.37)):1;
        // Attenuate the muzzle, hot core and wave independently of debris,
        // smoke and the flight path. Keep the same particle budget and RNG.
        const intensity=settings.softFlash&&!p.leaf?(p.tile>=2?.14:fire?.55:1):1;
        const alpha=255*intensity*p.alpha*(cloud?t*clamp(age*(p.column?7:12))*eyeFade:
          fire&&p.column?Math.sqrt(t)*clamp(t*2.8):Math.sqrt(t));
        const heat=clamp(1.16-age*1.41);
        const filament=p.ember&&!settings.softFlash?clamp(t*1.8):0;
        const shaft=p.jet?1+1.4*t:p.stretch;
        const fold=p.leaf?.2+.8*Math.abs(Math.sin(2*turn)):1;
        // Smoke catches a local amber pulse, including on Low where a
        // second real-time light is too expensive. The lit edge stays
        // oriented toward the hit as each sprite rolls.
        const dx=pulse.x-p.x,dy=pulse.y-p.y,dz=pulse.z-p.z;
        const warm=cloud&&!settings.softFlash&&pulse.life>0?pulse.life*clamp(1-(dx*dx+dy*dy+dz*dz)/42):0;
        const red=fire?64+191*clamp(heat*2):p.color>>16;
        const green=fire?32+(p.color>>8&255)*heat**2+85*clamp((heat-.8)*5):p.color>>8&255;
        const blue=fire?14+177*heat**7:p.color&255;
        // Hot centre, cool outer edges. Preserve the single premade atlas.
        const front=fire&&p.column&&!settings.softFlash?clamp((.68-age)*2.6):0;
        for(let i=0;i<4;i++){
          const left=i===0||i===3;
          uv[n*2]=(p.tile%2+(left ? .004:.996))*.5;
          uv[n*2+1]=((p.tile>>1)+(i<2 ? .004:.996))*.5;
          // Sample the opaque centre of the white glow with a narrow
          // diamond, shading its turned edge without a second atlas.
          let u=left?-r:r,v=(i<2?-r:r)*shaft;
          if(p.leaf){
            uv[n*2]=.25+u*.12;
            uv[n*2+1]=.75+v*.12;
            u=i===1?r*fold:i===3?-r*fold:0;
            v=i===0?-r*shaft:i===2?r*shaft:0;
          }
          const a=cos*u+sin*v,b=-sin*u+cos*v;
          positions[n*3]=p.x+right.x*a+up.x*b;
          positions[n*3+1]=p.y+right.y*a+up.y*b;
          positions[n*3+2]=p.z+right.z*a+up.z*b;
          let bounce=0;
          if(warm){
            const toward=dx*(positions[n*3]-p.x)+dy*(positions[n*3+1]-p.y)+dz*(positions[n*3+2]-p.z);
            bounce=warm*clamp(.64+toward*.23);
          }
          // Keep the cool, shaded underside in world space as the camera
          // and the smoke rotate. Vertex shading costs no additional pass.
          const lift=p.column&&cloud?(right.y*a+up.y*b)/r:0;
          const light=p.leaf?(i===1?.5:1.15):p.column&&cloud ? .85+.32*lift:1;
          // Vertex colours are unsigned bytes. Never wrap hot channels.
          const leading=i>=2?1:.22;
          const glowTip=filament*leading;
          const edgeHeat=front?front*clamp(1-(right.y*a+up.y*b)/r):0;
          colors[n*4]=Math.min(255,red*light+297*bounce+128*glowTip);
          colors[n*4+1]=Math.min(255,green*light+133*bounce+140*glowTip+54*edgeHeat);
          colors[n*4+2]=Math.min(255,blue*light+96*glowTip+36*edgeHeat);
          colors[n*4+3]=alpha;
          n++;
        }
      }
      obj.enabled=n>0;
      if(n){
        mesh.setPositions(positions);mesh.setColors32(colors);mesh.setUvs(0,uv);
        mesh.update(pc.PRIMITIVE_TRIANGLES,false);
        mesh.primitive[0].count=n*1.5;
      }
    }
  };
}

export function createEffects(app,camera,settings,random=Math.random,obstructed){
  const weapon=instrument(app,camera,settings);
  const fx=plume(app,camera,settings,random);
  const audio=soundscape(camera,settings,obstructed);
  let previous=0,step=0;
  return {
    update(dt,{sheltered=false,landing=0,focus=0,reload,groundTime,pace,run=false,crouch=false}){
      if(previous>.2&&reload<=.2)audio.load();
      previous=reload;
      // Integrate movement in simulation time, including frames with
      // multiple physics ticks. Never replay accumulated steps at rest.
      step-=groundTime;
      if(landing){
        audio.land(surfaceAt(camera.getPosition()),landing);
        step=.18;
      }else if(groundTime>0&&step<=0){
        audio.step(surfaceAt(camera.getPosition()),run,crouch);
        step+=run ? .25 : crouch ? .49 : .34;
      }
      // An extended stop starts the next stride immediately.
      if(!pace&&groundTime===0)step=Math.max(0,step-dt);
      weapon.update(dt,reload,pace,run,crouch,focus);
      fx.update(dt);
      audio.update(sheltered);
    },
    activeParticles:fx.count,
    submittedParticles:fx.visible,activeLeaves:fx.activeLeaves,
    settle:fx.settle,
    peakDust:fx.peakDust,
    fire(origin){
      const start=origin??weapon.muzzle();
      weapon.fire();
      // Called only for accepted shots, including a queued follow-up.
      if(settings.pulseTouch&&!document.hidden){
        try{navigator.vibrate(22);}catch{ /* Unsupported or denied by the browser. */ }
      }
      fx.fire(start);
      audio.fire();
      return {start,node:weapon.acquirePulse()};
    },
    trail:fx.trail,
    steam:fx.steam,
    smoulder:fx.smoulder,
    airCue:audio.airCue,
    strain:audio.strain,
    sift:fx.sift,
    separate(p,parts){fx.separate(parts);audio.separate(p,parts.length);},
    landing(p,parts,speed){
      const force=Math.min(1,.26+speed*.052+Math.min(.23,parts.length*.011));
      const glass=parts.some(part=>part.kind==='glass');
      fx.explode(p,parts.length,'collapse');
      fx.downwash(p,force,glass);
      audio.landing(p,force,glass);
    },
    explode(p,count,kind='wall',wreckPoint){
      fx.explode(p,count,kind);
      audio.explode(p,count,kind,wreckPoint);
    },
    reset(){previous=step=0;fx.reset();weapon.reset();audio.reset();},
    destroy:audio.destroy,
    unlock:audio.unlock,
    pause:audio.pause,
    shear(p){
      fx.downwash(p,.29,false);
      fx.contact(p,'metal');
      audio.shear(p);
    },
    crush(p,wood){
      fx.downwash(p,.52,false);
      fx.contact(p,wood?'wood':'metal');
      audio.crush(p,wood);
    },
    drench(p,speed,body,cargo,hot){
      if(settings.effects)fx.drench(speed,body.translation(),body.rotation(),cargo);
      audio.drench(p,speed,hot);
    },
    collide(p,kind='wall',speed){fx.contact(p,kind);audio.collide(p,kind,speed);}
  };
}
