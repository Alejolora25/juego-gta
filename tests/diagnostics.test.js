import test from 'node:test';
import assert from 'node:assert/strict';
import {generator,summary,script} from '../src/sandbox/diagnostics.js';

test('sampling reports elapsed time, percentiles and deterministic random streams',()=>{
  const a=generator(25),b=generator(25);
  for(let i=0;i<500;i++)assert.equal(a(),b());
  const rows=Array.from({length:100},(_,i)=>({ms:i+1,simMs:10,physicsMs:2,playerMs:1,meshMs:0}));
  assert.deepEqual(summary(rows),{frames:100,realMs:5050,simulatedMs:1000,fps:100000/5050,
    meanMs:50.5,p50:50,p95:95,p99:99,physicsMs:200,playerMs:100,meshMs:0});
});

test('scheduled events are independent of the display frequency',()=>{
  const hits=[];
  for(let t=0;t<600;t++)script('collapse',t,{blast:p=>hits.push(p)});
  assert.equal(hits.length,10);
  assert.equal(hits[0].z,.14);
});
