import test from 'node:test';
import assert from 'node:assert/strict';
import {recordBook} from '../src/sandbox/records.js';

test('a newer record from another tab wins even before its storage event',()=>{
  const data=new Map();
  const storage=()=>({getItem:key=>data.get(key)??null,setItem:(k,v)=>data.set(k,v)});
  const a=recordBook(storage),b=recordBook(storage);
  assert.equal(a('port:points',100).value,100);
  b('port:points',400);
  assert.equal(a('port:points',200).value,400);
  assert.equal(a('yard:points',0).value,0);
  a('port:circuit',4);
  b('port:circuit',2);
  assert.equal(a('port:circuit',3).value,2);
  b('port:points',600);
  a.refresh('zona-cero:best:1:port:points');
  assert.equal(a('port:points',200).value,600);
  assert.equal(data.size,3);
});

test('failed writes stay local and do not repeat on each frame',()=>{
  let writes=0;
  const best=recordBook(()=>({getItem:()=>'5',setItem:()=>{writes++;throw Error('quota');}}));
  for(let i=0;i<100;i++)assert.deepEqual(best('port:air',3),{value:3,temporary:true});
  best.refresh(null);
  assert.equal(best('port:air',4).value,3);
  assert.equal(writes,1);
  const blocked=recordBook(()=>{throw Error('denied');});
  assert.deepEqual(blocked('port:points',0),{value:0,temporary:true});
  const practice=recordBook(null);
  assert.deepEqual(practice('port:points',10),{value:10,temporary:false});
  assert.equal(practice('port:points',5).value,10);
});

test('ignore impossible circuit saves and never overwrite an unreadable key',()=>{
  let failed=false,writes=0;
  const best=recordBook(()=>({
    getItem(){if(failed)throw Error('denied');return '6';},
    setItem(){writes++;}
  }));
  assert.equal(best('yard:circuit',null).value,null);
  best('yard:circuit',4);
  failed=true;
  assert.deepEqual(best('yard:circuit',2),{value:2,temporary:true});
  assert.equal(writes,1);
});
