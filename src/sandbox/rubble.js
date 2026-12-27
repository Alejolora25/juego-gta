// Visual rubble follows the highest surviving tile below each sample.
// A pile owns one batch. Rebuild only piles whose supports were removed.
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
    stats.piles=piles.length;
    stats.elevatedPiles=piles.filter(p=>p.chips.some(c=>c.support)).length;
  }
  function add(chips){
    if(!chips.length)return;
    for(const chip of chips)place(chip,chip.y);
    piles.push({chips,node:geometry.batch(chips)});
    if(piles.length>12)piles.shift().node.destroy();
    count();
  }
  function refresh(){
    for(const pile of piles){
      let changed=false;
      for(const chip of pile.chips){
        if(!chip.support?.dead)continue;
        place(chip,chip.y);
        changed=true;
      }
      if(changed){
        pile.node.destroy();
        pile.node=geometry.batch(pile.chips);
      }
    }
    count();
  }
  function clear(){
    while(piles.length)piles.pop().node.destroy();
    count();
  }
  // At most 24 contacts per pile. A support change or eviction invalidates
  // the entire footprint list, and shading never owns the source meshes.
  function eachFoot(visit){
    for(const {chips} of piles){
      const stride=Math.ceil(chips.length/24);
      for(let i=0;i<chips.length;i+=stride)visit(chips[i]);
    }
  }
  return {add,refresh,clear,deckBelow,sheltered,eachFoot};
}
