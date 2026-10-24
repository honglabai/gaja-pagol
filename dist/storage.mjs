import {emptyData,validateBackup} from './core.mjs';
export function loadStore(storage,key){let raw=null;try{raw=storage.getItem(key);return {data:raw?validateBackup(JSON.parse(raw)):emptyData(),locked:false,error:false,raw};}catch{return {data:emptyData(),locked:true,error:true,raw};}}
export function persistStore(storage,key,data,locked=false){if(locked)return false;try{storage.setItem(key,JSON.stringify(data));return true;}catch{return false;}}
