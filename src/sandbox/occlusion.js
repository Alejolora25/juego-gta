// Only omit a primary box face fully covered by a live panel in the same
// static batch. Adjacent cells and moving sections keep their boundary faces.
export function coveredFaces(p){
  if(!p.links)return 0;
  let mask=0;
  for(const q of p.links){
    if(q.dead||q.cell!==p.cell)continue;
    const dx=q.x-p.x,dy=q.y-p.y,dz=q.z-p.z;
    const x=q.w-p.w+.00001>=2*Math.abs(dx);
    const y=q.h-p.h+.00001>=2*Math.abs(dy);
    const z=q.d-p.d+.00001>=2*Math.abs(dz);
    if(y&&z&&Math.abs(p.w+q.w-2*Math.abs(dx))<.00001)mask|=dx>0?1:2;
    if(x&&z&&Math.abs(p.h+q.h-2*Math.abs(dy))<.00001)mask|=dy>0?4:8;
    if(x&&y&&Math.abs(p.d+q.d-2*Math.abs(dz))<.00001)mask|=dz>0?16:32;
  }
  return mask;
}

// A trim face strictly inside its owning panel cannot become exposed because
// both pieces share one lifetime. Coplanar or partly exposed trim stays.
export function embeddedFaces(p,x,y,z,w,h,d){
  const X=2*Math.abs(x)+w<p.w-.00001;
  const Y=2*Math.abs(y)+h<p.h-.00001;
  const Z=2*Math.abs(z)+d<p.d-.00001;
  let mask=0;
  if(Y&&Z){
    if(Math.abs(2*x+w)<p.w-.00001)mask|=1;
    if(Math.abs(2*x-w)<p.w-.00001)mask|=2;
  }
  if(X&&Z){
    if(Math.abs(2*y+h)<p.h-.00001)mask|=4;
    if(Math.abs(2*y-h)<p.h-.00001)mask|=8;
  }
  if(X&&Y){
    if(Math.abs(2*z+d)<p.d-.00001)mask|=16;
    if(Math.abs(2*z-d)<p.d-.00001)mask|=32;
  }
  return mask;
}

// Damage crosses batch seams. Only a matching horizontal neighbour can
// expose an edge. Keep the bit on its owner, including when it falls later.
export function exposeEdges(removed,dirty){
  for(const gap of removed){
    if(gap.kind!=='floor'&&gap.kind!=='roof')continue;
    for(const p of gap.links){
      if(p.dead||p.kind!==gap.kind||p.y!==gap.y||p.group!==gap.group)continue;
      const dx=gap.x-p.x,dz=gap.z-p.z;
      let edge=0;
      if(!dz&&Math.abs(dx)*2===gap.w+p.w)edge=dx>0?1:2;
      if(!dx&&Math.abs(dz)*2===gap.d+p.d)edge=dz>0?16:32;
      if(edge&&!(p.fracture&edge)){
        p.fracture=(p.fracture||0)|edge;
        dirty.add(p.cell);
      }
    }
  }
}

export function restoreEdges(p,dirty){
  if(p.fracture){
    p.fracture=0;
    dirty.add(p.cell);
  }
}
