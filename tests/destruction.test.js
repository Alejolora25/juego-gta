import {test} from 'node:test';
import assert from 'node:assert/strict';
import {damage,structureIndex} from '../src/sandbox/destruction.js';

test('a breach persists and removing the last support drops only the affected storeys',()=>{
  const parts=[0,1,2].flatMap(level=>[-4,4].map(x=>({
    group:'A',kind:'wall',x,y:level*4,z:0,w:2,h:3,d:.4,level
  })));
  parts.push({...parts[5],group:'B'});
  const groups=structureIndex(parts);
  const hit=x=>damage(parts,groups,{x,y:4,z:0},1);
  const first=hit(-4);
  assert.deepEqual(first.broken,[parts[2]]);
  first.broken[0].dead=true;
  assert.deepEqual(hit(-4).broken,[]);
  const next=hit(4);
  assert.deepEqual(next.collapses,[{group:'A',level:1}]);
  assert.deepEqual(next.broken,parts.slice(3,6));
});

test('a strike near an edge can shatter glass but preserves the terrain',()=>{
  const glass={x:5,y:1,z:0,w:8,h:2,d:.1,kind:'glass'};
  const parts=[glass,{...glass,kind:'solid'},{...glass,kind:'decor'}];
  assert.deepEqual(damage(parts,new Map(),{x:0,y:1,z:0},.8).broken,[glass]);
});
