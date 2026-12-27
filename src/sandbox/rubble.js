// Visual rubble follows the highest surviving tile below each sample.
// A pile owns one batch. Rebuild only piles whose supports were removed.
export function rubbleField(parts,geometry,stats){
  const decks=parts.filter(p=>p.kind==='floor'||p.kind==='roof');
  const piles=[];
  function deckBelow(chip,ceiling){
    let height=.06,support=null;
    for(const p of decks){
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
  function sheltered({x,y,z}){
    return decks.some(p=>!p.dead&&p.y-p.h*.5>y&&Math.abs(x-p.x)<=p.w*.5&&Math.abs(z-p.z)<=p.d*.5);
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
  return {add,refresh,clear,deckBelow,sheltered};
}
