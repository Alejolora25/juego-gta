import {allowance} from './challenge.js';

const prefix='zona-cero:best:1:';
function valid(map,n){
  if(!Number.isSafeInteger(n))return false;
  if(map.endsWith(':points'))return n>=0;
  return n>0&&(!map.endsWith(':circuit')||n<=allowance);
}

// Cache settled scores. Read again immediately before competing with
// another tab, even if its asynchronous storage event has not arrived.
export function recordBook(storage){
  const cache=new Map();
  function best(map,score){
    const key=prefix+map;
    let entry=cache.get(key);
    const higher=map.endsWith(':points');
    const beats=(n,old)=>valid(map,n)&&(old==null||(higher?n>old:n<old));
    if(entry&&!entry.stale&&!beats(score,entry.value))return entry;
    let disk=null,store;
    if(storage)try{
      store=storage();
      const raw=store.getItem(key);
      if(raw!==null&&/^\d+$/.test(raw)&&valid(map,+raw))disk=+raw;
    }catch{store=null;}
    // Keep a known record if reading fails. Practice runs never touch disk.
    let value=entry&&(entry.temporary||!store)&&beats(entry.value,disk)?entry.value:disk;
    let temporary=value!==disk&&!!storage;
    if(beats(score,value)){
      value=score;
      temporary=!!storage;
      if(store)try{
        store.setItem(key,String(value));
        temporary=false;
      }catch{ /* Quota or privacy restriction. Retain the session value. */ }
    }
    entry={value,temporary};
    cache.set(key,entry);
    return entry;
  }
  best.refresh=key=>{
    if(key===null)for(const entry of cache.values())entry.stale=true;
    else if(cache.has(key))cache.get(key).stale=true;
  };
  return best;
}
