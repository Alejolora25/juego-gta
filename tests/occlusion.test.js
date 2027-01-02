import {test} from 'node:test';
import assert from 'node:assert/strict';
import {coveredFaces,embeddedFaces,exposeEdges,restoreEdges} from '../src/sandbox/occlusion.js';

test('hidden faces reappear at a breach and never depend on another cell',()=>{
  const p={x:0,y:0,z:0,w:2,h:2,d:2,cell:{}};
  const q={...p,x:2};
  p.links=[q];
  q.links=[p];
  assert.equal(coveredFaces(p),1);
  assert.equal(coveredFaces(q),2);
  q.dead=true;
  assert.equal(coveredFaces(p),0);
  q.dead=false;
  q.h=1.95;
  assert.equal(coveredFaces(p),0);
  q.h=2;
  q.cell={};
  assert.equal(coveredFaces(p),0);
});

test('only sides strictly embedded in their own solid can be skipped',()=>{
  const p={w:2,h:2,d:2};
  assert.equal(embeddedFaces(p,0,0,1,1,1,.4),32);
  assert.equal(embeddedFaces(p,0,-1,0,1,.2,1),4);
  assert.equal(embeddedFaces(p,0,0,0,.4,.4,.4),63);
  assert.equal(embeddedFaces(p,0,0,1.25,1,1,.5),0);
  assert.equal(embeddedFaces(p,0,0,1,3,1,.4),0);
});

test('slab edges span neighbouring batches and restore without stale chips',()=>{
  const slab={kind:'floor',x:0,y:3.48,z:0,w:3,d:3,group:'terminal',cell:{}};
  const other={...slab,cell:{},y:7.08};
  const gap={...slab,x:3,dead:true,cell:{},links:[slab,other]};
  const back={...gap,x:0,z:-3};
  const dirty=new Set();
  exposeEdges([gap,back],dirty);
  assert.equal(slab.fracture,1|32);
  assert.equal(other.fracture,undefined);
  assert.deepEqual([...dirty],[slab.cell]);
  dirty.clear();
  exposeEdges([gap],dirty);
  assert.equal(dirty.size,0);
  slab.dead=true;
  restoreEdges(slab,dirty);
  assert.equal(slab.fracture,0);
  assert.deepEqual([...dirty],[slab.cell]);
});
