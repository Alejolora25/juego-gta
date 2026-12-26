import * as pc from 'playcanvas';
import {tuning} from './config.js';

export function launcher(scene,camera,settings,effects){
  const {R,world,player,stats}=scene;
  const shots=[];
  let queued=false;
  function fire(start,direction){
    if(!settings.infinite&&!stats.ammo)return;
    if(stats.reload>0){
      if(stats.reload*tuning.reload<=.18)queued=true;
      return;
    }
    queued=false;
    const pos=(start??camera.getPosition()).clone();
    const dir=(direction??camera.forward).clone().normalize();
    const node=scene.objects.spawn('sphere','#ff7621',pos.x,pos.y,pos.z,.2,.2,.2);
    shots.push({pos,dir,node,left:tuning.range});
    stats.shots++;
    if(!settings.infinite) stats.ammo--;
    stats.reload=1;
    effects.fire();
  }
  function tick(dt){
    stats.reload=Math.max(0,stats.reload-dt/tuning.reload);
    if(queued&&!stats.reload)fire();
    for(let i=shots.length-1;i>=0;i--){
      const s=shots[i], distance=Math.min(s.left,dt*tuning.speed);
      const ray=new R.Ray(s.pos,s.dir);
      const hit=world.castRay(ray,distance,true,undefined,undefined,player.collider);
      s.pos.add(s.dir.clone().mulScalar(hit?.timeOfImpact??distance));
      s.left-=distance;
      s.node.setPosition(s.pos);
      effects.trail(s.pos);
      if(hit||s.left<=0){
        s.node.destroy();
        shots.splice(i,1);
        if(hit) scene.impact(s.pos,hit.collider);
      }
    }
  }
  return {fire,tick,get inFlight(){return shots.length;},cancel(){queued=false;},destroy(){for(const shot of shots) shot.node.destroy();}};
}
