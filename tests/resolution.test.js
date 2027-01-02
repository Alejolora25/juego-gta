import test from 'node:test';
import assert from 'node:assert/strict';
import {resolutionGovernor} from '../src/sandbox/resolution.js';

function simulate(fps,seconds,governor){
  let result;
  for(let i=0;i<fps*seconds;i++)result=governor.observe(1/fps);
  return result;
}

test('dynamic scale has a floor, gradual recovery and a profile ceiling',()=>{
  const g=resolutionGovernor();
  assert.equal(g.configure(1,60),1);
  assert.equal(simulate(30,4,g),.9);
  assert.equal(simulate(30,20,g),.8);
  assert.equal(simulate(60,5,g),.8);
  assert.equal(simulate(60,3,g),.9);
  assert.equal(simulate(120,20,g),1);
  g.configure(.72,60);
  assert.equal(simulate(20,20,g),.72);
});

test('a menu, isolated stalls and a sustainable 30 fps profile keep detail',()=>{
  const g=resolutionGovernor();
  g.configure(1.4,30);
  for(let i=0;i<10;i++){
    simulate(30,2,g);
    g.observe(.4);
    simulate(15,2,g);
    g.suspend();
  }
  assert.equal(simulate(30,6,g),1.4);
  assert.ok(simulate(15,5,g)<1.4);
  assert.equal(g.configure(1,60),1);
});
