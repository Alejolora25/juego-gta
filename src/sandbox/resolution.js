// Observe actual frame intervals. This is a pacing signal, not a GPU timer.
// Hold the chosen detail level on pause and ignore loading or resize stalls.
export function resolutionGovernor(){
  let ratio=1, floor=1, ceiling=1, budget=0;
  let time=0, slow=0, frames=0, bad=0, good=0, settle=0;
  function clear(){time=slow=frames=0;}
  function suspend(){
    clear();
    bad=good=0;
    settle=1;
  }
  function configure(max, target){
    ceiling=ratio=max;
    floor=Math.min(max, Math.max(.72,max*.80));
    budget=1/target;
    suspend();
    return ratio;
  }
  function observe(dt){
    if(!(dt>0&&dt<.25)){suspend();return ratio;}
    if(settle>0){settle-=dt;return ratio;}
    time+=dt;
    frames++;
    if(dt>budget*1.24)slow++;
    if(time<1)return ratio;
    bad=slow>=frames*.25?bad+1:0;
    good=slow<=frames*.03&&time/frames<=budget*1.06?good+1:0;
    clear();
    const next=bad>=2?Math.max(floor,ratio-ceiling*.1):
      good>=6?Math.min(ceiling,ratio+ceiling*.1):ratio;
    if(next!==ratio){
      ratio=next;
      suspend();
    }
    return ratio;
  }
  return {configure,suspend,observe};
}
