import {splitOnLanding} from './destruction.js';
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
      s.speed=Math.max(0,-velocity.y);
      s.drop=clearance(s.parts,s.center,s.node);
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
  function release(parts){
    const center=new pc.Vec3();
    for(const p of parts)center.add(p);
    center.mulScalar(1/parts.length);
    const node=geometry.batch(parts,center);
    node.setPosition(center);
    const body=world.createRigidBody(R.RigidBodyDesc.dynamic()
      .setTranslation(center.x,center.y,center.z).setAngularDamping(.5));
    const hulls=new Map();
    for(const p of parts){
      p.state='falling';
      hulls.set(p,world.createCollider(R.ColliderDesc.cuboid(p.w/2,p.h/2,p.d/2)
        .setTranslation(p.x-center.x,p.y-center.y,p.z-center.z)
        .setDensity(.65).setFriction(.8),body));
    }
    body.setAngvel({x:random()-.5,y:.12,z:random()-.5},true);
    active.push({node,body,center,parts,hulls,peakFall:0,age:0,split:false});
    stats.groupsCreated++;
    stats.maxCompound=Math.max(stats.maxCompound,parts.length);
    effects.explode(center,parts.length,'collapse');
    budget();
  }

  function update(dt,chain){
    if(!active.length&&!visual.length)return;
    if(active.length>4||visual.length>4)budget();
    for(let i=visual.length-1;i>=0;i--){
      const s=visual[i];
      s.age+=dt;
      s.speed+=Math.abs(settings.gravity)*dt;
      const amount=Math.min(s.drop,s.speed*dt);
      s.node.translate(0,-amount,0);
      s.drop-=amount;
      if(s.drop<=.001||s.age>18)finishVisual(s,true);
    }
    for(const section of [...active]){
      if(!active.includes(section))continue;
      const {body,node,parts,center}=section;
      const t=body.translation(),q=body.rotation();
      node.setPosition(t.x,t.y,t.z);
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
        // Do not mutate the solver in a callback.
        let contact=null;
        for(let i=0;i<body.numColliders()&&!contact;i++){
          const collider=body.collider(i);
          world.contactPairsWith(collider,other=>{
            if(!contact)contact={other,point:collider.translation()};
          });
        }
        if(contact){
          const point=new pc.Vec3(contact.point.x,contact.point.y,contact.point.z);
          const rotation=node.getRotation();
          const handle=contact.other.handle;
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
          effects.explode(point,landed.length,'collapse');
          if(split){
            // Keep the same body, pivot and transform. Removing lower hulls
            // lets the crest continue falling without adding another island.
            settle(landed,center,node);
            for(const p of landed){
              world.removeCollider(section.hulls.get(p),true);
              section.hulls.delete(p);
              p.state='rubble';
            }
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
  return {release,update,
    clear(){
      while(active.length)retire(active.at(-1),false);
      while(visual.length)finishVisual(visual.at(-1),false);
      count();
    },
    positions:()=>[...active,...visual].map(s=>s.node.getPosition().toArray()),
    destroy(){for(const s of [...active,...visual])s.node.destroy();}
  };
}
