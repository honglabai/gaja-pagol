import {emptyData,setScore,validateBackup} from './core.mjs';
export function loadStore(storage,key){let raw=null;try{raw=storage.getItem(key);return {data:raw?validateBackup(JSON.parse(raw)):emptyData(),locked:false,error:false,raw};}catch{return {data:emptyData(),locked:true,error:true,raw};}}
export function persistStore(storage,key,data,locked=false){if(locked)return false;try{storage.setItem(key,JSON.stringify(data));return true;}catch{return false;}}

// Serialize the read/compare/write operation across tabs. Older browsers can
// use an exclusive IndexedDB transaction over the same origin as a mutex.
export async function withStoreLock(key, operation) {
 if (navigator.locks?.request) return navigator.locks.request(key,operation);
 return new Promise((resolve,reject)=>{
  const open=indexedDB.open('pagol-write-lock',1);
  open.onupgradeneeded=()=>open.result.createObjectStore('lock');
  open.onerror=()=>reject(open.error);
  open.onsuccess=()=>{
   const db=open.result,tx=db.transaction('lock','readwrite');
   let result;
   tx.objectStore('lock').get(key).onsuccess=()=>{
    try{result=operation();}catch(e){tx.abort();reject(e);}
   };
   tx.oncomplete=()=>{db.close();resolve(result);};
   tx.onabort=()=>{db.close();reject(tx.error||Error('저장 잠금을 열지 못했어요.'));};
  };
 });
}

function readSnapshot(raw) {
 if(raw===null)return emptyData();
 const parsed=JSON.parse(raw);
 // Backups discard undo stacks. Locally written, valid history is safe to replay.
 const histories=parsed.rounds?.map(round=>round.history);
 const data=validateBackup(parsed);
 data.rounds.forEach((round,i)=>{
  const history=histories[i];
  if(Array.isArray(history)&&history.length<=100&&history.every(entry=>
   Number.isInteger(entry?.h)&&entry.h>=0&&entry.h<round.holes&&
   (entry.kind==='par'?[3,4,5].includes(entry.old):entry.kind==='score'&&
    Number.isInteger(entry.p)&&entry.p>=0&&entry.p<round.names.length&&
    (entry.old===null||Number.isInteger(entry.old)&&entry.old>=1&&entry.old<=30))))round.history=history;
 });
 return data;
}

export function createDataSession(storage,key) {
 const loaded=loadStore(storage,key);
 let {data,raw,locked}=loaded;
 if(!locked)data=readSnapshot(raw);
 let error=locked?'protected':null,pending=null;
 function refresh(){
  const latest=storage.getItem(key);
  if(latest===raw)return false;
  try{data=readSnapshot(latest);locked=false;}
  catch{locked=true;error='protected';}
  raw=latest;
  return true;
 }
 function apply(next,context,baseRaw,baseRound,overrule=false){
  try{
   refresh();
   if(locked)return {ok:false,error:'protected'};
   if(raw!==baseRaw||overrule){
    const current=data.rounds.find(r=>r.id===context.roundId);
    const {player,hole,value}=context;
    if(!current||!baseRound||current.status!==baseRound.status||!Number.isInteger(player)||
       !Number.isInteger(hole)||current.names[player]!==baseRound.names[player]||
       current.holes!==baseRound.holes){
     error=null;pending=null;return {ok:false,error:'stale'};
    }
    const now=current.scores[player][hole];
    const expected=overrule?pending.current:baseRound.scores[player][hole];
    const merged=setScore(current,player,hole,value);
    next={...data,rounds:data.rounds.map(r=>r.id===current.id?merged:r)};
    if(now!==expected&&now!==value){
     error='score-conflict';pending={next,context,baseRaw,baseRound,current:now};
     return {ok:false,error,context};
    }
   }
   const encoded=JSON.stringify(next);
   storage.setItem(key,encoded);
   raw=encoded;data=next;pending=null;error=null;
   return {ok:true,data,context};
  }catch(e){
   error=e?.name==='QuotaExceededError'?'quota':e?.name==='SecurityError'?'access':'write';
   pending={next,context,baseRaw,baseRound};
   return {ok:false,error,context};
  }
 }
 return {
  get data(){return data;}, get locked(){return locked;},get raw(){return raw;},
  get pending(){return pending;},get error(){return error;},
  refresh(){if(pending)return false;try{return refresh();}catch{return false;}},
  commit(next,context={}){
   if(pending)return {ok:false,blocked:true,error};
   if(locked)return {ok:false,error:'protected'};
   return apply(next,context,raw,data.rounds.find(r=>r.id===context.roundId));
  },
  retry(overrule=false){
   if(!pending)return {ok:false,error:'empty'};
   if(error==='score-conflict'&&!overrule)return {ok:false,error};
   return apply(pending.next,pending.context,pending.baseRaw,pending.baseRound,overrule);
  },
  discard(){pending=null;error=locked?'protected':null;this.refresh();},
  replace(next,expected=raw){
   const candidate=validateBackup(structuredClone(next));
   try{
    if(storage.getItem(key)!==expected){refresh();return {ok:false,error:'stale'};}
    const encoded=JSON.stringify(candidate);storage.setItem(key,encoded);
    raw=encoded;data=candidate;locked=false;error=null;pending=null;return {ok:true,data};
   }catch{return {ok:false,error:'write'};}
  }
 };
}
