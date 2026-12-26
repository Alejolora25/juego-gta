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
