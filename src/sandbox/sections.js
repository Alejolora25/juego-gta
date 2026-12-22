import * as pc from 'playcanvas';

// A detached island uses one rigid body and one visual batch. Local boxes retain
// holes. Keep section budgets separate from the small cosmetic debris queue.
export function sections({world,R,geometry,effects,stats,settings,random,scatter,settle}){
  const active=[];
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
    for(const p of parts){
      p.state='falling';
      world.createCollider(R.ColliderDesc.cuboid(p.w/2,p.h/2,p.d/2)
        .setTranslation(p.x-center.x,p.y-center.y,p.z-center.z)
        .setDensity(.65).setFriction(.8),body);
    }
    body.setAngvel({x:random()-.5,y:.12,z:random()-.5},true);
    active.push({node,body,center,parts,peakFall:0,age:0});
    stats.groupsCreated++;
    stats.maxCompound=Math.max(stats.maxCompound,parts.length);
    effects.explode(center,parts.length,'collapse');
    while(active.length>(settings.low?4:8))retire(active[0]);
  }

  function update(dt,chain){
    if(!active.length)return;
    for(const section of [...active]){
      if(!active.includes(section))continue;
      const {body,node,parts,center}=section;
      const t=body.translation(),q=body.rotation();
      node.setPosition(t.x,t.y,t.z);
      node.setRotation(q.x,q.y,q.z,q.w);
      section.age+=dt;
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
          const samples=Math.min(parts.length,settings.low?8:18);
          for(let j=0;j<samples;j++){
            const p=parts[Math.floor(j*parts.length/samples)];
            const pos=new pc.Vec3(p.x,p.y,p.z).sub(center);
            rotation.transformVector(pos,pos).add(t);
            scatter({...p,x:pos.x,y:pos.y,z:pos.z},point);
          }
          stats.secondary++;
          effects.explode(point,parts.length,'collapse');
          const handle=contact.other.handle;
          retire(section);
          chain(handle,point);
          continue;
        }
      }
      if(section.age>18)retire(section);
    }
    stats.groups=active.length;
  }
  return {release,update,clear(){while(active.length)retire(active.at(-1),false);},positions:()=>active.map(s=>s.node.getPosition().toArray()),
    destroy(){for(const s of active)s.node.destroy();}};
}
