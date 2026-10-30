import {APP_URL} from './app-sharing.mjs';
export const kinds=['app','result','card','course','meeting','qr'];
export function shareLink(kind='app',id=''){const u=new URL(APP_URL);u.searchParams.set('from',kinds.includes(kind)?kind:'app');if(kind==='course'&&/^[A-Za-z0-9_-]{1,100}$/.test(id))u.hash='course/'+id;return u.href;}
export function publicName(name,index,full=false){if(full)return name;const s=String(name||'').trim();return s?s[0]+'○'.repeat(Math.min(2,Math.max(1,s.length-1))):`참가자 ${index+1}`;}
export function growthEvent(storage,name,kind='app'){try{const key='pagol-sharing-stats',d=JSON.parse(storage.getItem(key)||'{}');if(!d||typeof d!=='object'||Array.isArray(d))return;const event=String(name).replace(/[^a-z_]/g,'').slice(0,40),source=kinds.includes(kind)?kind:'app',k=event+':'+source;d[k]=(Number.isSafeInteger(d[k])?d[k]:0)+1;storage.setItem(key,JSON.stringify(d));}catch{}}
