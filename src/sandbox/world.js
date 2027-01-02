import {exposeEdges,restoreEdges} from './occlusion.js';
import {contactShade} from './contactShade.js';
import {channel} from './channel.js';
import {firstContact} from './contact.js';
import {scorchField} from './scorch.js';
import {targetFlags,totalScore} from './challenge.js';
import {createChips} from './shards.js';
import * as pc from 'playcanvas';
import {buildCity,surfaceAt} from './city.js';
import {lowCorner,rubbleField} from './rubble.js';
import {sections} from './sections.js';
import {detachedMotion,damage,integrityClock,structureIndex,spatialIndex} from './destruction.js';
import {createGeometry} from './geometry.js';
import {createPlayer} from './player.js';
import {tuning} from './config.js';

export function createWorld(app,camera,physics,settings,effects,random=Math.random){
  const {world,rapier:R}=physics;
  const parts=[], debris=[], marks=scorchField(app);
  const chips=createChips(app,120);
  const stats={rubbleShade:0,rubbleLifted:0,waterLandings:0,quenched:0,steamPuffs:0,heavyLandings:0,wakes:0,stripped:0,warningPuffs:0,lastPulse:null,droppingPiles:0,rubbleLandings:0,streetShade:0,movingShade:0,splashes:0,vehicleHits:0,lastVehicleHit:null,sheltered:false,contactLandings:0,lastLanding:null,feedback:null,traces:0,airHits:0,airPanels:0,targets:0,circuitResult:null,circuitShots:0,stagedDrops:0,retainedPanels:0,chipBatches:0,chipUploads:0,chipCount:0,movingDebris:0,coolWrecks:0,groups:0,visualGroups:0,visualSettled:0,visualContacts:0,groupsCreated:0,secondary:0,chains:0,maxCompound:0,destroyed:0,shots:0,collapses:0,debris:0,ammo:tuning.capacity,reload:0};
  const player=createPlayer(world,R,camera);
  physics.addFloor(420);
  parts.push({kind:'decor',x:0,y:-.12,z:0,w:400,h:.22,d:400,color:'#657477'});
  buildCity(part=>parts.push(part),settings.scenario);
  const groups=structureIndex(parts),near=spatialIndex(parts);
  let integrity=integrityClock(groups);
  stats.unstable=stats.cascades=stats.score=stats.carsBroken=0;
  stats.won=stats.pending=false;
  stats.attemptScore=0;
  stats.result=null;
  stats.airReady=true;
  stats.airBaseline=stats.airWindow=stats.airRecord=0;
  const pristine={...stats};
  const fixed=new Map();
  // Audio uses the surviving architecture only. The listener, fragments
  // and the wall at the actual impact point must not muffle that impact.
  const soundBarrier=collider=>!!fixed.get(collider.handle)?.group;
  function obstructed(from,to,distance){
    if(distance<1.1)return false;
    const direction={x:(to.x-from.x)/distance,y:(to.y-from.y)/distance,z:(to.z-from.z)/distance};
    return !!world.castRay(new R.Ray(from,direction),distance-.45,false,
      undefined,undefined,player.collider,undefined,soundBarrier);
  }
  const scenario=settings.scenario;
  function hull(rings){
    const points=[];
    for(const [y,a,b,w] of rings){
      for(const x of [a,b])points.push(x,y,-w,x,y,w);
    }
    return R.ColliderDesc.convexHull(new Float32Array(points));
  }
  function chassis(part,emit,wreck=false){
    const rings=part.shell.slice();
    // Parked vehicles keep their cheap original contact envelope. Wrecks
    // rest on the underside and the two tyres that are still attached.
    if(wreck)rings[0]=[-.49,-1.98,1.98,.885];
    if(wreck&&part.model==='freight')rings.pop();
    const [height,a,b,w]=rings[6];
    rings[6]=[height*(wreck?.63:1)+.065,a,b,w];
    if(wreck&&part.model==='freight'){
      // The empty bed has no sloping invisible lid after release.
      emit(hull(rings.slice(0,5)),0,0,0);
      emit(hull(rings.slice(5)),0,0,0);
      return;
    }
    if(part.model!=='pickup'){
      emit(hull(rings),0,0,0);
      return;
    }
    // One convex hull would fill the space between the cab and tailgate.
    // Use five shapes on the same body, all owned by the same game piece.
    const base=rings.slice(0,5);
    base.push([.332,.44,1.88,.8]);
    emit(hull(base),0,0,0);
    emit(hull(rings.slice(5)),0,0,0);
    for(const s of [-1,1])emit(R.ColliderDesc.cuboid(.75,.155,.074),1.18,.485,s*.845);
    emit(R.ColliderDesc.cuboid(.07,.14,.82),1.88,.46,0);
  }
  function attach(p){
    function place(shape,x,y,z){
      const collider=world.createCollider(shape.setTranslation(p.x+x,p.y+y,p.z+z).setFriction(.73));
      fixed.set(collider.handle,p);
      if(p.shell)p.hulls.push(collider);
      else p.collider=collider;
    }
    if(p.shell){
      p.hulls=[];
      chassis(p,place);
    }else place(R.ColliderDesc.cuboid(p.w/2,p.h/2,p.d/2),0,0,0);
  }
  function detach(collider){
    fixed.delete(collider.handle);
    world.removeCollider(collider,true);
  }
  for(const p of parts)if(p.kind!=='decor')attach(p);
  const geometry=createGeometry(app,parts);
  const tide=channel(app);
  physics.step(tuning.step);
  let shake=0,lastSound=0;
  const remove=piece=>{
    piece.node?.destroy();
    world.removeRigidBody(piece.body);
  };
  // Wrecks and detached cargo share the physics limit with loose fragments. Never
  // retire a whole vehicle to make room for a small visual chip.
  function makeRoom(){
    let index=debris.findIndex(p=>!p.large&&!p.cargo&&!p.tree);
    if(index<0)index=debris.findIndex(p=>p.tree);
    if(index<0)return false;
    remove(debris.splice(index,1)[0]);
    return true;
  }
  // A single mutable world-space point serves the smoke and positional tail.
  // Only the source follows the body. Already emitted particles stay behind.
  function trackDamage(piece){
    const {node,emitter,car}=piece;
    emitter.set(car.rearDamage?1.65:-1.49,.47,car.flank*.63);
    node.getRotation().transformVector(emitter,emitter).add(node.getPosition());
    emitter.y=Math.max(.09,emitter.y);
  }
  // Exchange one wood chip for the moving tree. Keep the closed crown and
  // trunk in one batch. Both colliders share the same Rapier transform.
  function topple(tree,origin){
    const {x,y,z,h}=tree;
    const node=geometry.batch([tree],tree);
    node.setPosition(x,y,z);
    const body=world.createRigidBody(R.RigidBodyDesc.dynamic()
      .setTranslation(x,y,z).setLinearDamping(.32).setAngularDamping(.68));
    world.createCollider(R.ColliderDesc.cuboid(.24,h*.5,.24).setFriction(.85),body);
    world.createCollider(R.ColliderDesc.ball(1.21).setTranslation(0,h*.5+.59,0)
      .setDensity(.065).setFriction(.86).setRestitution(.12),body);
    const dir=new pc.Vec3(x-origin.x,0,z-origin.z);
    if(dir.lengthSq()<.001)dir.set(Math.sin(x),0,Math.cos(x));
    dir.normalize();
    body.setLinvel({x:dir.x*2,y:1.1,z:dir.z*2},true);
    body.setAngvel({x:dir.z*2.3,y:.35,z:-dir.x*2.3},true);
    debris.push({node,body,tree:true,kind:'tree',finish:'wood',time:0,fallSpeed:0});
  }
  function fragment(part,origin,large,velocity){
    const size=large?1:.15+random()*.28;
    const [w,h,d]=[part.w,part.h,part.d].map(v=>Math.min(v,Math.max(.09,size*v)));
    const point=[part.x,part.y,part.z].map((c,i)=>c+([part.w-w,part.h-h,part.d-d][i])*(random()-.5));
    // The first hit removes the nearer wheel pair. Keep the damage mask
    // on the dynamic copy only, never on the cached pristine road model.
    const car=large?{...part,missing:origin.x>part.x?2:1,
      rearDamage:origin.x>part.x,flank:origin.z<part.z?-1:1}:null;
    const node=car?geometry.batch([car],car):null;
    const finish=part.kind==='glass'?'glass':part.kind==='tree'||part.finish==='wood'?'wood':
      part.kind==='door'||part.kind==='prop'||part.kind==='car'?'metal':'stone';
    const scale=large?null:new pc.Vec3(w,h,d);
    if(large)node.setPosition(...point);
    const body=world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(...point)
      .setLinearDamping(.26).setAngularDamping(.6));
    let supports=null;
    if(large){
      chassis(part,(shape,x,y,z)=>world.createCollider(shape.setTranslation(x,y,z)
        .setDensity(1.4).setRestitution(.24).setFriction(.68),body),true);
      const axle=car.missing===1?1.32:-1.33;
      supports=[-1,1].map(side=>world.createCollider(wheelShape()
        .setTranslation(axle,-.33,side*.934).setDensity(.55).setRestitution(.15),body));
    }else world.createCollider(R.ColliderDesc.cuboid(w/2,h/2,d/2).setDensity(.7)
      .setRestitution(.24).setFriction(.68),body);
    const away=new pc.Vec3(...point).sub(origin);
    const speed=tuning.impulse*body.mass()*(large?.63:1)/(1+away.length()*.18);
    away.y=Math.abs(away.y)+1;
    away.x+=random()*2-1;
    away.z+=random()*2-1;
    if(velocity)body.setLinvel(velocity,true);
    body.applyImpulse(away.normalize().mulScalar(speed),true);
    body.setAngvel({x:random()*7,y:random()*4,z:random()*8-4},true);
    // A stable position object follows the same pose as the rendered wreck.
    // Sound sources never retain a Rapier body or a render node.
    const emitter=large?new pc.Vec3(...point):null;
    const piece={node,body,car,supports,finish,scale,kind:part.kind,large,time:tuning.lifetime,smoke:0,fallSpeed:0,emitter};
    if(large)trackDamage(piece);
    debris.push(piece);
    return emitter;
  }
  function cargo(car,origin){
    const at={x:car.x+.69,y:car.y+1.14,z:car.z};
    const node=geometry.batch([{...at,kind:'cargo',color:car.color}],at);
    node.setPosition(at.x,at.y,at.z);
    const body=world.createRigidBody(R.RigidBodyDesc.dynamic()
      .setTranslation(at.x,at.y,at.z).setLinearDamping(.29).setAngularDamping(.82));
    world.createCollider(R.ColliderDesc.cuboid(1.28,.815,1.02)
      .setDensity(.37).setFriction(.82).setRestitution(.19),body);
    const side=origin.z>car.z?-1:1;
    body.setLinvel({x:2.8+random(),y:5+random(),z:side*(3.3+random())},true);
    body.setAngvel({x:-side*2.2,y:random()-.5,z:-1.45},true);
    debris.push({node,body,kind:'cargo',cargo:true,finish:'metal',fallSpeed:0,time:0});
  }
  function wheelShape(){
    return R.ColliderDesc.cylinder(.14,.46)
      .setRotation({x:Math.SQRT1_2,y:0,z:0,w:Math.SQRT1_2}).setFriction(.84);
  }
  function looseWheel(car,side,rear,parent=null,motion=null){
    if(debris.length>=limit()&&!makeRoom())return;
    // Second-hit wheels inherit the live pose, including a tipped chassis.
    const anchor=new pc.Vec3(rear?1.32:-1.33,-.25,side*1.27);
    const rot=new pc.Quat();
    if(parent){
      rot.copy(parent.rotation());
      rot.transformVector(anchor,anchor).add(parent.translation());
    }else anchor.add(car);
    anchor.y=Math.max(.47,anchor.y);
    const node=geometry.batch([{...anchor,kind:'tyre',model:car.model,color:car.color,side}],anchor);
    node.setPosition(anchor.x,anchor.y,anchor.z);
    const body=world.createRigidBody(R.RigidBodyDesc.dynamic()
      .setTranslation(anchor.x,anchor.y,anchor.z).setAngularDamping(.43));
    world.createCollider(wheelShape().setRestitution(.45),body);
    const v=new pc.Vec3((rear?1:-1)*(3+random()*3),2+random()*3,side*(2+random()));
    if(parent){
      body.setRotation(rot,true);
      node.setRotation(rot);
      rot.transformVector(v,v).add(motion.at(anchor));
    }
    body.setLinvel(v,true);
    body.setAngvel({x:.9,y:side*.8,z:10},true);
    debris.push({node,body,kind:'tyre',fallSpeed:0,time:tuning.lifetime});
  }
  const limit=()=>settings.debrisLimit??(settings.low?tuning.mobileDebris:tuning.debris);
  // Leave a cheap, non-blocking pile after a collapse even when Rapier debris expires.
  const rubble=rubbleField(parts,geometry,stats);
  const shade=contactShade(app,parts,rubble,stats);
  rubble.clear();
  function settle(parts,center,node){
    // Decouple the long-lived silhouette from the active Rapier budget.
    // Map the fallen pieces into the footprint of the landed group.
    const chips=[],rot=node.getRotation(),at=node.getPosition();
    const point=new pc.Vec3();
    const n=Math.min(parts.length*3,settings.low?88:160);
    for(let i=0;i<n;i++){
      const p=parts[i%parts.length];
      point.set(p.x,p.y,p.z).sub(center);
      rot.transformVector(point,point).add(at);
      const glass=p.kind==='glass';
      const size=glass?.38:Math.min(2.1,Math.max(p.w,p.d)*.7);
      const x=point.x+random()*1.7-.85,z=point.z+random()*1.7-.85;
      const h=(.16+random()*.61)*(glass?.4:1);
      const w=size*(.45+random()*.65),d=size*(.32+random()*.65);
      const surface=glass?'glass':p.kind==='door'?'steel':
        (p.kind==='floor'||p.kind==='roof')?'slab':'wall';
      chips.push({kind:'rubble',surface,x,z,y:point.y,w,h,d,turn:random()*6.28,
        color:glass?'#759da5':['#655f55','#c5ad8b',p.color,'#8d867a'][i%4]});
    }
    rubble.add(chips);
    shade.dirty();
    effects.settle(chips);
  }
  function scatter(p,point,velocity){
    if(debris.length>=limit()&&!makeRoom())return;
    fragment(p,point,false,velocity);
  }
  function clearance(parts,center,node){
    const point=new pc.Vec3(),rotation=node.getRotation(),at=node.getPosition();
    const target={drop:Infinity,point:new pc.Vec3(),kind:null};
    function sample(p){
      point.sub(center);
      rotation.transformVector(point,point).add(at);
      const {height}=rubble.deckBelow(point,point.y);
      const drop=Math.max(0,point.y-height);
      if(drop<target.drop){
        target.drop=drop;
        target.point.set(point.x,height+.06,point.z);
        target.kind=p.kind;
      }
    }
    for(const p of parts){
      lowCorner(p,rotation,point);
      const edge=point.x!==p.x||point.z!==p.z;
      const faceY=point.y;
      sample(p);
      if(edge){
        // The corner may overhang a hole while the face still covers a floor.
        point.set(p.x,faceY,p.z);
        sample(p);
      }
    }
    return target;
  }
  const falling=sections({world,R,geometry,effects,stats,settings,random:()=>random(),scatter,settle,clearance});
  shade.update(debris,falling);
  function stripWreck(collider){
    const parent=collider.parent();
    if(!parent)return false;
    const piece=debris.find(p=>p.car&&p.body.handle===parent.handle);
    if(!piece||piece.car.missing===3)return false;
    const {car,body}=piece;
    const rear=car.missing===1;
    car.missing=3;
    car.rearDamage=rear;
    const next=geometry.batch([car],car);
    const t=body.translation(),q=body.rotation();
    next.setPosition(t.x,t.y,t.z);
    next.setRotation(q.x,q.y,q.z,q.w);
    piece.node.destroy();
    piece.node=next;
    trackDamage(piece);
    piece.smoke=0;
    if(!piece.quenched)piece.time=Math.max(piece.time,3);
    const motion=detachedMotion(body);
    for(const support of piece.supports)world.removeCollider(support,true);
    piece.supports=null;
    body.setLinvel(motion.at(body.worldCom()),true);
    for(const side of [-1,1])looseWheel(car,side,rear,body,motion);
    shade.dirty();
    stats.stripped++;
    return piece.emitter;
  }
  function impact(origin,collider){
    const start=performance.now();
    const target=fixed.get(collider.handle)?.kind??(collider.parent()?'dynamic':'ground');
    const moving=falling.hit(collider,origin,1.24);
    const stripped=!moving.length&&target==='dynamic'&&stripWreck(collider);
    stats.lastPulse={at:origin.toArray(),target:moving.length?'section':stripped?'chassis':target};
    if(moving.length||stripped)stats.meshMs=(stats.meshMs??0)+performance.now()-start;
    const before=stats.score,drops=stats.collapses;
    // Only a projectile can stir old rubble. Automatic contacts and
    // programmed collapses must never feed another pulse back into the pile.
    const lifted=rubble.lift(origin,tuning.radius,settings.low?10:22);
    if(lifted){
      stats.rubbleLifted+=lifted;
      shade.dirty();
    }
    blast(origin,tuning.radius,null,false,moving);
    if(stripped){
      effects.shear(stripped);
      stats.feedback={kind:'hit',left:.85,label:'EJE SUELTO'};
    }
    const delta=stats.score-before;
    // Count only actual projectile impacts, never proximity tests or elapsed timers.
    if(lifted&&!delta&&!moving.length&&!stripped)
      stats.feedback={kind:'hit',left:.75,label:'ESCOMBROS ×'+lifted};
    if(moving.length||delta){
      const cut=moving.length>0,drop=stats.collapses>drops;
      stats.feedback={kind:cut?'cut':drop?'drop':'hit',left:.85,
        label:cut?'CORTE ×'+moving.length:(drop?'DERRUMBE · ':'')+'+'+delta};
    }
  }
  function blast(origin,radius=tuning.radius,tiles=null,chain=false,moving=[]){
    const {broken,collapses}=damage(tiles??near(origin,radius),groups,origin,radius);
    const removed=broken.concat(collapses.flatMap(c=>c.pieces));
    if(stats.shots>0&&!stats.circuitResult)stats.targets|=targetFlags(broken)|targetFlags(moving);
    stats.collapses+=collapses.length;
    stats.destroyed+=removed.length;
    for(const p of removed){
      p.dead=true;
      p.state='broken';
      if(p.hulls){
        for(const collider of p.hulls)detach(collider);
        p.hulls.length=0;
      }else detach(p.collider);
      geometry.dirty.add(p.cell);
    }
    for(const id of new Set(removed.map(p=>p.group).filter(Boolean))){
      const building=groups.get(id);
      const warning=building.integrity==='unstable';
      integrity.inspect(id);
      if(!warning&&building.integrity==='unstable'){
        const panel=integrity.warningPanel(id);
        effects.strain(new pc.Vec3(panel.x,panel.y,panel.z));
      }
    }
    stats.unstable=integrity.size;
    for(const piece of broken)if(piece.kind==='car')stats.carsBroken++;
    // A stripped chassis and a second cut on detached rubble never add
    // another vehicle or panel. Use lifetime counters, not live debris.
    stats.score=totalScore(stats);
    const start=performance.now();
    exposeEdges(removed,geometry.dirty);
    geometry.flush();
    if(removed.length)shade.dirty();
    if(removed.some(p=>p.kind==='floor'||p.kind==='roof')){
      rubble.refresh();
      falling.supportsChanged();
    }
    for(const c of collapses)falling.release(c.pieces);
    stats.meshMs=(stats.meshMs??0)+performance.now()-start;
    // A collision breaks the contacted prop only. Do not add a second pulse.
    if(!chain||!tiles)for(const piece of debris){
      const v=piece.body.translation();
      const dir=new pc.Vec3(v.x,v.y,v.z).sub(origin);
      if(dir.length()<tuning.radius*1.5){
        dir.y+=1;
        piece.body.applyImpulse(dir.normalize().mulScalar(piece.body.mass()*5),true);
      }
    }
    const distant=camera.getPosition().distance(origin)>35;
    const vehicles=broken.filter(p=>p.kind==='car');
    const trucks=vehicles.filter(p=>p.model==='freight');
    const reserved=debris.filter(p=>p.large||p.cargo).length+vehicles.length*2+trucks.length;
    const count=Math.max(0,Math.min(limit()-reserved,broken.length*(distant?1:4)));
    const trees=broken.filter(p=>p.kind==='tree');
    // Keep fallen crowns bounded independently of the persistent wrecks.
    const treeLimit=settings.low?2:4;
    while(debris.length+count+trucks.length>limit())if(!makeRoom())break;
    let wreckPoint=null;
    for(let i=0;i<count;i++){
      const p=vehicles[i]??broken[Math.floor(i*broken.length/count)];
      const tree=trees[i-vehicles.length];
      if(tree){
        if(debris.filter(p=>p.tree).length>=treeLimit){
          remove(debris.splice(debris.findIndex(p=>p.tree),1)[0]);
        }
        topple(tree,origin);
        continue;
      }
      const emitter=fragment(p,origin,i<vehicles.length);
      wreckPoint??=emitter;
    }
    for(const truck of trucks)cargo(truck,origin);
    for(const car of vehicles)for(const side of [-1,1])looseWheel(car,side,origin.x>car.x);
    if(!tiles&&!chain)stats.traces=marks.add(origin);
    const kind=vehicles.length?'car':broken.some(p=>p.kind==='glass')?'glass':broken[0]?.finish??broken[0]?.kind;
    // Automatic releases and chain contacts are not new launcher impacts.
    if(tiles||chain){
      if(!collapses.length&&broken.length)effects.separate(origin,broken);
      shake=Math.max(shake,.07);
    }else{
      const water=origin.y<.22&&Math.abs(origin.z)<60&&surfaceAt(origin)==='water'&&!moving.length&&!broken.length;
      if(water){
        stats.splashes++;
        if(settings.effects)tide.ripple(origin);
      }
      effects.explode(origin,broken.length+moving.length,water?'water':moving[0]?.kind??kind,wreckPoint);
      shake=.15;
    }
  }
  // One arcade follow-through per wreck or detached cargo. Only a confirmed
  // contact with light scenery can break it. Never recurse into a building.
  function lightTarget(handle){
    const p=fixed.get(handle);
    return p&&!p.dead&&p.kind==='prop'&&p.w<=2;
  }
  function vehicleContact(){
    let crushed=false;
    for(const piece of debris){
      if(!(piece.large||piece.cargo)||piece.body.isSleeping())continue;
      const v=piece.body.linvel();
      // Sample large bodies at the fixed rate. A bounce can begin and end
      // between two rendered frames. Resolve the sound at a real contact.
      if(v.y < -3)piece.fallSpeed=Math.max(piece.fallSpeed,-v.y);
      else if(piece.fallSpeed>3&&v.y>-.4){
        const hit=firstContact(world,piece.body);
        if(hit){
          const point=new pc.Vec3().copy(hit.point);
          const wet=point.y<.16&&Math.abs(point.z)<60&&surfaceAt(point)==='water';
          stats.heavyLandings++;
          if(wet){
            stats.waterLandings++;
            if(settings.effects)tide.ripple(point);
          }
          if(wet){
            const hot=piece.large&&piece.time>0;
            if(hot){
              piece.time=0;
              piece.quenched=true;
              piece.steam=1.65;
              piece.smoke=0;
              stats.quenched++;
            }
            effects.drench(point,piece.fallSpeed,piece.body,piece.cargo,hot);
          }else effects.collide(point,'metal',piece.fallSpeed);
          piece.fallSpeed=0;
          lastSound=.11;
        }else piece.fallSpeed=0;
      }
      if(piece.spent||crushed)continue;
      const speed=Math.hypot(v.x,v.z);
      const approach=Math.max(piece.approach??0,speed);
      piece.approach=speed;
      if(approach<2.1)continue;
      const hit=firstContact(world,piece.body,lightTarget);
      if(!hit)continue;
      const prop=fixed.get(hit.handle),point=new pc.Vec3().copy(hit.point);
      crushed=true;
      piece.spent=true;
      stats.vehicleHits++;
      stats.chains++;
      stats.lastVehicleHit=point.toArray();
      blast(point,Infinity,[prop],true);
      effects.crush(point,prop.finish==='wood');
    }
  }
  function warn(panel,stage){
    stats.warningPuffs+=effects.sift(panel,stage);
  }
  function afterStep(dt){
    rubble.tick(dt,settings.gravity);
    vehicleContact();
    if(stats.feedback&&(stats.feedback.left-=dt)<=0)stats.feedback=null;
    integrity.advance(dt,tiles=>{
      stats.cascades++;
      const p=tiles[0];
      // The input is restricted to the remaining tiles, so the next deck stays intact.
      blast(new pc.Vec3(p.x,p.y,p.z),Infinity,tiles);
    },warn);
    stats.unstable=integrity.size;
    falling.update(dt,(handle,point)=>{
      const p=fixed.get(handle);
      if(p&&p.kind!=='solid'){
        stats.chains++;
        blast(point,1.9,null,true);
      }
    });
  }
  function dropped(p){
    const at=new pc.Vec3(p.x,p.y+.08,p.z);
    effects.settle([p]);
    effects.collide(at,p.surface==='steel'?'metal':p.surface,5);
    stats.rubbleLandings++;
  }
  let listenIn=0,wakeDelay=0;
  function sync(dt){
    const landed=rubble.flush(dropped);
    if(landed)shade.dirty();
    stats.rubbleMoved=landed||stats.droppingPiles>0;
    tide.update(dt,camera,settings.low);
    marks.flush();
    while(debris.length>limit())if(!makeRoom())break;
    lastSound-=dt;
    let cooled=0,moving=0;
    chips.begin();
    stats.chipCount=0;
    for(let i=debris.length-1;i>=0;i--){
      const p=debris[i];
      if(p.time>0)p.time-=dt;
      if(!p.large&&!p.cargo&&!p.tree&&p.time<=0){
        remove(p);
        debris.splice(i,1);
        continue;
      }
      const asleep=p.body.isSleeping();
      if(p.node){
        if(!asleep){
          const t=p.body.translation(),r=p.body.rotation();
          p.node.setPosition(t.x,t.y,t.z);
          p.node.setRotation(r.x,r.y,r.z,r.w);
          if(p.emitter&&(p.time>0||p.steam>0))trackDamage(p);
        }
        if(p.large){
          if(p.time<=0)cooled++;
          if(p.steam>0){
            if((p.smoke-=dt)<=0){
              if(effects.steam(p.emitter,p.steam/1.65))stats.steamPuffs++;
              p.smoke=settings.low?.28:.15;
            }
            p.steam-=dt;
          }else if(p.time>0&&(p.smoke-=dt)<=0){
            effects.smoulder(p.emitter);
            p.smoke=settings.low?.36:.2;
          }
        }
      }else{
        chips.add(p,asleep);
        stats.chipCount++;
      }
      if(asleep)continue;
      moving++;
      if(p.large||p.cargo)continue;
      const vy=p.body.linvel().y;
      if(p.fallSpeed>3&&vy>-.4&&lastSound<=0){
        const t=p.body.translation();
        const wet=t.y<.65&&Math.abs(t.z)<60&&surfaceAt(t)==='water';
        if(wet&&settings.effects)tide.ripple(t,true);
        effects.collide(new pc.Vec3(t.x,wet?.05:t.y,t.z),wet?'water':p.kind==='tyre'?'tyre':p.finish,p.fallSpeed);
        lastSound=.11;
      }
      p.fallSpeed=vy<-.4?Math.max(p.fallSpeed,-vy):0;
    }
    shade.update(debris,falling);
    stats.chipBatches=chips.flush();
    stats.chipUploads=chips.uploads;
    stats.debris=debris.length;
    stats.coolWrecks=cooled;
    stats.movingDebris=moving;
    wakeDelay-=dt;
    if(player.moving&&wakeDelay<=0&&settings.effects){
      const foot=player.body.translation();
      if(foot.y<1.1&&surfaceAt(foot)==='water'){
        tide.ripple(foot,true);
        wakeDelay=.32;
      }
    }
    stats.wakes=tide.tick(dt,settings.low,settings.effects);
    player.position(settings.steadyView?0:shake*.5*Math.cos(105*shake)*settings.effects);
    shake=Math.max(0,shake-dt);
    listenIn-=dt;
    if(listenIn<=0){
      stats.sheltered=rubble.sheltered(camera.getPosition());
      listenIn=.12;
    }
  }
  function wrecks(){return debris.filter(piece=>piece.large).map(piece=>piece.node.getPosition().toArray());}
  // Retain the broad phase, materials, and untouched cells on a same-map reset.
  function restore(nextRandom){
    falling.clear();
    chips.begin();
    chips.flush();
    while(debris.length)remove(debris.pop());
    rubble.clear();
    marks.clear();
    let repaired=0;
    for(const p of parts){
      restoreEdges(p,geometry.dirty);
      if(!p.dead)continue;
      p.dead=false;
      p.state='fixed';
      attach(p);
      geometry.dirty.add(p.cell);
      repaired++;
    }
    for(const group of groups.values()){
      group.integrity='intact';
      group.band=null;
    }
    integrity=integrityClock(groups);
    const dirtyCells=geometry.dirty.size;
    const start=performance.now();
    geometry.flush();
    const reactivationMs=performance.now()-start;
    listenIn=shake=lastSound=0;
    random=nextRandom;
    Object.assign(stats,pristine,{piles:0,meshMs:0,repaired,dirtyCells,reactivationMs});
    shade.dirty();
    shade.update(debris,falling);
    tide.reset();
    wakeDelay=0;
    player.reset();
    physics.step(tuning.step);
  }
  function fallenTrees(){
    return debris.filter(p=>p.tree).map(p=>({
      at:p.node.getPosition().toArray(),up:p.node.up.y,asleep:p.body.isSleeping()
    }));
  }
  return {fallenTrees,rubblePoint:rubble.restingPoint,obstructed,attachedTyres:()=>debris.find(p=>p.car)?.supports?.length??0,wreckSource:()=>debris.find(p=>p.car)?.emitter.toArray(),wheelMasks:()=>debris.filter(p=>p.car).map(p=>p.car.missing),firstWreck:()=>debris.find(p=>p.large)?.body,lighting:geometry.lighting,detail:geometry.detail,batchCount:geometry.batchCount,budget:limit,activeDebris:()=>debris.length,cargo:()=>debris.filter(p=>p.cargo).map(p=>p.node.getPosition().toArray()),wheels:()=>debris.filter(p=>p.kind==='tyre').length,scenario,restore,wrecks,player,stats,sync,blast,impact,world,R,afterStep,positions:falling.positions,destroy(){
    falling.destroy();
    chips.destroy();
    for(const p of debris) p.node?.destroy();
    rubble.clear();
    shade.destroy();
    tide.destroy();
    marks.destroy();
    geometry.destroy();
    world.free();
  }};
}
