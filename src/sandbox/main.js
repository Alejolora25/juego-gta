import {dockAtlas} from './detail.js';
import {resolutionGovernor} from './resolution.js';
import {advanceAir,resolveAttempt,resolveCircuit,canRepeat} from './challenge.js';
import {harborSky} from './sky.js';
import {diagnostics,generator} from './diagnostics.js';
import * as pc from 'playcanvas';
import {PhysicsWorld} from '../infrastructure/physics/PhysicsWorld.js';
import {configureStage4Lighting} from '../infrastructure/rendering/Stage4Lighting.js';
import {createUI} from './ui.js';
import {createEffects} from './effects.js';
import {createWorld} from './world.js';
import {launcher} from './launcher.js';
import {tuning} from './config.js';

const options=new URLSearchParams(location.search);
const diagnose=['diagnostic','bench','qa'].some(key=>options.has(key));
const seed=Number(options.get('seed')??25)>>>0;
const ui=createUI();
const {input,settings}=ui;

async function boot(){
  const canvas=document.getElementById('game');
  if(!window.WebGL2RenderingContext||!window.WebAssembly)
    throw Error('Este navegador necesita WebGL 2 y WebAssembly. Activa la aceleración gráfica y vuelve a cargar.');
  const antialias=!(options.get('profile')==='custom'&&options.get('aa')==='0');
  const app=new pc.Application(canvas,{graphicsDeviceOptions:{antialias,alpha:false}});
  const device=app.graphicsDevice;
  settings.antialias=!!device.gl.getContextAttributes()?.antialias;
  let maxFilter=Math.max(1,device.maxAnisotropy||1);
  function surfaceQuality(){
    settings.effectiveFilter=Math.min(settings.filterLevel,maxFilter);
    dockAtlas(device).anisotropy=settings.effectiveFilter;
    sun.light.shadowResolution=Math.min(device.maxTextureSize||2048,settings.shadowSize);
    shadowDirty=app.renderNextFrame=true;
  }
  const camera=new pc.Entity('View');
  camera.addComponent('camera',{nearClip:.025,farClip:240,clearColor:new pc.Color(.52,.79,.92)});
  app.root.addChild(camera);
  const sky=harborSky(app,camera);
  const {sun,fill,rim}=configureStage4Lighting(app,{mobile:settings.low});
  sun.setEulerAngles(48,-32,0);
  sun.light.intensity=1.65;
  sun.light.shadowDistance=48;
  sun.light.normalOffsetBias=.035;
  fill.light.intensity=.52;
  rim.light.intensity=.22;
  app.scene.ambientLight.set(.43,.48,.56);
  app.scene.fog.color=new pc.Color(.67,.82,.88);
  app.scene.fog.density=.012;
  let low,quality,scale,adaptive,ratio;
  const governor=resolutionGovernor();
  let shadowDirty=true,evening=false;
  function atmosphere(dusk){
    evening=dusk;
    sun.setEulerAngles(...(dusk?[20,-53,0]:[48,-32,0]));
    sun.light.color=new pc.Color(...(dusk?[1,.48,.23]:[1,.82,.58]));
    fill.light.intensity=dusk ? .41 : .52;
    rim.light.intensity=dusk ? .48 : .22;
    app.scene.ambientLight.set(...(dusk?[.28,.29,.49]:[.43,.48,.56]));
    app.scene.fog.color=new pc.Color(...(dusk?[.84,.48,.44]:[.67,.82,.88]));
    scene.lighting(dusk);
    shadowDirty=app.renderNextFrame=true;
  }
  app.autoRender=false;
  function resize(){
    low=settings.low;
    quality=settings.profile;
    scale=settings.scale;
    surfaceQuality();
    shadowDirty=true;
    adaptive=settings.adaptive;
    const max=Math.min(window.devicePixelRatio,scale);
    const target=['high','ultra'].includes(settings.effective)?30:60;
    ratio=governor.configure(max,target);
    app.graphicsDevice.maxPixelRatio=ratio;
    app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW);
    app.setCanvasResolution(pc.RESOLUTION_AUTO);
    app.resizeCanvas();
    app.renderNextFrame=true;
  }
  resize();
  window.addEventListener('resize',resize);
  let visualRandom=diagnose?generator(seed+1):Math.random;
  let scene;
  const effects=createEffects(app,camera,settings,()=>visualRandom(),
    (from,to,distance)=>scene?.obstructed(from,to,distance)??false);
  const soundStatus=document.getElementById('soundStatus');
  const unlock=async()=>{soundStatus.hidden=await effects.unlock();};
  for(const id of ['start','reset'])document.getElementById(id).addEventListener('click',unlock);
  // Install after PlayCanvas so its own resource restoration runs first.
  let interrupted=false,missing=false,ready=false;
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    missing=true;
    interrupted=options.has('bench')||!ready;
    ui.graphicsLost(options.has('bench'));
    effects.pause(true);
    if(!ready)return;
    paused=true;
    accumulator=0;
    frames=fps=0;
    gun.cancel();
    meter?.graphicsLost();
  });
  canvas.addEventListener('webglcontextrestored',()=>{
    if(!missing||interrupted||app.graphicsDevice.contextLost)return;
    missing=false;
    maxFilter=Math.max(1,device.maxAnisotropy||1);
    governor.suspend();
    resize();
    ui.graphicsRestored();
  });
  const physics=await new PhysicsWorld().init();
  if(missing)throw Error('Se interrumpió la carga gráfica. Vuelve a intentar.');
  let gun,paused,accumulator=0,frames=0,fps=0,start=performance.now();
  function reset(){
    shadowDirty=true;
    gun?.destroy();
    if(scene&&scene.scenario!==settings.scenario){
      scene.destroy();
      scene=null;
      physics.world=new physics.rapier.World({x:0,y:-settings.gravity,z:0});
    }
    if(diagnose)visualRandom=generator(seed+1);
    effects.reset();
    const rng=diagnose?generator(seed):Math.random;
    if(scene)scene.restore(rng);
    else{
      scene=createWorld(app,camera,physics,settings,effects,rng);
      if(settings.dusk||evening)atmosphere(settings.dusk);
    }
    gun=launcher(scene,camera,settings,effects);
    accumulator=0;
    input.reset=input.fire=input.jump=input.fly=input.slow=false;
    input.lookX=input.lookY=0;
  }
  reset();
  const meter=diagnose?diagnostics(app,options,seed,()=>{
    window.removeEventListener('resize',resize);
    effects.destroy();
    gun.destroy();
    scene.destroy();
  }):null;
  let preview=true;
  const mount=camera.findByName('Impulse projector');
  mount.enabled=false;
  let hadMotion=false,focus=0;
  const lastView=new Float32Array(16);
  let qaView=null;
  app.on('update',dt=>{
    if(missing)return;
    if(input.reset){
      governor.suspend();
      focus=0;
      // User resets discard pending movement. Scripted ones interrupt the
      // fixed-step loop on purpose, so carry their unspent interval over.
      const remainder=meter?.scheduledReset?accumulator:0;
      const t=performance.now();
      reset();
      accumulator=remainder;
      meter?.reset(performance.now()-t);
      app.renderNextFrame=true;
    }
    if(low!==settings.low||quality!==settings.profile||scale!==settings.scale||adaptive!==settings.adaptive) resize();
    if(sun.light.shadowResolution!==Math.min(device.maxTextureSize||2048,settings.shadowSize)||
        settings.effectiveFilter!==Math.min(settings.filterLevel,maxFilter))surfaceQuality();
    if(evening!==settings.dusk)atmosphere(settings.dusk);
    const intensity=(evening?1.48:1.65)*settings.exposure;
    if(camera.camera.farClip!==settings.far||sun.light.intensity!==intensity){
      camera.camera.farClip=settings.far;
      sun.light.intensity=intensity;
      app.renderNextFrame=true;
    }
    // A quick pause/resume or orientation change can occur between two
    // updates. Drop pre-interruption requests before consuming new input.
    if(input.cancelBuffered){
      input.cancelBuffered=false;
      gun.cancel();
      scene.player.cancelJump();
    }
    if(paused!==input.paused){
      governor.suspend();
      paused=input.paused;
      frames=0;
      start=performance.now();
      effects.pause(paused);
      if(paused){input.fire=false;meter?.pause();}
    }
    if(adaptive&&!paused){
      const next=governor.observe(dt);
      if(Math.abs(next-ratio)>.001){
        ratio=next;
        app.graphicsDevice.maxPixelRatio=ratio;
        app.resizeCanvas();
        shadowDirty=true;
      }
    }
    const target=input.focusAim ? 1 : 0;
    if(!paused)focus+=(target-focus)*(1-Math.exp(-16*dt));
    if((!target&&paused)||Math.abs(target-focus)<.002)focus=target;
    const fov=settings.fov*(1-.36*focus);
    const shadows=settings.shadows&&!low;
    if(sun.light.castShadows!==shadows||camera.camera.fov!==fov){
      shadowDirty=true;
      sun.light.castShadows=shadows;
      camera.camera.fov=fov;
      app.renderNextFrame=true;
    }
    if(!paused) app.renderNextFrame=true;
    const {player,stats,world}=scene;
    if(preview&&paused){
      camera.setPosition(16,8,20);
      camera.lookAt(-7,3,0);
    }
    if(paused&&app.renderNextFrame&&scene.detail(camera.getPosition(),settings.effective,fov,stats))shadowDirty=true;
    if(!paused){
      if(preview){preview=false;mount.enabled=true;player.position();}
      player.look(input,settings);
      // Holding the touch trigger never queues a shot on release.
      if(input.fire||(input.repeatFire&&!stats.reload&&canRepeat(stats,settings))) gun.fire();
      input.fire=false;
      const air=settings.challenge&&settings.goalMode==='air';
      const assisted=air&&stats.airWindow>0;
      const elapsed=Math.min(dt,.15)*(assisted ? .18 : input.slow ? .25 : 1);
      accumulator+=elapsed;
      world.gravity.y=-settings.gravity;
      const updateStart=meter?performance.now():0;
      let playerMs=0,physicsMs=0,groundTime=0;
      scene.stats.meshMs=0;
      while(accumulator>=tuning.step){
        const sampleBoundary=meter?.step(scene,gun,input);
        const t=meter?performance.now():0;
        player.tick(input,tuning.step,settings.gravity);
        groundTime+=player.pace*tuning.step;
        const moved=meter?performance.now():0;
        physics.step(tuning.step);
        if(meter){playerMs+=moved-t;physicsMs+=performance.now()-moved;}
        gun.tick(tuning.step);
        scene.afterStep(tuning.step);
        resolveAttempt(stats,gun.inFlight);
        resolveCircuit(stats,gun.inFlight);
        if(air){
          const cue=advanceAir(stats,tuning.step);
          if(cue==='ready')gun.cancel();
          if(cue)effects.airCue(cue);
        }else{
          stats.airBaseline=stats.airHits;
          stats.airWindow=0;
          stats.airReady=!stats.groups;
        }
        accumulator-=tuning.step;
        if(sampleBoundary)break;
      }
      const syncStart=meter?performance.now():0;
      scene.sync(elapsed);
      // Capture before view-dependent particle culling and billboard packing.
      if(qaView){
        camera.setPosition(...qaView.pos);
        camera.lookAt(...qaView.target);
        qaView=null;
      }
      if(scene.detail(camera.getPosition(),settings.effective,fov,stats))shadowDirty=true;
      const effectsStart=meter?performance.now():0;
      effects.update(elapsed,{sheltered:stats.sheltered,landing:player.landed(),focus,reload:stats.reload,groundTime,pace:player.pace,run:input.run&&!player.crouched,crouch:player.crouched});
      if(meter){
        const end=performance.now();
        meter.frame(scene,effects,settings,tuning.step*1000,physicsMs,playerMs,
          end-updateStart,effectsStart-syncStart,end-effectsStart);
      }
    }
    if(app.renderNextFrame)sky(evening);
    // A stationary camera with no live debris reuses the directional shadow map.
    if(shadows){
      const view=camera.getWorldTransform().data;
      if(!lastView.every((v,i)=>Math.abs(v-view[i])<(i>=12?.08:.0001)))shadowDirty=true;
      if(shadowDirty||stats.rubbleMoved||stats.movingDebris||stats.groups||stats.visualGroups||stats.meshMs||hadMotion){
        sun.light.shadowUpdateMode=pc.SHADOWUPDATE_THISFRAME;
        lastView.set(view);
        shadowDirty=false;
      }
      hadMotion=!!(stats.movingDebris||stats.groups||stats.visualGroups);
    }
    if(!paused)frames++;
    const now=performance.now();
    if(now-start>=500){
      fps=Math.round(frames*1000/(now-start));start=now;frames=0;
    }
    ui.update(stats,fps,scene.player.crouched);
  });
  if(options.has('qa')){
    window.qaRubblePoint=()=>scene.rubblePoint();
    window.qaNextView=(pos,target)=>{qaView={pos,target};};
    window.qaTrees=()=>scene.fallenTrees();
    window.qaHit=(x,y,z)=>scene.blast(new pc.Vec3(x,y,z));
    // QA changes only the launch pose. The projectile still travels and
    // queries the same Rapier world as an ordinary camera shot.
    window.qaFireFrom=(from,to)=>{
      const start=new pc.Vec3(...from);
      gun.fire(start,new pc.Vec3(...to).sub(start));
    };
    // Give the dynamic chassis a reproducible approach. No contact or
    // damage is injected here. Rapier still owns each subsequent step.
    window.qaRollWreck=(position,velocity,rotation={x:0,y:0,z:0,w:1})=>{
      const body=scene.firstWreck();
      if(!body)return false;
      body.setTranslation(position,true);
      body.setRotation(rotation,true);
      body.setAngvel({x:0,y:0,z:0},true);
      body.setLinvel(velocity,true);
      return true;
    };
    window.qaProbe=(x,y,z,down=false)=>{
      const ray=new scene.R.Ray({x,y,z},down?{x:0,y:-1,z:0}:{x:0,y:0,z:-1});
      return scene.world.castRay(ray,4,true)?.timeOfImpact??null;
    };
  }
  if(diagnose){
    window.inspectRange=()=>({...scene.stats,pendingShot:gun.pending,activeScenario:scene.scenario,particles:effects.activeParticles(),
      activeLeaves:effects.activeLeaves(),submittedParticles:effects.submittedParticles(),peakDust:effects.peakDust(),fov:camera.camera.fov,running:input.run&&!scene.player.crouched,crouched:scene.player.crouched,wheels:scene.wheels(),wheelMasks:scene.wheelMasks(),attachedTyres:scene.attachedTyres(),wreckSource:scene.wreckSource(),cargo:scene.cargo(),sections:scene.positions(),wrecks:scene.wrecks().length,wreckPosition:scene.wrecks()[0],position:camera.getPosition().toArray(),
      direction:camera.forward.toArray(),colliders:scene.world.colliders.len(),
      settings:{...settings},fps});
  }
  app.renderNextFrame=true;
  ready=true;
  app.start();
  if(!missing)ui.ready();
}
boot().catch(error=>{console.error(error);ui.error(error.message);});
