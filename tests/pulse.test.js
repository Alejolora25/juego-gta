import {test} from 'node:test';
import assert from 'node:assert/strict';
import {launcher} from '../src/sandbox/launcher.js';
import {tuning} from '../src/sandbox/config.js';

class Point {
  constructor(x,y,z){Object.assign(this,{x,y,z});}
  clone(){return new Point(this.x,this.y,this.z);}
  copy(v){return Object.assign(this,v);}
  sub(v){return this.copy({x:this.x-v.x,y:this.y-v.y,z:this.z-v.z});}
  add(v){return this.copy({x:this.x+v.x,y:this.y+v.y,z:this.z+v.z});}
  mulScalar(k){return this.copy({x:this.x*k,y:this.y*k,z:this.z*k});}
  normalize(){return this.mulScalar(1/Math.hypot(this.x,this.y,this.z));}
}

test('two live pulses keep independent trails, centre rays and reset ownership',()=>{
  const stats={shots:0,reload:0},nodes=[],trail=[],hits=[];
  let contact=false;
  const scene={stats,player:{},R:{Ray:class{constructor(pos){assert.equal(pos.x,0);}}},
    world:{castRay(){return contact?{timeOfImpact:.1}:null;}},
    impact:pos=>hits.push(pos.clone())};
  const camera={getPosition:()=>new Point(0,0,0),forward:new Point(0,0,-1)};
  const gun=launcher(scene,camera,{infinite:true,low:true},{
    fire(){
      const node={enabled:true,setPosition(v){this.p=v.clone();},lookAt(){}};
      nodes.push(node);
      return {node,start:new Point(.16,-.1,-.8)};
    },
    trail:p=>trail.push(p.clone())
  });
  gun.fire();
  gun.tick(tuning.step);
  assert.ok(nodes[0].p.x>0&&nodes[0].p.x<.16);
  assert.deepEqual(trail[0],nodes[0].p);
  for(let i=0;i<78;i++)gun.tick(tuning.step);
  assert.equal(nodes[0].p.x,0);
  gun.fire();
  assert.equal(gun.inFlight,2);
  contact=true;
  gun.tick(tuning.step);
  assert.equal(gun.inFlight,0);
  assert.equal(hits.length,2);
  assert.equal(hits[0].z,-.1);
  assert.ok(hits[1].z<-60);
  assert.ok(nodes.every(n=>!n.enabled));
  contact=false;
  for(let i=0;i<78;i++)gun.tick(tuning.step);
  gun.fire();
  gun.destroy();
  assert.equal(gun.inFlight,0);
  assert.ok(!nodes.at(-1).enabled);
});
