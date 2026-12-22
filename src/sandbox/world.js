import * as pc from 'playcanvas';
import {buildCity} from './city.js';
import {damage,structureIndex} from './destruction.js';
import {createGeometry,primitives} from './geometry.js';
import {createPlayer} from './player.js';
import {tuning} from './config.js';

export function createWorld(app,camera,physics,settings,effects,random=Math.random){
  const {world,rapier:R}=physics;
  const parts=[], debris=[], marks=[], objects=primitives(app);
  const stats={destroyed:0,shots:0,collapses:0,debris:0,ammo:tuning.capacity,reload:0};
  const player=createPlayer(world,R,camera);
  physics.addFloor(420);
  parts.push({kind:'decor',x:0,y:-.12,z:0,w:400,h:.22,d:400,color:'#657477'});
  buildCity(part=>parts.push(part),settings.scenario);
  const groups=structureIndex(parts);
  for(const p of parts){
    if(p.kind==='decor') continue;
    p.collider=world.createCollider(R.ColliderDesc.cuboid(p.w/2,p.h/2,p.d/2)
      .setTranslation(p.x,p.y,p.z).setFriction(.73));
  }
  const geometry=createGeometry(app,parts);
  physics.step(tuning.step);
  let shake=0,lastSound=0;
  const remove=piece=>{
    piece.node.destroy();
    world.removeRigidBody(piece.body);
  };
  function fragment(part,origin,large){
    const size=large?1:.15+random()*.28;
    const [w,h,d]=[part.w,part.h,part.d].map(v=>Math.min(v,Math.max(.09,size*v)));
    const point=[part.x,part.y,part.z].map((c,i)=>c+([part.w-w,part.h-h,part.d-d][i])*(random()-.5));
    const node=objects.spawn('box',large?'#303f46':part.color,...point,w,h,d);
    if(large){
      // Keep the cabin and wheels on a tumbling wreck. Small parts fall separately.
      for(const [x,y,z,a,b,c,color] of part.details){
        if(a<.2&&b<.25) continue;
        const detail=objects.spawn('box',color,0,0,0,a,b,c);
        detail.reparent(node);
        detail.setLocalScale(a/w,b/h,c/d);
        detail.setLocalPosition(x/w,y/h,z/d);
      }
    }
    const body=world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(...point)
      .setLinearDamping(.26).setAngularDamping(.6));
    world.createCollider(R.ColliderDesc.cuboid(w/2,h/2,d/2).setDensity(large?1.4:.7)
      .setRestitution(.24).setFriction(.68),body);
    const away=new pc.Vec3(...point).sub(origin);
    const speed=tuning.impulse*body.mass()*(large?.63:1)/(1+away.length()*.18);
    away.y=Math.abs(away.y)+1;
    away.x+=random()*2-1;
    away.z+=random()*2-1;
    body.applyImpulse(away.normalize().mulScalar(speed),true);
    body.setAngvel({x:random()*7,y:random()*4,z:random()*8-4},true);
    debris.push({node,body,large,time:tuning.lifetime,falling:false});
  }
  function blast(origin){
    const {broken,collapses}=damage(parts,groups,origin,tuning.radius);
    stats.collapses+=collapses.length;
    stats.destroyed+=broken.length;
    const limit=settings.low?tuning.mobileDebris:tuning.debris;
    for(const p of broken){
      p.dead=true;
      world.removeCollider(p.collider,true);
      geometry.dirty.add(p.cell);
    }
    const start=performance.now();
    geometry.flush();
    stats.meshMs=(stats.meshMs??0)+performance.now()-start;
    for(const piece of debris){
      const v=piece.body.translation();
      const dir=new pc.Vec3(v.x,v.y,v.z).sub(origin);
      if(dir.length()<tuning.radius*1.5){
        dir.y+=1;
        piece.body.applyImpulse(dir.normalize().mulScalar(piece.body.mass()*5),true);
      }
    }
    const count=Math.min(limit,broken.length*4);
    while(debris.length+count>limit) remove(debris.shift());
    const vehicles=broken.filter(p=>p.kind==='car');
    for(let i=0;i<count;i++){
      const p=vehicles[i]??broken[Math.floor(i*broken.length/count)];
      fragment(p,origin,i<vehicles.length);
    }
    if(origin.y<.16){
      const mark=objects.spawn('cylinder','#302e2e',origin.x,.09,origin.z,2.2,.012,2.2);
      marks.push(mark);
      if(marks.length>20) marks.shift().destroy();
    }
    effects.explode(origin,broken.length);
    shake=.15;
  }
  function sync(dt){
    lastSound-=dt;
    for(let i=debris.length-1;i>=0;i--){
      const p=debris[i];
      p.time-=dt;
      if(p.time<=0){remove(p);debris.splice(i,1);continue;}
      if(p.body.isSleeping()) continue;
      const t=p.body.translation(),r=p.body.rotation();
      p.node.setPosition(t.x,t.y,t.z);
      p.node.setRotation(r.x,r.y,r.z,r.w);
      const vy=p.body.linvel().y;
      if(p.falling&&vy>-.4&&lastSound<=0){
        effects.collide(new pc.Vec3(t.x,t.y,t.z));
        lastSound=.11;
      }
      p.falling=vy<-3;
    }
    stats.debris=debris.length;
    shake=Math.max(0,shake-dt);
    player.position(shake*(random()-.5)*settings.effects);
  }
  function wrecks(){return debris.filter(piece=>piece.large).map(piece=>piece.node.getPosition().toArray());}
  return {wrecks,player,stats,sync,blast,objects,world,R,destroy(){
    for(const p of debris) p.node.destroy();
    for(const node of marks) node.destroy();
    geometry.destroy();
    objects.destroy();
    world.free();
  }};
}
