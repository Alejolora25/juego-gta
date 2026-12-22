import * as pc from 'playcanvas';
import {buildCity} from './city.js';
import {sections} from './sections.js';
import {damage,integrityClock,structureIndex,spatialIndex} from './destruction.js';
import {createGeometry,primitives} from './geometry.js';
import {createPlayer} from './player.js';
import {tuning} from './config.js';

export function createWorld(app,camera,physics,settings,effects,random=Math.random){
  const {world,rapier:R}=physics;
  const parts=[], debris=[], marks=[], objects=primitives(app);
  const stats={groups:0,groupsCreated:0,secondary:0,chains:0,maxCompound:0,destroyed:0,shots:0,collapses:0,debris:0,ammo:tuning.capacity,reload:0};
  const player=createPlayer(world,R,camera);
  physics.addFloor(420);
  parts.push({kind:'decor',x:0,y:-.12,z:0,w:400,h:.22,d:400,color:'#657477'});
  buildCity(part=>parts.push(part),settings.scenario);
  const groups=structureIndex(parts),near=spatialIndex(parts);
  const integrity=integrityClock(groups);
  stats.unstable=stats.cascades=stats.score=0;
  const fixed=new Map();
  for(const p of parts){
    if(p.kind==='decor') continue;
    p.collider=world.createCollider(R.ColliderDesc.cuboid(p.w/2,p.h/2,p.d/2)
      .setTranslation(p.x,p.y,p.z).setFriction(.73));
    fixed.set(p.collider.handle,p);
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
    const node=large?geometry.batch([part],part):objects.spawn('box',part.color,...point,w,h,d);
    if(large)node.setPosition(...point);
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
    debris.push({node,body,kind:part.kind,large,time:tuning.lifetime,falling:false});
  }
  const limit=()=>settings.debrisLimit??(settings.low?tuning.mobileDebris:tuning.debris);
  // Leave a cheap, non-blocking pile after a collapse even when Rapier debris expires.
  const piles=[];
  function rubble(point){
    const chips=Array.from({length:18},(_,i)=>{
      const angle=i*2.4,r=Math.sqrt(i)*.53;
      const h=.06+.18*(1-i/18);
      return {x:point.x+Math.cos(angle)*r,y:.04+h/2,z:point.z+Math.sin(angle)*r,
        w:.35+.15*(i%3),h,d:.45+.12*(i%4),color:['#70685b','#878375','#b5aa94'][i%3]};
    });
    piles.push(geometry.batch(chips));
    if(piles.length>12)piles.shift().destroy();
    stats.piles=piles.length;
  }
  function scatter(p,point){
    if(debris.length>=limit()) remove(debris.shift());
    fragment(p,point,false);
  }
  const falling=sections({world,R,geometry,effects,stats,settings,random,scatter});
  function blast(origin,radius=tuning.radius,tiles=null){
    const {broken,collapses}=damage(tiles??near(origin,radius),groups,origin,radius);
    const removed=broken.concat(collapses.flatMap(c=>c.pieces));
    stats.collapses+=collapses.length;
    stats.destroyed+=removed.length;
    for(const p of removed){
      p.dead=true;
      p.state='broken';
      fixed.delete(p.collider.handle);
      world.removeCollider(p.collider,true);
      geometry.dirty.add(p.cell);
    }
    for(const id of new Set(removed.map(p=>p.group).filter(Boolean)))integrity.inspect(id);
    stats.unstable=integrity.size;
    stats.score+=removed.length*10+collapses.length*250+broken.filter(p=>p.kind==='car').length*50;
    const start=performance.now();
    geometry.flush();
    for(const c of collapses)falling.release(c.pieces);
    stats.meshMs=(stats.meshMs??0)+performance.now()-start;
    for(const piece of debris){
      const v=piece.body.translation();
      const dir=new pc.Vec3(v.x,v.y,v.z).sub(origin);
      if(dir.length()<tuning.radius*1.5){
        dir.y+=1;
        piece.body.applyImpulse(dir.normalize().mulScalar(piece.body.mass()*5),true);
      }
    }
    const distant=camera.getPosition().distance(origin)>35;
    const count=Math.min(limit(),broken.length*(distant?1:4));
    while(debris.length+count>limit()) remove(debris.shift());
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
    const kind=vehicles.length?'car':broken.some(p=>p.kind==='glass')?'glass':broken[0]?.kind;
    effects.explode(origin,broken.length,kind);
    shake=.15;
  }
  function afterStep(dt){
    integrity.advance(dt,tiles=>{
      stats.cascades++;
      const p=tiles[0];
      // The input is restricted to the remaining tiles, so the next deck stays intact.
      blast(new pc.Vec3(p.x,p.y,p.z),Infinity,tiles);
    });
    falling.update(dt,(handle,point)=>{
      if(point.y<1.2)rubble(point);
      const p=fixed.get(handle);
      if(p&&p.kind!=='solid'){
        stats.chains++;
        blast(point,1.9);
      }
    });
  }
  function sync(dt){
    while(debris.length>limit())remove(debris.shift());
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
        effects.collide(new pc.Vec3(t.x,t.y,t.z),p.kind);
        lastSound=.11;
      }
      p.falling=vy<-3;
    }
    stats.debris=debris.length;
    player.position(shake*.5*Math.cos(105*shake)*settings.effects);
    shake=Math.max(0,shake-dt);
  }
  function wrecks(){return debris.filter(piece=>piece.large).map(piece=>piece.node.getPosition().toArray());}
  return {wrecks,player,stats,sync,blast,objects,world,R,afterStep,positions:falling.positions,destroy(){
    falling.destroy();
    for(const p of debris) p.node.destroy();
    for(const node of piles)node.destroy();
    for(const node of marks) node.destroy();
    geometry.destroy();
    objects.destroy();
    world.free();
  }};
}
