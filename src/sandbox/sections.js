import {firstContact} from './contact.js';
import {detachedMotion,cutIsland,splitOnLanding} from './destruction.js';
import * as pc from 'playcanvas';

// A detached island uses one rigid body and one visual batch. Local boxes retain
// holes. Keep section budgets separate from the small cosmetic debris queue.
export function sections({world,R,geometry,effects,stats,settings,random,scatter,settle,clearance}){
  const active=[],visual=[];
  function count(){
    stats.groups=active.length;
    stats.visualGroups=visual.length;
  }
  function finishVisual(section,keep){
    if(keep){
      settle(section.parts,section.center,section.node);
      stats.visualSettled++;
    }
    section.node.destroy();
    visual.splice(visual.indexOf(section),1);
    for(const part of section.parts)part.state='rubble';
  }
  function smallest(list){
    return list.reduce((a,b)=>a.parts.length<=b.parts.length?a:b);
  }
  // Keep the large islands interactive. Small overflow islands retain their
  // existing mesh and fall as scenery, without colliders or secondary hits.
  function budget(){
    const cap=settings.low?4:8;
    while(active.length>cap){
      const s=smallest(active);
      const velocity=s.body.linvel();
      s.speed=-velocity.y;
      // Budgeting can interrupt an update before the render transform is synced.
      const pos=s.body.translation(),q=s.body.rotation();
      s.node.setPosition(pos.x,pos.y,pos.z);
      s.node.setRotation(q.x,q.y,q.z,q.w);
      s.target=clearance(s.parts,s.center,s.node);
      world.removeRigidBody(s.body);
      s.body=null;
      active.splice(active.indexOf(s),1);
      s.age=0;
      visual.push(s);
    }
    while(visual.length>cap)finishVisual(smallest(visual),true);
    count();
  }
  function retire(section,keep=true){
    if(keep)settle(section.parts,section.center,section.node);
    section.node.destroy();
    world.removeRigidBody(section.body);
    active.splice(active.indexOf(section),1);
    for(const p of section.parts)p.state='rubble';
  }
  function release(parts,motion=null){
    const center=motion?.center??new pc.Vec3();
    if(!motion){
      for(const p of parts)center.add(p);
      center.mulScalar(1/parts.length);
    }
    const pos=motion?.pos??center;
    const node=geometry.batch(parts,center);
    node.setPosition(pos);
    const body=world.createRigidBody(R.RigidBodyDesc.dynamic()
      .setTranslation(pos.x,pos.y,pos.z).setAngularDamping(.5));
    if(motion){
      node.setRotation(motion.rotation);
      body.setRotation(motion.rotation,true);
    }
    const hulls=new Map();
    for(const p of parts){
      p.state='falling';
      hulls.set(p,world.createCollider(R.ColliderDesc.cuboid(p.w/2,p.h/2,p.d/2)
        .setTranslation(p.x-center.x,p.y-center.y,p.z-center.z)
        .setDensity(.65).setFriction(.8),body));
    }
    if(motion)body.setLinvel(motion.inherited.at(body.worldCom()),true);
    body.setAngvel(motion?.inherited.spin??{x:random()-.5,y:.12,z:random()-.5},true);
    // A tear voice follows the first falling batch. Never change the
    // immutable mesh pivot or replay that voice on a mid-air cut.
    const emitter=motion?null:center.clone();
    active.push({node,body,center,emitter,parts,hulls,peakFall:motion?.peakFall??0,age:0,split:motion?.split??false});
    stats.groupsCreated++;
    stats.maxCompound=Math.max(stats.maxCompound,parts.length);
    if(emitter)effects.separate(emitter,parts);
    budget();
  }

  // A pulse can carve a moving mesh. Rebuild only its connected remnants
  // with the same local pivot, and pass the parent's motion to the shards.
  function hit(collider,point,reach){
    if(!active.length)return [];
    const parent=collider.parent();
    if(!parent)return [];
    const s=active.find(item=>item.body.handle===parent.handle);
    if(!s)return [];
    const target=s.parts.find(p=>s.hulls.get(p).handle===collider.handle);
    if(!target)return [];
    const {body,center,peakFall,split}=s;
    const pos=new pc.Vec3().copy(body.translation());
    const q=body.rotation(),rotation=new pc.Quat(q.x,q.y,q.z,q.w);
    const local=rotation.clone().invert().transformVector(point.clone().sub(pos)).add(center);
    const {cut,islands}=cutIsland(s.parts,target,local,reach);
    const inherited=detachedMotion(body);
    retire(s,false);
    for(const pieces of islands)release(pieces,{center,pos,rotation,inherited,peakFall,split});
    const n=Math.min(cut.length,settings.low?6:12);
    for(let i=0;i<n;i++){
      const tile=cut[Math.floor(i*cut.length/n)];
      const at=rotation.transformVector(new pc.Vec3(tile.x,tile.y,tile.z).sub(center)).add(pos);
      scatter({...tile,x:at.x,y:at.y,z:at.z},point,inherited.at(at));
    }
    stats.airHits++;
    stats.airPanels+=cut.length;
    count();
    return cut;
  }

  function update(dt,chain){
    if(!active.length&&!visual.length)return;
    if(active.length>4||visual.length>4)budget();
    for(let i=visual.length-1;i>=0;i--){
      const s=visual[i];
      s.age+=dt;
      s.speed+=Math.abs(settings.gravity)*dt;
      const target=s.target;
      const amount=Math.min(target.drop,s.speed*dt);
      s.node.translate(0,-amount,0);
      s.emitter?.copy(s.node.getPosition());
      target.drop-=amount;
      if(target.drop<=.001&&s.speed>=0){
        stats.visualContacts++;
        if(s.speed>2.5)effects.collide(target.point,target.kind,s.speed);
        finishVisual(s,true);
      }else if(s.age>18)finishVisual(s,true);
    }
    for(const section of [...active]){
      if(!active.includes(section))continue;
      const {body,node,parts,center}=section;
      const t=body.translation(),q=body.rotation();
      node.setPosition(t.x,t.y,t.z);
      section.emitter?.copy(t);
      node.setRotation(q.x,q.y,q.z,q.w);
      section.age+=dt;
      if(section.split&&section.age<.14)continue;
      const vy=body.linvel().y;
      // A wide roof can brake over several successive contacts with loose debris.
      // Keep the approach speed until a contact confirms the accumulated slowdown.
      section.peakFall=Math.max(section.peakFall,-vy);
      const slowdown=section.peakFall+vy;
      // A section can jam on other pieces before gaining speed.
      const jammed=section.age>1.6&&Math.abs(vy)<.35;
      if(jammed||section.peakFall>2.5&&slowdown>1.5){
        const contact=firstContact(world,body);
        if(contact){
          const point=new pc.Vec3().copy(contact.point);
          stats.contactLandings++;
          stats.lastLanding=point.toArray();
          const rotation=node.getRotation();
          const handle=contact.handle;
          const split=section.split?null:splitOnLanding(parts);
          const landed=split?.landed??parts;
          const samples=Math.min(landed.length,settings.low?8:18);
          for(let j=0;j<samples;j++){
            const p=landed[Math.floor(j*landed.length/samples)];
            const pos=new pc.Vec3(p.x,p.y,p.z).sub(center);
            rotation.transformVector(pos,pos).add(t);
            scatter({...p,x:pos.x,y:pos.y,z:pos.z},point);
          }
          stats.secondary++;
          effects.landing(point,landed,section.peakFall);
          if(split){
            // Keep the same body, pivot and transform. Removing lower hulls
            // lets the crest continue falling without adding another island.
            const inherited=detachedMotion(body);
            settle(landed,center,node);
            for(const p of landed){
              world.removeCollider(section.hulls.get(p),true);
              section.hulls.delete(p);
              p.state='rubble';
            }
            body.setLinvel(inherited.at(body.worldCom()),true);
            section.parts=split.retained;
            const next=geometry.batch(section.parts,center);
            next.setPosition(t.x,t.y,t.z);
            next.setRotation(rotation);
            section.node=next;
            node.destroy();
            section.split=true;
            section.age=section.peakFall=0;
            stats.stagedDrops++;
            stats.retainedPanels+=section.parts.length;
          }else retire(section);
          chain(handle,point);
          continue;
        }
      }
      if(section.age>18)retire(section);
    }
    count();
  }
  return {release,update,hit,
    clear(){
      while(active.length)retire(active.at(-1),false);
      while(visual.length)finishVisual(visual.at(-1),false);
      count();
    },
    supportsChanged(){
      // These overflow groups no longer have colliders. Keep their velocity
      // and remaining travel in sync with holes opened beneath them.
      for(const s of visual)s.target=clearance(s.parts,s.center,s.node);
    },
    eachNode(visit){
      for(const s of active)visit(s.node);
      for(const s of visual)visit(s.node);
    },
    positions:()=>[...active,...visual].map(s=>s.node.getPosition().toArray()),
    destroy(){for(const s of [...active,...visual])s.node.destroy();}
  };
}
