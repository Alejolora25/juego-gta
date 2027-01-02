import {tuning} from './config.js';

export function launcher(scene,camera,settings,effects){
  function advance(p,d,t){
    p.x+=d.x*t;
    p.y+=d.y*t;
    p.z+=d.z*t;
  }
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
    const pulse=effects.fire(start);
    const {node}=pulse;
    const offset=pulse.start.clone().sub(pos);
    const point=pulse.start.clone();
    const ahead=dir.clone().mulScalar(5).add(pos);
    node.setPosition(point);
    node.lookAt(ahead);
    shots.push({pos,dir,node,point,offset,left:tuning.range,nextTrail:0});
    stats.shots++;
    if(!settings.infinite) stats.ammo--;
    stats.reload=1;
  }
  function tick(dt){
    stats.reload=Math.max(0,stats.reload-dt/tuning.reload);
    if(queued&&!stats.reload)fire();
    for(let i=shots.length-1;i>=0;i--){
      const s=shots[i], distance=Math.min(s.left,dt*tuning.speed);
      const ray=new R.Ray(s.pos,s.dir);
      const hit=world.castRay(ray,distance,true,undefined,undefined,player.collider);
      const step=hit?.timeOfImpact??distance;
      advance(s.pos,s.dir,step);
      s.left-=step;
      const travelled=tuning.range-s.left;
      // One visual clock per shot. Keep the authoritative centre ray intact,
      // converge from the visible emitter, and stop immediately on contact.
      const remaining=hit?0:Math.max(0,1-travelled/5);
      s.point.copy(s.pos);
      advance(s.point,s.offset,remaining*remaining);
      s.node.setPosition(s.point);
      if(travelled>=s.nextTrail){
        effects.trail(s.point);
        s.nextTrail=travelled+(settings.low?3:2)*tuning.speed*tuning.step-.0001;
      }
      if(hit||s.left<=0){
        s.node.enabled=false;
        shots.splice(i,1);
        if(hit) scene.impact(s.pos,hit.collider);
      }
    }
  }
  return {fire,tick,get inFlight(){return shots.length;},get pending(){return queued;},cancel(){queued=false;},destroy(){for(const shot of shots)shot.node.enabled=false;shots.length=0;}};
}
