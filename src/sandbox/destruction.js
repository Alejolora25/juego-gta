// Distances are measured against the actual panel, including long floor slabs.
export function distance(part,point) {
  return Math.hypot(Math.max(0,Math.abs(part.x-point.x)-part.w/2),
    Math.max(0,Math.abs(part.y-point.y)-part.h/2),
    Math.max(0,Math.abs(part.z-point.z)-part.d/2));
}

export function structureIndex(parts) {
  const groups=new Map();
  for(const part of parts) {
    if(!part.group) continue;
    if(!groups.has(part.group)) groups.set(part.group,new Map());
    const levels=groups.get(part.group);
    if(!levels.has(part.level)) levels.set(part.level,{parts:[],supports:[]});
    const floor=levels.get(part.level);
    floor.parts.push(part);
    if(part.kind==='wall') floor.supports.push(part);
  }
  return groups;
}

// Each storey needs at least a third of its original wall panels.
// The caller retires all returned colliders together before the next tick.
export function damage(parts,groups,point,radius) {
  const broken=new Set(), affected=new Set(), collapses=[];
  for(const part of parts) {
    if(part.dead||part.kind==='decor'||part.kind==='solid') continue;
    const reach=part.kind==='glass'?1.3:part.kind==='floor'||part.kind==='roof'?.75:1;
    if(distance(part,point)>radius*reach) continue;
    broken.add(part);
    if(part.group) affected.add(part.group);
  }
  for(const group of affected) {
    const levels=groups.get(group);
    const failed=[...levels.keys()].sort((a,b)=>a-b).find(level=>{
      const {supports}=levels.get(level);
      return supports.some(p=>broken.has(p)) &&
        supports.filter(p=>!p.dead&&!broken.has(p)).length*3<supports.length;
    });
    if(failed===undefined) continue;
    collapses.push({group,level:failed});
    for(const [level,floor] of levels) if(level>=failed)
      for(const part of floor.parts) if(!part.dead) broken.add(part);
  }
  return {broken:[...broken],collapses};
}
