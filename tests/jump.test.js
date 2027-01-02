import {test} from 'node:test';
import assert from 'node:assert/strict';
import {jumpWindow} from '../src/sandbox/jump.js';

const dt=1/60;

test('a press just before landing fires once, never during the rise',()=>{
  const jump=jumpWindow();
  assert.equal(jump.step(true,false,false,dt),false);
  for(let i=0;i<5;i++)assert.equal(jump.step(false,false,false,dt),false);
  assert.equal(jump.step(false,true,false,dt),true);
  assert.equal(jump.step(true,true,true,dt),false);
  for(let i=0;i<10;i++)assert.equal(jump.step(false,false,false,dt),false);
  assert.equal(jump.step(false,true,false,dt),false);
});

test('walking off a ledge gives a short grace period with no second jump',()=>{
  for(const delay of [2,6]){
    const jump=jumpWindow();
    jump.step(false,true,false,dt);
    for(let i=0;i<delay;i++)jump.step(false,false,false,dt);
    assert.equal(jump.step(true,false,false,dt),delay===2);
    assert.equal(jump.step(true,false,false,dt),false);
  }
});

test('flight, reset and pause can cancel both stored intents',()=>{
  const jump=jumpWindow();
  jump.step(true,false,false,dt);
  jump.clear();
  assert.equal(jump.step(false,true,false,dt),false);
  jump.clear();
  assert.equal(jump.step(true,false,false,dt),false);
});
