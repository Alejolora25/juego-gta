import * as pc from 'playcanvas';
import {jumpWindow} from './jump.js';
import {tuning} from './config.js';

export function createPlayer(world,R,camera){
  const body=world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased()
    .setTranslation(0,tuning.start.y,tuning.start.z));
  const collider=world.createCollider(R.ColliderDesc.capsule(.54,.34),body);
  const controller=world.createCharacterController(.018);
  controller.enableSnapToGround(.2);
  controller.enableAutostep(.28,.18,false);
  controller.setApplyImpulsesToDynamicBodies(true);
  const drone=new pc.Vec3();
  const jump=jumpWindow();
  const standingShape=new R.Capsule(.54,.34);
  let landing=0,pace=0;
  let moving=false,yaw=0,pitch=0,vy=0,flight=false,short=false,eye=.72;
  const bound=v=>pc.math.clamp(v,-tuning.bounds,tuning.bounds);
  function look(input,settings){
    const gain=settings.sensitivity*.115*(input.focusAim ? settings.focusGain : 1);
    yaw=(yaw-input.lookX*gain)%360;
    pitch=pc.math.clamp(pitch-input.lookY*gain,-87,87);
    input.lookX=input.lookY=0;
    camera.setEulerAngles(pitch,yaw,0);
  }
  function tick(input,dt,gravity){
    const a=yaw*Math.PI/180;
    if(input.fly&&!flight) drone.copy(camera.getPosition());
    flight=input.fly;
    moving=false;
    pace=0;
    if(flight){
      // Project forward on the view, then cap the combined three-axis
      // intent. A steep look no longer doubles travel when ascending.
      const tilt=pitch*Math.PI/180,forward=input.z*Math.cos(tilt);
      const vertical=input.z*Math.sin(tilt)+Number(!!input.ascend)-Number(input.crouch);
      const flightSpeed=(input.run?9:4.8)*dt/Math.max(1,Math.hypot(input.x,forward,vertical));
      drone.x=bound(drone.x+(input.x*Math.cos(a)-forward*Math.sin(a))*flightSpeed);
      drone.z=bound(drone.z-(forward*Math.cos(a)+input.x*Math.sin(a))*flightSpeed);
      drone.y=pc.math.clamp(drone.y+vertical*flightSpeed,.4,55);
      jump.clear();
      input.jump=false;
      return;
    }
    const p=body.translation();
    if(short!==!!input.crouch){
      const diff=short?.35:-.35;
      const target={x:p.x,y:p.y+diff,z:p.z};
      if(!short||!world.intersectionWithShape(target,body.rotation(),standingShape,undefined,undefined,collider)){
        short=!short;
        collider.setHalfHeight(short?.19:.54);
        body.setTranslation(target,true);
        p.y=target.y;
        eye-=diff;
      }
    }
    // While a low ceiling prevents standing, releasing the button does
    // not change the actual movement, footfall cadence or head clearance.
    const speed=(short?2.3:input.run?9:4.8)*dt/Math.max(1,Math.hypot(input.x,input.z));
    const dx=(input.x*Math.cos(a)-input.z*Math.sin(a))*speed;
    const dz=(-input.z*Math.cos(a)-input.x*Math.sin(a))*speed;
    eye+=((short?.36:.72)-eye)*.32;
    // Keep the eased camera in open space. During the few ticks in which
    // it can still extend above the capsule, check the next head position.
    if(short&&eye>.49){
      const ray=new R.Ray({x:p.x+dx,y:p.y,z:p.z+dz},{x:0,y:1,z:0});
      const ceiling=world.castRay(ray,eye+.04,true,undefined,undefined,collider);
      if(ceiling)eye=Math.max(.36,ceiling.timeOfImpact-.04);
    }
    if(jump.step(input.jump,controller.computedGrounded(),vy>0,dt)) vy=7;
    input.jump=false;
    vy-=gravity*dt;
    controller.computeColliderMovement(collider,{x:bound(p.x+dx)-p.x,y:vy*dt,z:bound(p.z+dz)-p.z});
    const m=controller.computedMovement();
    if(controller.computedGrounded()&&vy<-4)landing=Math.max(landing,-vy);
    if(controller.computedGrounded()&&vy<0||vy>0&&m.y<vy*dt-.001) vy=0;
    // Use actual grounded travel after Rapier slides the capsule. A slow
    // thumb or a blocked path must not produce full-speed footsteps.
    const travel=Math.hypot(m.x,m.z);
    moving=controller.computedGrounded()&&travel>.006&&dx*dx+dz*dz>.000036;
    if(moving)pace=Math.min(1,travel/speed);
    body.setNextKinematicTranslation({x:p.x+m.x,y:p.y+m.y,z:p.z+m.z});
  }
  function position(shake=0){
    const p=flight?drone:body.translation();
    camera.setPosition(p.x,p.y+(flight?0:eye)+shake,p.z);
  }
  position();
  camera.setEulerAngles(0,0,0);
  function reset(){
    jump.clear();
    landing=pace=yaw=pitch=vy=0;
    flight=short=moving=false;
    eye=.72;
    collider.setHalfHeight(.54);
    const start={x:0,y:tuning.start.y,z:tuning.start.z};
    body.setTranslation(start,true);
    body.setNextKinematicTranslation(start);
    camera.setEulerAngles(0,0,0);
    position();
  }
  // Consume once after all fixed steps in the render frame.
  function landed(){const speed=landing;landing=0;return speed;}
  return {body,collider,look,tick,position,reset,landed,cancelJump:jump.clear,get moving(){return moving;},get pace(){return pace;},get crouched(){return short&&!flight;}};
}
