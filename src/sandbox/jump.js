// Both windows use the world's fixed simulation clock. Consume a press
// once, even when a render frame contains several Rapier steps.
export function jumpWindow(){
  let press=0,edge=0;
  function clear(){press=edge=0;}
  function step(pressed,grounded,rising,dt){
    press=pressed ? .12:Math.max(0,press-dt);
    edge=grounded&&!rising ? .08:Math.max(0,edge-dt);
    if(!press||!edge||rising)return false;
    clear();
    return true;
  }
  return {step,clear};
}
