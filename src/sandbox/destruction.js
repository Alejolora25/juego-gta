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
