import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildCity} from '../src/sandbox/city.js';
import {lowCorner,rubbleField} from '../src/sandbox/rubble.js';

test('fragments settle on intact elevated tiles and follow later breaches',()=>{
  let builds=0,releases=0,uploads=0,arrivals=0;
  const geometry={batch(){builds++;return {moveRubble(){uploads++;},destroy(){releases++;}};}};
  const stats={};
  const lower={kind:'floor',x:1,y:3.48,z:0,w:3,d:3,h:.24};
  const upper={...lower,y:7.08};
  const roof={...lower,y:10.68,kind:'roof'};
  const field=rubbleField([lower,upper,roof],geometry,stats);
  const chips=[{x:1,y:8,z:0},{x:1,y:5,z:0},{x:6,y:6,z:0}];
  field.add(chips);
  field.add([{x:8,y:9,z:0}]);
  assert.equal(chips[0].support,upper);
  assert.equal(chips[1].support,lower);
  assert.equal(chips[2].support,null);
  assert.equal(stats.elevatedPiles,1);
  upper.dead=true;
  field.refresh();
  assert.equal(chips[0].support,lower);
  assert.equal(builds,2);
  assert.equal(releases,0);
  assert.equal(stats.droppingPiles,1);
  const land=()=>arrivals++;
  for(let i=0;i<12;i++)field.tick(1/60,12);
  assert.equal(field.flush(land),false);
  assert.equal(uploads,1);
  const y=chips[0].y,speed=chips[0].speed;
  assert.ok(y>6.8&&y<7.21);
  let feet=0;
  field.eachFoot(()=>feet++);
  assert.equal(feet,3);
  lower.dead=true;
  field.refresh();
  assert.equal(stats.elevatedPiles,0);
  assert.equal(chips[0].y,y);
  assert.equal(chips[0].speed,speed);
  for(let i=0;i<120;i++)field.tick(1/60,12);
  assert.equal(field.flush(land),true);
  assert.equal(field.flush(land),false);
  assert.equal(arrivals,1);
  assert.equal(uploads,2);
  assert.equal(stats.droppingPiles,0);
  assert.ok(chips.every(p=>p.y<.1));
  for(let i=0;i<16;i++)field.add([{x:0,y:0,z:0}]);
  assert.equal(stats.piles,12);
  assert.equal(builds-releases,12);
  field.clear();
  assert.equal(stats.piles,0);
  assert.equal(builds,releases);
});

test('acoustic cover follows the remaining layers above the listener',()=>{
  const tile={kind:'floor',x:1,y:3.48,z:0,w:3,d:3,h:.24};
  const roof={...tile,kind:'roof',y:7.08};
  const field=rubbleField([tile,roof],{},{}),ear={x:1,y:1.6,z:0};
  assert.equal(field.sheltered(ear),true);
  assert.equal(field.sheltered({...ear,x:4}),false);
  assert.equal(field.sheltered({...ear,y:7.8}),false);
  roof.dead=true;
  assert.equal(field.sheltered(ear),true);
  assert.equal(field.sheltered({...ear,y:4.3}),false);
  tile.dead=true;
  assert.equal(field.sheltered(ear),false);
  roof.dead=false;
  assert.equal(field.sheltered(ear),true);
});

test('floor index matches exhaustive support and cover across damage, borders and repair',()=>{
  for(const scenario of ['yard','port']){
    const parts=[];
    buildCity(p=>parts.push(p),scenario);
    const decks=parts.filter(p=>p.kind==='roof'||p.kind==='floor');
    const field=rubbleField(parts,{},{});
    assert.ok(decks.length);
    const samples=[{x:-92,z:128,y:8},{x:0,y:0,z:0}];
    for(const p of decks){
      for(const edge of [-.5,0,.5]){
        samples.push({x:p.x+edge*p.w,z:p.z-edge*p.d,y:p.y+p.h*.5});
        samples.push({x:p.x-edge*p.w,z:p.z+edge*p.d,y:p.y-p.h*.5-.02});
      }
    }
    for(const damage of [false,true,false]){
      decks.forEach((p,i)=>{p.dead=damage&&i%3!==0;});
      for(const ear of samples){
        const column=decks.filter(p=>!p.dead&&Math.abs(p.x-ear.x)<=p.w/2&&Math.abs(p.z-ear.z)<=p.d/2);
        const below=column.filter(p=>p.y+p.h/2<=ear.y+.04).sort((a,b)=>b.y-a.y);
        const {support,height}=field.deckBelow(ear,ear.y);
        assert.equal(support,below[0]??null);
        assert.equal(height,support?support.y+support.h/2:.06);
        assert.equal(field.sheltered(ear),column.some(p=>p.y-p.h/2>ear.y));
      }
    }
  }
});

test('eviction and reset cancel pending motion and landing cues',()=>{
  const tile={kind:'floor',x:0,y:3.48,z:0,w:3,d:3,h:.24};
  const stats={};
  const forbidden=()=>{throw Error('released pile updated');};
  const field=rubbleField([tile],{batch:()=>({moveRubble:forbidden,destroy(){}})},stats);
  for(const evict of [true,false]){
    tile.dead=false;
    field.add([{x:0,y:4,z:0}]);
    tile.dead=true;
    field.refresh();
    field.tick(1/60,12);
    assert.equal(stats.droppingPiles,1);
    if(evict)for(let i=0;i<12;i++)field.add([{x:8,y:1,z:0}]);
    else field.clear();
    assert.equal(stats.droppingPiles,0);
    field.tick(1,12);
    assert.equal(field.flush(forbidden),false);
  }
});

test('overflow keeps the low face of a rotated panel even after a flip',()=>{
  const piece={x:3,y:6,z:9,w:4,h:.2,d:2};
  const k=Math.SQRT1_2,out={};
  for(const [x,y,z,w,expected] of [
    [0,0,0,1,[3,5.9,9]], [0,0,k,k,[1,6,9]], [0,0,-k,k,[5,6,9]],
    [k,0,0,k,[3,6,10]], [1,0,0,0,[3,6.1,9]],
    [0,0,.00001,Math.sqrt(1-1e-10),[3,5.9,9]]
  ]){
    assert.equal(lowCorner(piece,{x,y,z,w},out),out);
    assert.deepEqual([out.x,out.y,out.z],expected);
  }
});

test('a second pulse lifts settled shards once, within budget and without rebuilding the batch',()=>{
  let uploads=0,landings=0,builds=0;
  const geometry={batch(){builds++;return {moveRubble(){uploads++;},destroy(){}};}};
  const stats={};
  const deck={kind:'floor',x:0,y:3.48,z:0,w:3,d:3,h:.24};
  const field=rubbleField([deck],geometry,stats);
  const chips=[0,.15,.25,8].map(x=>({x,y:4,z:0,turn:.4}));
  const at={x:0,y:3.6,z:0};
  field.add(chips);
  const start=chips[0].y;
  assert.deepEqual(field.restingPoint(),[8,.068,0]);
  assert.equal(field.lift({...at,y:0},3.65,2),0);
  assert.equal(field.lift(at,3.65,2),2);
  assert.equal(field.lift(at,.2,2),0);
  for(let i=0;i<14;i++)field.tick(1/60,0);
  field.flush(()=>landings++);
  assert.ok(chips[0].y>start+.5);
  assert.equal(chips[2].y,start);
  assert.equal(chips[3].speed,undefined);
  assert.equal(uploads,1);
  deck.dead=true;
  field.refresh();
  for(let i=0;i<180;i++)field.tick(1/60,15);
  field.flush(()=>landings++);
  assert.equal(landings,1);
  assert.equal(stats.droppingPiles,0);
  assert.equal(builds,1);
  assert.ok(chips.every(p=>p.y<.1));
  field.clear();
  assert.equal(field.restingPoint(),null);
  assert.equal(field.lift({...at,y:0},3.65,2),0);
});
