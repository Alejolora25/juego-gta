import {test} from 'node:test';
import assert from 'node:assert/strict';
import {detachedMotion,cutIsland,splitOnLanding,damage,structureIndex,spatialIndex} from '../src/sandbox/destruction.js';

test('cutting the last bridge releases only its connected island, not a whole storey',()=>{
  const parts=[0,1,2].flatMap(level=>[-1,1].map(x=>({
    group:'A',kind:'wall',x,y:level*2+1,z:0,w:2,h:2,d:.4,level
  })));
  parts.push({...parts[0],group:'B',z:3});
  const groups=structureIndex(parts);
  const hit=x=>damage(parts,groups,{x,y:3,z:0},.5);
  const first=hit(-1);
  assert.deepEqual(first.broken,[parts[2]]);
  assert.equal(first.collapses.length,0);
  first.broken[0].dead=true;
  assert.deepEqual(hit(-1).broken,[]);
  const next=hit(1);
  assert.equal(next.collapses.length,1);
  assert.deepEqual(next.collapses[0].pieces.map(p=>p.id),['part-4','part-5']);
  assert.deepEqual(next.broken,[parts[3]]);
});

test('a strike near an edge can shatter glass but preserves the terrain',()=>{
  const glass={x:5,y:1,z:0,w:8,h:2,d:.1,kind:'glass'};
  const parts=[glass,{...glass,kind:'solid'},{...glass,kind:'decor'}];
  assert.deepEqual(damage(parts,new Map(),{x:0,y:1,z:0},.8).broken,[glass]);
});

import {buildCity} from '../src/sandbox/city.js';
import {script} from '../src/sandbox/diagnostics.js';

for(const name of ['yard','port'])test(name+' collapses preserve connected sections',()=>{
  const parts=[];
  buildCity(p=>parts.push(p),name);
  const groups=structureIndex(parts);
  const detached=[];
  function blast(point){
    const {broken,collapses}=damage(parts,groups,point,3.65);
    for(const p of broken)p.dead=true;
    for(const c of collapses){
      assert.equal(c.group,'terminal');
      assert.ok(c.pieces.every(p=>!p.dead&&!p.anchor));
      for(const p of c.pieces)p.dead=true;
      detached.push(c.pieces.length);
    }
  }
  for(let tick=0;tick<320;tick++)script('collapse',tick,{blast});
  assert.deepEqual(detached,[name==='yard'?9:74]);
});

test('broad phase preserves ordering and exact damage near boundaries and wide faces',()=>{
  for(const name of ['port','yard']){
    const parts=[];
    buildCity(p=>parts.push(p),name);
    const groups=structureIndex(parts),query=spatialIndex(parts);
    for(let i=0;i<100;i++){
      const p={x:i*23%80-40,y:i%8*.8,z:i*17%80-40};
      const ids=list=>damage(list,groups,p,3.65).broken.map(v=>v.id);
      assert.deepEqual(ids(query(p,3.65)),ids(parts));
    }
  }
});

import {integrityClock} from '../src/sandbox/destruction.js';

for(const map of ['yard','port'])test(map+' cannot hang from the final connected strip',()=>{
  const parts=[];
  buildCity(p=>parts.push(p),map);
  const groups=structureIndex(parts),clock=integrityClock(groups);
  const building=groups.get('terminal');
  function blast(point,list=parts,radius=3.65){
    const result=damage(list,groups,point,radius);
    for(const p of result.broken)p.dead=true;
    for(const c of result.collapses)for(const p of c.pieces)p.dead=true;
    clock.inspect('terminal');
    return result;
  }
  assert.equal(building.integrity,'intact');
  for(let tick=0;tick<=132;tick++)script('collapse',tick,{blast});
  assert.equal(building.integrity,'unstable');
  assert.ok(building.some(p=>p.anchor&&!p.dead));
  clock.advance(.3,()=>assert.fail('released early'));
  clock.advance(.4,tiles=>{
    const {collapses}=blast(tiles[0],tiles,Infinity);
    assert.ok(collapses.some(c=>c.pieces.length>=9));
  });
  assert.equal(clock.size,0);
  assert.equal(building.integrity,'collapsed');
});

test('ordinary opening does not start a countdown',()=>{
  const parts=[];
  buildCity(p=>parts.push(p),'port');
  const groups=structureIndex(parts),clock=integrityClock(groups);
  for(const p of damage(parts,groups,{x:0,y:1.6,z:.14},3.65).broken)p.dead=true;
  clock.inspect('terminal');
  assert.equal(groups.get('terminal').integrity,'damaged');
  assert.equal(clock.size,0);
});

test('staged landing keeps only one connected crest and accounts for every tile once',()=>{
  const tiles=Array.from({length:32},(_,i)=>({level:i<16?1:2,links:[]}));
  for(let i=1;i<32;i++){
    if(i===27)continue;
    tiles[i].links.push(tiles[i-1]);
    tiles[i-1].links.push(tiles[i]);
  }
  const {retained,landed}=splitOnLanding(tiles);
  assert.deepEqual(retained,tiles.slice(16,27));
  assert.equal(retained.length+landed.length,tiles.length);
  assert.equal(new Set([...landed,...retained]).size,32);
  assert.equal(splitOnLanding(retained),null);
  assert.equal(splitOnLanding(tiles.map(p=>({...p,level:0}))),null);
});

test('each map identifies the terminal with trim owned by its destructible roof',()=>{
  for(const map of ['port','yard']){
    const parts=[];
    buildCity(p=>parts.push(p),map);
    const signs=parts.filter(p=>p.group==='terminal'&&p.finish===map);
    assert.equal(signs.length,1);
    const [piece]=signs;
    assert.equal(piece.kind,'roof');
    const groups=structureIndex(parts);
    assert.ok(damage([piece],groups,piece,.1).broken.includes(piece));
  }
});

test('a midair cut splits exactly the active island without following stale graph links',()=>{
  const parts=Array.from({length:5},(_,x)=>({x:x*3,y:0,z:0,w:3,h:1,d:3,links:[],dead:true}));
  for(let i=1;i<5;i++){
    parts[i-1].links.push(parts[i]);
    parts[i].links.push(parts[i-1]);
  }
  const {cut,islands}=cutIsland(parts.slice(0,4),parts[2],parts[2],1.24);
  assert.deepEqual(cut,[parts[2]]);
  assert.deepEqual(islands,[parts.slice(0,2),[parts[3]]]);
  assert.deepEqual(cutIsland([parts[4]],parts[4],parts[4],1).islands,[]);
});

test('one deck contact starts a local release even with eight surviving wall panels',()=>{
  const parts=[];
  buildCity(p=>parts.push(p),'port');
  const groups=structureIndex(parts),building=groups.get('terminal'),clock=integrityClock(groups);
  const path=[[-7,2,-4],[4,2,-5],[5,4,-7],[6,1,-9],[-5,2,-9]];
  for(const [x,y,z] of path){
    const {broken,collapses}=damage(parts,groups,{x,y,z},3.65);
    assert.equal(collapses.length,0);
    for(const tile of broken)tile.dead=true;
    clock.inspect('terminal');
  }
  assert.equal(building.layers.get(0).filter(p=>!p.dead).length,8);
  assert.equal(clock.size,1);
  const warnings=[];
  const warn=(p,stage)=>warnings.push([p.kind,p.x,p.dead===true,stage]);
  assert.equal(clock.warningPanel('terminal').kind,'door');
  clock.advance(.4,()=>assert.fail('early'),warn);
  clock.inspect('terminal');
  clock.advance(.1,()=>assert.fail('early'),warn);
  assert.deepEqual(warnings,[['door',0,false,0],['door',0,false,1]]);
  let released=0;
  clock.advance(.15,tiles=>{
    assert.equal(tiles.length,1);
    const {collapses}=damage(tiles,groups,tiles[0],Infinity);
    assert.equal(collapses.length,1);
    released=collapses[0].pieces.length;
    for(const tile of [...tiles,...collapses[0].pieces])tile.dead=true;
    clock.inspect('terminal');
  });
  assert.equal(released,67);
  assert.equal(building.filter(t=>!t.dead).length,7);
  assert.equal(clock.size,0);
});

test('last surviving deck tile releases the upper island after both warnings',()=>{
  const parts=[];
  buildCity(p=>parts.push(p),'port');
  const groups=structureIndex(parts),clock=integrityClock(groups);
  const terminal=groups.get('terminal');
  const path=[[1,3,-1],[3,4,-4],[-4,3,-3],[-5,0,-5],[-1,3,-4]];
  const hit=([x,y,z])=>{
    const result=damage(terminal,groups,{x,y,z},3.65);
    assert.equal(result.collapses.length,0);
    for(const p of result.broken)p.dead=true;
    clock.inspect('terminal');
  };
  path.slice(0,4).forEach(hit);
  assert.equal(clock.size,0);
  hit(path.at(-1));
  assert.equal(terminal.filter(p=>!p.dead&&p.level===0&&p.kind==='floor').length,1);
  assert.equal(clock.size,1);
  const warnings=[];
  const warn=(p,i)=>warnings.push(i);
  clock.advance(.25,()=>assert.fail('early release'),warn);
  clock.advance(.35,()=>assert.fail('early release'),warn);
  assert.deepEqual(warnings,[0,1]);
  let size=0;
  clock.advance(.05,tiles=>{
    assert.equal(tiles.length,1);
    const result=damage(tiles,groups,tiles[0],Infinity);
    assert.equal(result.collapses.length,1);
    size=result.collapses[0].pieces.length;
  });
  assert.equal(size,62);
});

test('cut remnants on opposite sides of a spinning island retain different velocities',()=>{
  const center={x:11,y:2,z:-5},v={x:1,y:-3,z:2};
  const body={worldCom:()=>center,linvel:()=>v,angvel:()=>({x:0,y:0,z:2})};
  const motion=detachedMotion(body);
  body.worldCom=body.linvel=body.angvel=()=>assert.fail('removed parent');
  assert.deepEqual(motion.at(center),v);
  assert.deepEqual(motion.at({...center,x:10}),{x:1,y:-5,z:2});
  assert.deepEqual(motion.at({...center,x:12}),{x:1,y:-1,z:2});
  assert.deepEqual(motion.at({...center,y:3}),{x:-1,y:-3,z:2});
});

test('upper windows cannot keep a mostly erased ground band in the normal state',()=>{
  const parts=[];
  buildCity(p=>parts.push(p),'port');
  const groups=structureIndex(parts),clock=integrityClock(groups),b=groups.get('terminal');
  const path=[[6,1.68,-9],[3,3.48,-7.5],[-6,1.68,-9],[6,.45,0]];
  for(const [x,y,z] of path){
    assert.equal(clock.size,0);
    const {broken,collapses}=damage(b,groups,{x,y,z},3.65);
    for(const p of broken.concat(collapses.flatMap(c=>c.pieces)))p.dead=true;
    clock.inspect('terminal');
  }
  assert.equal(b.baseTiles.length,16);
  assert.equal(b.baseTiles.filter(t=>!t.dead).length,4);
  assert.equal(b.layers.get(0).filter(t=>!t.dead).length,6);
  assert.equal(b.integrity,'unstable');
  const warnings=[];
  const warn=(_,n)=>warnings.push(n);
  clock.advance(.25,()=>assert.fail('too early'),warn);
  clock.inspect('terminal');
  clock.advance(.30,()=>assert.fail('deadline changed'),warn);
  assert.deepEqual(warnings,[0,1]);
  let detached=[];
  clock.advance(.11,tiles=>{
    const result=damage(tiles,groups,tiles[0],Infinity);
    detached=result.collapses.flatMap(c=>c.pieces);
    assert.equal(result.broken.length,6);
    for(const p of [...result.broken,...detached])p.dead=true;
    clock.inspect('terminal');
  });
  assert.equal(new Set(detached).size,67);
  assert.equal(b.integrity,'collapsed');
  assert.equal(clock.size,0);
  clock.advance(1,()=>assert.fail('duplicate release'));
});
