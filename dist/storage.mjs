import {emptyData,validateBackup} from './core.mjs';
export function loadStore(storage,key){let raw=null;try{raw=storage.getItem(key);return {data:raw?validateBackup(JSON.parse(raw)):emptyData(),locked:false,error:false,raw};}catch{return {data:emptyData(),locked:true,error:true,raw};}}
export function persistStore(storage,key,data,locked=false){if(locked)return false;try{storage.setItem(key,JSON.stringify(data));return true;}catch{return false;}}

// Keep the last successful snapshot separate from a change that needs retrying.
export function createDataSession(storage, key) {
 const loaded = loadStore(storage, key);
 let {data, locked, raw} = loaded;
 let error = locked ? 'protected' : null;
 let pending = null;

 function write(next, context) {
  try {
   storage.setItem(key, JSON.stringify(next));
  } catch (e) {
   error = e?.name === 'QuotaExceededError' ? 'quota' : e?.name === 'SecurityError' ? 'access' : 'write';
   return {ok:false, error, context};
  }
  data = next;
  pending = null;
  error = null;
  return {ok:true, data, context};
 }
 return {
  get data() {return data;},
  get locked() {return locked;},
  get raw() {return raw;},
  get error() {return error;},
  get pending() {return pending;},
  commit(next, context={}) {
   if (pending) return {ok:false, blocked:true, error, context:pending.context};
   if (locked) return {ok:false, error:'protected', context};
   const candidate = structuredClone(next);
   const result = write(candidate, context);
   if (!result.ok) pending = {next:candidate, context:structuredClone(context)};
   return result;
  },
  retry() {
   if (!pending) return {ok:false, error:'empty'};
   return write(pending.next, pending.context);
  },
  discard() {
   pending = null;
   error = locked ? 'protected' : null;
  },
  replace(next) {
   const result = write(validateBackup(structuredClone(next)), {label:'백업 불러오기'});
   if (result.ok) {
    locked = false;
    raw = null;
   }
   return result;
  }
 };
}
