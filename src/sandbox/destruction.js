// Distances are measured against the actual panel, including long floor slabs.
export function distance(part,point) {
  return Math.hypot(Math.max(0,Math.abs(part.x-point.x)-part.w/2),
    Math.max(0,Math.abs(part.y-point.y)-part.h/2),
    Math.max(0,Math.abs(part.z-point.z)-part.d/2));
}

// Contacts require an overlapping face. Corner/edge contacts do not carry a section.
function adjacent(a,b){
  const overlap=[a.w+b.w-2*Math.abs(a.x-b.x),a.h+b.h-2*Math.abs(a.y-b.y),a.d+b.d-2*Math.abs(a.z-b.z)];
  return overlap.every(v=>v>=-.002)&&overlap.filter(v=>v>.002).length>=2;
}

export function structureIndex(parts){
  const buildings=new Map();
  for(const [index,p] of parts.entries()){
    p.id=p.id??'part-'+index;
    p.state='fixed';
    if(!p.group)continue;
    if(!buildings.has(p.group))buildings.set(p.group,[]);
    const others=buildings.get(p.group);
    p.links=[];
    p.anchor=p.y-p.h/2<=.001;
    for(const other of others){
      if(adjacent(p,other)){
        p.links.push(other);
        other.links.push(p);
      }
    }
    others.push(p);
  }
  for(const building of buildings.values()){
    building.integrity='intact';
    building.layers=new Map();
    building.baseTiles=building.filter(p=>p.anchor&&p.kind!=='floor'&&p.kind!=='roof');
    for(const p of building){
      if(p.kind==='floor'||p.kind==='roof')continue;
      if(!building.layers.has(p.level))building.layers.set(p.level,[]);
      building.layers.get(p.level).push(p);
    }
  }
  return buildings;
}

// Traverse only touched buildings. An island is unsupported when none of its members
// has a path to the ground. This is a game rule, independent of the physics solver.
function islands(building,broken){
  const seen=new Set(),loose=[];
  const skip=p=>p.dead||broken.has(p)||seen.has(p);
  for(const first of building){
    if(skip(first))continue;
    let anchored=false;
    const queue=[first];
    seen.add(first);
    for(let i=0;i<queue.length;i++){
      const p=queue[i];
      if(p.anchor)anchored=true;
      for(const next of p.links){
        if(skip(next))continue;
        seen.add(next);
        queue.push(next);
      }
    }
    if(!anchored)loose.push(queue);
  }
  return loose;
}

// Insert each box in every 8 m column it overlaps, so even long panels
// touching a cell boundary are candidates. Retain generation order for seeds.
export function spatialIndex(parts){
  const columns=new Map();
  function visit(x,z,w,d,callback){
    for(let a=Math.floor((x-w)/8);a<=Math.floor((x+w)/8);a++){
      for(let b=Math.floor((z-d)/8);b<=Math.floor((z+d)/8);b++)callback(a+'/'+b);
    }
  }
  const order=new Map();
  for(const [i,p] of parts.entries()){
    if(p.kind==='decor'||p.kind==='solid')continue;
    order.set(p,i);
    visit(p.x,p.z,p.w/2,p.d/2,key=>{
      if(!columns.has(key))columns.set(key,[]);
      columns.get(key).push(p);
    });
  }
  return (point,radius)=>{
    const bag=new Set();
    visit(point.x,point.z,radius*1.3,radius*1.3,key=>{
      for(const p of columns.get(key)??[])bag.add(p);
    });
    return Array.from(bag).sort((a,b)=>order.get(a)-order.get(b));
  };
}

export function damage(parts,groups,point,radius){
  const broken=new Set(),affected=new Set(),collapses=[];
  for(const part of parts){
    if(part.dead||part.kind==='decor'||part.kind==='solid')continue;
    const reach=part.kind==='glass'?1.3:part.kind==='floor'||part.kind==='roof'?.75:1;
    if(distance(part,point)>radius*reach)continue;
    broken.add(part);
    if(part.group)affected.add(part.group);
  }
  for(const group of affected){
    for(const pieces of islands(groups.get(group),broken)){
      collapses.push({group,level:Math.min(...pieces.map(p=>p.level)),pieces});
    }
  }
  return {broken:[...broken],collapses};
}

// Arcade rule: grant a short grace window before a mostly erased band
// breaks its final links. Only touched groups run a countdown.
export function integrityClock(groups){
  const pending=new Map();
  function inspect(group){
    const building=groups.get(group);
    if(!building)return;
    let weakest=1,band=null,hinge=null;
    for(const [level,tiles] of building.layers){
      const left=tiles.filter(p=>!p.dead).length;
      if(!left||tiles.length<6)continue;
      // A cluster can hang from a single deck tile even when isolated
      // wall stubs make the layer look healthy. Count unique game tiles.
      if(!hinge&&left<tiles.length){
        const contacts=[];
        let joint=null,multiple=false;
        for(const tile of tiles){
          if(tile.dead)continue;
          for(const link of tile.links){
            if(link.dead||link.level!==level||!['floor','roof'].includes(link.kind))continue;
            if(joint&&joint!==link){multiple=true;break;}
            joint=link;
            contacts.push(tile);
          }
          if(multiple)break;
        }
        if(joint&&!multiple){
          // A lone surviving deck tile can carry a whole upper island in
          // the game graph. Count only live tiles reachable from this joint.
          const seen=new Set([joint]),queue=[joint];
          for(let i=0;i<queue.length&&queue.length<5;i++){
            for(const next of queue[i].links){
              if(next.dead||seen.has(next))continue;
              if(next.level>level||next.level===level&&next.kind===joint.kind){
                seen.add(next);
                queue.push(next);
              }
            }
          }
          if(queue.length>=5)hinge={level,contacts};
        }
      }
      const fraction=left/tiles.length;
      if(fraction<weakest&&building.some(p=>!p.dead&&p.level>=level&&
        (p.kind==='floor'||p.kind==='roof'))){
        weakest=fraction;
        band=level;
      }
    }
    // In the first band, decorative upper panes can outnumber their short
    // plinths. Count the original grounded game tiles separately. Ignore
    // tiny sets and require a remaining deck before opening a countdown.
    if(band!==null&&weakest>.28&&building.baseTiles.length>=6){
      const left=building.baseTiles.reduce((n,p)=>n+Number(!p.dead),0);
      if(left&&left*4<=building.baseTiles.length&&building.layers.get(0)?.length){
        band=0;
        weakest=Math.min(weakest,left/building.baseTiles.length);
      }
    }
    const sparse=band!==null&&weakest<=.28;
    if(sparse||hinge){
      const previous=pending.get(group);
      const time=previous?.time??.65;
      building.band=sparse?band:hinge.level;
      pending.set(group,{time,warnings:previous?.warnings??0,contacts:sparse?null:hinge.contacts});
      building.integrity='unstable';
    }else{
      pending.delete(group);
      building.integrity=building.every(p=>p.dead)?'collapsed':'damaged';
    }
  }
  // Report a panel that is still in the failing set. An isolated wall
  // stub may be in the same row without belonging to the single joint.
  function warningPanel(id){
    const event=pending.get(id);
    if(!event)return;
    const building=groups.get(id);
    const tiles=event.contacts??building.layers.get(building.band);
    return tiles.find(p=>!p.dead&&p.links.some(link=>!link.dead&&
      link.level===p.level&&(link.kind==='floor'||link.kind==='roof')))??tiles.find(p=>!p.dead);
  }
  function advance(dt,breakBand,warn){
    for(const [id,event] of pending){
      event.time-=dt;
      if(event.time>1e-8){
        if(warn&&event.warnings<2&&event.time<=(event.warnings ? .19 : .47)){
          const panel=warningPanel(id);
          if(panel)warn(panel,event.warnings);
          event.warnings++;
        }
        continue;
      }
      pending.delete(id);
      const building=groups.get(id);
      const tiles=(event.contacts??building.layers.get(building.band)).filter(p=>!p.dead);
      if(tiles.length)breakBand(tiles);
    }
  }
  return {inspect,advance,warningPanel,get size(){return pending.size;}};
}

// Arcade staging. Keep one connected upper silhouette for a second drop.
// Disconnected leftovers turn into rubble at the first contact instead of
// travelling as if still glued. The caller permits at most one split.
export function splitOnLanding(parts){
  if(parts.length<24)return null;
  const top=Math.max(...parts.map(p=>p.level));
  const candidates=new Set(parts.filter(p=>p.level===top));
  if(parts.length-candidates.size<6)return null;
  let retained=[];
  for(const first of candidates){
    const island=[first];
    candidates.delete(first);
    for(const p of island)for(const next of p.links){
      if(candidates.delete(next))island.push(next);
    }
    if(island.length>retained.length)retained=island;
  }
  if(retained.length<8)return null;
  const keep=new Set(retained);
  return {retained,landed:parts.filter(p=>!keep.has(p))};
}

// Work in the original local panel frame. Falling panels already count as
// destroyed for scoring, so the static-world dead flag must be ignored here.
export function cutIsland(parts,hit,localPoint,reach){
  const cut=[],left=new Set(),islands=[];
  for(const p of parts){
    if(p===hit||distance(p,localPoint)<=reach)cut.push(p);
    else left.add(p);
  }
  for(const root of left){
    left.delete(root);
    const island=[root];
    for(const tile of island){
      for(const other of tile.links)if(left.delete(other))island.push(other);
    }
    islands.push(island);
  }
  return {cut,islands};
}

// Snapshot the old body's motion before Rapier removes any collider.
// Each daughter keeps the motion at its own centre, including the spin
// of the parent. No extra impulse is introduced by the split.
export function detachedMotion(body){
  const center=body.worldCom(),v=body.linvel(),spin=body.angvel();
  return {spin,at(point){
    const x=point.x-center.x,y=point.y-center.y,z=point.z-center.z;
    return {x:v.x+spin.y*z-spin.z*y,y:v.y+spin.z*x-spin.x*z,z:v.z+spin.x*y-spin.y*x};
  }};
}
