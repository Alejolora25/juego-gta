const params=new URLSearchParams(location.search);
const engine=window.seriesEngine||params.get('engine')||'playcanvas';
const canvas=document.querySelector('#lab');
const report=document.querySelector('#report');
const background=0xa7c7da;
const eye=[7,5.4,10],target=[0,1.7,0],light=[4,8,5];
const fov=45,rad=fov*Math.PI/180;
const clear=hex=>[hex>>16,(hex>>8)&255,hex&255].map(v=>v/255);
const urls={
  playcanvas:'https://cdn.jsdelivr.net/npm/playcanvas@2.23.0/build/playcanvas.mjs',
  three:'https://cdn.jsdelivr.net/npm/three@0.186.0/build/three.module.js',
  babylon:'https://cdn.jsdelivr.net/npm/babylonjs@9.0.0/babylon.js',
  rapier:'https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.19.3/+esm'
};

// Identical right-handed coordinates, camera, box materials and light directions.
// Light scales account for Lambert's factor in Three. Shader output can differ.
async function makeRenderer(){
  if(engine==='three'){
    const T=await import(urls.three);
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(fov,640/360,.1,80);
    camera.position.set(...eye);
    camera.lookAt(...target);
    const renderer=new T.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});
    renderer.setClearColor(background);
    const key=new T.DirectionalLight(0xffffff,.8*Math.PI);
    key.position.set(...light);
    scene.add(key,new T.AmbientLight(0xffffff,.38*Math.PI));
    const geometry=new T.BoxGeometry();
    return {
      box(size,hex){
        const node=new T.Mesh(geometry,new T.MeshLambertMaterial({color:hex}));
        scene.add(node);
        node.scale.set(...size);
        return (p,q)=>{node.position.copy(p);node.quaternion.set(q.x,q.y,q.z,q.w);};
      },
      draw:()=>renderer.render(scene,camera)
    };
  }
  if(engine==='babylon'){
    await new Promise((resolve,reject)=>{
      const tag=document.createElement('script');
      tag.onload=resolve;
      tag.onerror=()=>reject(new Error('CDN Babylon.js'));
      tag.src=urls.babylon;
      document.head.append(tag);
    });
    const B=window.BABYLON;
    const context=new B.Engine(canvas,false,{preserveDrawingBuffer:true},false);
    context.setSize(640,360);
    const scene=new B.Scene(context);
    scene.useRightHandedSystem=true;
    scene.clearColor=new B.Color4(...clear(background),1);
    const camera=new B.FreeCamera('eye',new B.Vector3(...eye),scene);
    camera.setTarget(new B.Vector3(...target));
    camera.fov=rad;
    camera.minZ=.1;
    camera.maxZ=80;
    const key=new B.DirectionalLight('key',new B.Vector3(...light).normalize().scale(-1),scene);
    key.intensity=.8;
    const fill=new B.HemisphericLight('fill',new B.Vector3(0,1,0),scene);
    fill.groundColor=B.Color3.White();
    fill.intensity=.38;
    return {
      box(size,hex){
        const node=B.MeshBuilder.CreateBox('piece',{size:1},scene);
        const material=new B.StandardMaterial('mat',scene);
        material.diffuseColor=new B.Color3(...clear(hex));
        material.specularColor=B.Color3.Black();
        node.material=material;
        node.scaling.set(...size);
        node.rotationQuaternion=B.Quaternion.Identity();
        return (p,q)=>{node.position.set(p.x,p.y,p.z);node.rotationQuaternion.set(q.x,q.y,q.z,q.w);};
      },
      draw:()=>{context.beginFrame();scene.render();context.endFrame();}
    };
  }
  if(engine!=='playcanvas')throw new Error('Motor desconocido');
  const pc=await import(urls.playcanvas);
  const app=new pc.Application(canvas,{graphicsDeviceOptions:{antialias:false,preserveDrawingBuffer:true}});
  app.autoRender=false;
  app.setCanvasResolution(pc.RESOLUTION_FIXED,640,360);
  const camera=new pc.Entity('eye');
  camera.addComponent('camera',{nearClip:.1,farClip:80,fov,clearColor:new pc.Color(...clear(background))});
  app.root.addChild(camera);
  camera.setPosition(...eye);
  camera.lookAt(...target);
  app.scene.ambientLight.set(.38,.38,.38);
  const key=new pc.Entity('key');
  key.addComponent('light',{type:'directional',intensity:.8,castShadows:false});
  app.root.addChild(key);
  const rotation=new pc.Quat().setFromDirections(new pc.Vec3(0,-1,0),new pc.Vec3(...light).normalize().mulScalar(-1));
  key.setRotation(rotation);
  app.start();
  return {
    box(size,hex){
      const node=new pc.Entity('piece');
      const material=new pc.StandardMaterial();
      material.diffuse.set(...clear(hex));
      material.specular.set(0,0,0);
      material.update();
      node.addComponent('render',{type:'box',material});
      app.root.addChild(node);
      node.setLocalScale(...size);
      return (p,q)=>{node.setPosition(p.x,p.y,p.z);node.setRotation(q.x,q.y,q.z,q.w);};
    },
    draw:()=>app.render()
  };
}

const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
async function run(){
  const [renderer,R]=await Promise.all([makeRenderer(),import(urls.rapier)]);
  await R.init();
  const world=new R.World({x:0,y:-12,z:0});
  const items=[];
  function piece(x,y,z,size,color){
    const body=world.createRigidBody(R.RigidBodyDesc.fixed().setTranslation(x,y,z));
    world.createCollider(R.ColliderDesc.cuboid(...size.map(v=>v/2)),body);
    items.push({body,sync:renderer.box(size,color),y,x});
  }
  piece(0,-.12,0,[24,.24,24],0x596873);
  for(let y=0;y<6;y++){
    for(let x=-4;x<=4;x++)piece(x,.36+y*.72,0,[.985,.71,.76],
      y===4&&x%2===0?0x2a617b:y===5?0xb8552f:(x+y)%2?0xdfc496:0xe8d7b7);
  }
  const gl=canvas.getContext('webgl2');
  const ext=gl.getExtension('WEBGL_debug_renderer_info');
  const adapter=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);
  const draw=()=>{
    for(const item of items)item.sync(item.body.translation(),item.body.rotation());
    renderer.draw();
  };
  for(let i=0;i<6;i++){await frame();world.step();draw();}
  const readyMs=performance.now();
  window.labReady=true;
  if(params.has('hold'))await new Promise(resolve=>window.releaseScene=resolve);
  const cpu=[],physics=[],intervals=[];
  let previous=await frame(),start=previous;
  for(let i=0;i<72;i++){
    const t=performance.now();
    if(i===0){
      for(const {body,y,x} of items.slice(1)){
        body.setBodyType(R.RigidBodyType.Dynamic,true);
        body.setLinvel({x:x*.46,y:1+y*.45,z:3*Math.sin(2*x+y)+1},true);
        body.setAngvel({x:y,y:x*.24,z:x*.8},true);
      }
    }
    world.step();
    physics.push(performance.now()-t);
    draw();
    cpu.push(performance.now()-t);
    const now=await frame();
    intervals.push(now-previous);
    previous=now;
  }
  const sorted=intervals.slice().sort((a,b)=>a-b);
  const percentile=p=>sorted[Math.ceil(p*sorted.length)-1];
  const mean=a=>a.reduce((sum,v)=>sum+v,0)/a.length;
  const result={engine,url:urls[engine],solver:urls.rapier,adapter,
    software:/swiftshader|llvmpipe|software/i.test(adapter)?true:null,
    width:gl.drawingBufferWidth,height:gl.drawingBufferHeight,
    readyMs,simulatedMs:1200,elapsedMs:previous-start,
    fps:1000/mean(intervals),p50:percentile(.5),p95:percentile(.95),p99:percentile(.99),
    meanCpuMs:mean(cpu),meanPhysicsMs:mean(physics),
    heap:performance.memory?.usedJSHeapSize??null,
    displaced:items.filter(({body})=>Math.abs(body.translation().z)>.3).length,
    modules:performance.getEntriesByType('resource').filter(r=>r.name.includes('jsdelivr.net'))
      .map(r=>({url:r.name,encodedBytes:r.encodedBodySize||null,transfer:r.transferSize,duration:r.duration})),
    intervals};
  world.free();
  report.textContent=JSON.stringify(result,null,2);
  window.labResult=result;
  if(window.seriesEngine||params.has('series'))gl.getExtension('WEBGL_lose_context')?.loseContext();
}
run().catch(e=>{report.textContent=window.labError=String(e.stack||e);});
