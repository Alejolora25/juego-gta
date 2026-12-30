export function lowCorner(part,q,out){
  // Project world down into the local box. On nearly level faces choose
  // their middle to avoid jumping between opposite corners due to jitter.
  const {x,y,z,w}=q;
  const half=(v,d)=>Math.abs(v)<.001?0:Math.sign(v)*d*.5;
  out.x=part.x-half(2*(x*y+w*z),part.w);
  out.y=part.y-half(1-2*(x*x+z*z),part.h);
  out.z=part.z-half(2*(y*z-w*x),part.d);
  return out;
}

// Visual rubble follows the highest surviving tile below each sample.
// A pile owns one batch. Update moving piles once per rendered frame.
export function rubbleField(parts,geometry,stats){
  // Slabs never change position while attached. Keep references (not a
  // snapshot of dead) so damage and repair take effect without reindexing.
  const columns=new Map(),empty=[];
  const cell=x=>Math.floor(x/4);
  for(const p of parts){
    if(p.kind!=='floor'&&p.kind!=='roof')continue;
    for(let i=cell(p.x-p.w*.5);i<=cell(p.x+p.w*.5);i++){
      if(!columns.has(i))columns.set(i,new Map());
      const row=columns.get(i);
      for(let j=cell(p.z-p.d*.5);j<=cell(p.z+p.d*.5);j++){
        if(!row.has(j))row.set(j,[]);
        row.get(j).push(p);
      }
    }
  }
  const nearby=({x,z})=>columns.get(cell(x))?.get(cell(z))??empty;
  const piles=[];
  const dropping=new Set();
  function deckBelow(chip,ceiling){
    let height=.06,support=null;
    for(const p of nearby(chip)){
      if(p.dead||Math.abs(p.x-chip.x)>p.w*.5||Math.abs(p.z-chip.z)>p.d*.5)continue;
      const top=p.y+p.h*.5;
      if(top>ceiling+.04||top<=height)continue;
      height=top;
      support=p;
    }
    return {support,height};
  }
  // The same surviving tiles determine whether the listener is under cover.
  // A slab below the listener, over a different room, or in flight is ignored.
  function sheltered(ear){
    for(const p of nearby(ear)){
      if(!p.dead&&p.y-p.h*.5>ear.y&&Math.abs(ear.x-p.x)<=p.w*.5&&Math.abs(ear.z-p.z)<=p.d*.5)return true;
    }
    return false;
  }
  function place(chip,ceiling){
    const {support,height}=deckBelow(chip,ceiling);
    chip.support=support;
    chip.y=height+.008;
  }
  function count(){
    stats.droppingPiles=dropping.size;
    stats.piles=piles.length;
    stats.elevatedPiles=piles.filter(p=>p.chips.some(c=>c.support)).length;
  }
  function add(chips){
    if(!chips.length)return;
    for(const chip of chips)place(chip,chip.y);
    piles.push({chips,node:geometry.batch(chips)});
    if(piles.length>12){
      const oldest=piles.shift();
      dropping.delete(oldest);
      oldest.node.destroy();
    }
    count();
  }
  // Lift nearby, already settled pieces in their existing batch. The vertical
  // arc stays in the footprint that was checked for a surviving deck.
  // Never advance the game RNG or charge a second hit to the same panel.
  function lift(at,radius,limit){
    let count=0;
    for(let i=piles.length-1;i>=0;i--){
      const pile=piles[i];
      for(const chip of pile.chips){
        if(count>=limit)return count;
        if(chip.targetY!=null)continue;
        const dx=chip.x-at.x,dz=chip.z-at.z,dy=chip.y-at.y;
        const d2=dx*dx+2*dy*dy+dz*dz;
        if(d2>=radius*radius)continue;
        const strength=1-d2/(radius*radius);
        chip.targetY=chip.y;
        chip.speed=-(2.1+strength*(3.4+Math.sin(chip.turn)*1.2));
        chip.lifted=true;
        dropping.add(pile);
        count++;
      }
    }
    return count;
  }
  function refresh(){
    for(const pile of piles)for(const chip of pile.chips){
      if(!chip.support?.dead)continue;
      // A second breach can move the target again before contact.
      const {support,height}=deckBelow(chip,chip.targetY??chip.y);
      chip.support=support;
      chip.targetY=height+.008;
      chip.speed??=0;
      dropping.add(pile);
    }
    count();
  }
  function tick(dt,gravity){
    for(const pile of dropping){
      let moving=false;
      for(const chip of pile.chips){
        if(chip.targetY==null)continue;
        // A cosmetic hop must return even under zero-gravity settings.
        chip.speed+=(chip.lifted?Math.max(10,Math.abs(gravity)):Math.abs(gravity))*dt;
        chip.y=Math.max(chip.targetY,chip.y-chip.speed*dt);
        if(chip.y>chip.targetY)moving=true;
        else{
          pile.landed=chip;
          chip.targetY=null;
          chip.speed=0;
          chip.lifted=false;
        }
      }
      pile.dirty=true;
      if(!moving)dropping.delete(pile);
    }
    stats.droppingPiles=dropping.size;
  }
  // Several fixed steps can occur before one frame. Upload positions once,
  // and emit at most one arrival cue per pile on that frame.
  function flush(land){
    let changed=false;
    for(const pile of piles){
      if(!pile.dirty)continue;
      pile.node.moveRubble();
      pile.dirty=false;
      if(pile.landed){
        land(pile.landed);
        pile.landed=null;
        changed=true;
      }
    }
    return changed;
  }
  function clear(){
    dropping.clear();
    while(piles.length)piles.pop().node.destroy();
    count();
  }
  // At most 24 contacts per pile. A support change or eviction invalidates
  // the entire footprint list, and shading never owns the source meshes.
  function eachFoot(visit){
    for(const {chips} of piles){
      const stride=Math.ceil(chips.length/24);
      for(let i=0;i<chips.length;i+=stride)if(chips[i].targetY==null)visit(chips[i]);
    }
  }
  // Only moving piles participate in dynamic contact shading.
  function eachMovingFoot(visit){
    for(const {chips} of dropping)for(const chip of chips){
      if(chip.targetY!=null&&chip.surface!=='glass'&&!visit(chip))return;
    }
  }
  function restingPoint(){
    // QA aims at an actual settled piece rather than assuming that a
    // detached roof always comes to rest under its original centre.
    let closest=null,distance=Infinity;
    for(const pile of piles)for(const chip of pile.chips){
      if(chip.targetY!=null||chip.support)continue;
      const d=chip.x**2+(chip.z+4.5)**2;
      if(d<distance){closest=chip;distance=d;}
    }
    return closest?[closest.x,closest.y,closest.z]:null;
  }
  return {restingPoint,add,lift,refresh,tick,flush,clear,deckBelow,sheltered,eachFoot,eachMovingFoot};
}
