import test from 'node:test';
import assert from 'node:assert/strict';
import {targetFlags,resolveCircuit,circuitText,goal,objective,resolveAttempt} from '../src/sandbox/challenge.js';

test('the last shot can win through a delayed cascade before a sixth shot',()=>{
  const s={shots:4,score:860};
  assert.match(objective(s,true),/1 disparo$/);
  s.shots++;
  resolveAttempt(s,1);
  assert.match(objective(s,true),/EN CURSO/);
  s.unstable=1;
  resolveAttempt(s,0);
  assert.match(objective(s,true),/INESTABLE/);
  s.unstable=0;
  s.groups=2;
  resolveAttempt(s,0);
  assert.equal(s.pending,true);
  s.score=goal+50;
  resolveAttempt(s,0);
  assert.equal(s.won,true);
  assert.equal(s.pending,false);
  s.shots++;
  s.score=3100;
  resolveAttempt(s,1);
  assert.match(objective(s,true),/LOGRADO · 1550/);
  assert.equal(objective(s,false),'');
});

test('a miss closes a settled round and later sandbox points do not count',()=>{
  for(const flying of [0,1]){
    const s={shots:5,score:540};
    resolveAttempt(s,flying);
    assert.equal(s.pending,!!flying);
    s.shots++;
    s.score=goal;
    resolveAttempt(s,1);
    assert.equal(s.result,'finished');
    assert.equal(s.pending,false);
    assert.equal(s.attemptScore,540);
  }
});

test('no bonus for synthetic damage before the first shot and no stale HUD in free play',()=>{
  const s={shots:0,score:goal,unstable:1};
  resolveAttempt(s,0);
  assert.equal(s.result,undefined);
  assert.equal(objective(s,false),'SECCIÓN INESTABLE');
  s.unstable=0;
  assert.equal(objective(s,false),'');
});

test('Trío credits distinct targets and a delayed hit on the fifth pulse only',()=>{
  const s={shots:4,targets:targetFlags([{kind:'glass'},{kind:'glass'},{kind:'prop'}])};
  assert.equal(s.targets,1);
  s.targets|=targetFlags([{kind:'prop',finish:'wood'}]);
  assert.match(circuitText(s),/^Vehículo/);
  s.shots++;
  resolveCircuit(s,1);
  assert.equal(s.circuitResult,undefined);
  s.targets|=targetFlags([{kind:'car'}]);
  const late={...s,shots:6};
  resolveCircuit(s,0);
  assert.equal(s.circuitShots,5);
  assert.match(circuitText(s),/LOGRADO/);
  resolveCircuit(late,0);
  assert.equal(late.circuitResult,'finished');
  assert.equal(late.circuitShots,undefined);
});
