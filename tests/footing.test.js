import test from 'node:test';
import assert from 'node:assert/strict';
import {buildCity,surfaceAt,roads,avenues} from '../src/sandbox/city.js';

test('footsteps distinguish the bridge, apron, roads and elevated deck',()=>{
  const at=(x,z,y=1.6)=>surfaceAt({x,y,z});
  assert.equal(at(0,16),'step');
  assert.equal(at(0,10),'road');
  assert.equal(at(14,0),'road');
  assert.equal(at(-45,10),'deck');
  assert.equal(at(-45,18),'water');
  assert.equal(at(-45,-32),'water');
  assert.equal(at(0,-4,5.1),'deck');
});

test('west quay stays open from the bridge to the turn and uses road footsteps',()=>{
  for(const map of ['yard','port']){
    const parts=[];
    buildCity(p=>parts.push(p),map);
    assert.equal(parts.filter(p=>p.finish==='depot').length,2);
    for(const p of parts.filter(p=>p.finish==='depot'))assert.ok(p.x+p.w/2+1.13<-58);
    for(const x of [-57,-53,-52,-50,-45,-39,-38,-37]){
      assert.equal(surfaceAt({x,y:1.6,z:10}),x>-52&&x<-38?'deck':'road');
      assert.equal(parts.some(p=>p.kind!=='decor'&&Math.abs(p.x-x)<p.w/2+.4&&Math.abs(p.z-10)<p.d/2+3),false);
    }
    assert.equal(surfaceAt({x:-55,y:1.6,z:18}),'step');
  }
});

test('perimeter scenery stays beyond the limits and streets end clear of towers',()=>{
  const parts=[];
  buildCity(p=>parts.push(p),'port');
  const towers=parts.filter(p=>p.finish==='skyline');
  const outlets=parts.filter(p=>p.finish==='outlet');
  assert.equal(outlets.length,roads.length*2+avenues.length);
  assert.equal(new Set(towers.map(p=>p.level)).size,4);
  for(const p of [...outlets,...towers]){
    assert.equal(p.kind,'decor');
    assert.ok(Math.max(Math.abs(p.x)-p.w/2,Math.abs(p.z)-p.d/2)>=60);
  }
  for(const p of outlets){
    assert.equal(towers.some(t=>Math.abs(t.x-p.x)<(p.w+t.w)/2&&
      Math.abs(t.z-p.z)<(p.d+t.d)/2),false);
  }
});
