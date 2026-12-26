import test from 'node:test';
import assert from 'node:assert/strict';
import {surfaceAt} from '../src/sandbox/city.js';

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
