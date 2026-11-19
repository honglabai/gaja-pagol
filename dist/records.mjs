import {supportedHoles} from './core.mjs';
import {summary} from './core.mjs';
import {persistStore} from './storage.mjs';

export function myResult(round){
 const index=Number.isInteger(round.myPlayer)&&round.myPlayer>=0&&round.myPlayer<round.names.length?round.myPlayer:0;
 return {...summary(round)[index],player:index};
}
export function recordOverview(rounds){
 const results=rounds.filter(r=>r.status==='done').sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));
 const groups=supportedHoles.map(holes=>{
  const scores=results.filter(r=>r.holes===holes).map(r=>myResult(r).total);
  return {holes,count:scores.length,average:scores.length?scores.reduce((a,b)=>a+b,0)/scores.length:null,best:scores.length?Math.min(...scores):null,latest:scores[0]??null};
 });
 return {completed:results.length,totalHoles:results.reduce((a,r)=>a+r.holes,0),totalStrokes:results.reduce((a,r)=>a+myResult(r).total,0),groups,results};
}
export function removeActiveRound(data,id){
 const round=data.rounds.find(r=>r.id===id);
 if(!round||round.status!=='active')throw Error('진행 중인 경기를 찾지 못했어요.');
 return {...data,rounds:data.rounds.filter(r=>r.id!==id)};
}
export function selectRecordPlayer(data,id,index){
 const round=data.rounds.find(r=>r.id===id);
 if(!round||!Number.isInteger(index)||index<0||index>=round.names.length)throw Error('내 이름을 다시 선택해 주세요.');
 return {...data,rounds:data.rounds.map(r=>r.id===id?{...r,myPlayer:index}:r)};
}
export function commitRecordChange(storage,key,next,locked=false){
 if(!persistStore(storage,key,next,locked))throw Error('저장하지 못했어요. 기존 기록을 유지했어요. 설정에서 백업해 주세요.');
 return next;
}

export const sortRounds = rounds => [...rounds].sort((a,b) => Date.parse(b.date) - Date.parse(a.date));

export function restoreDeletedRound(data, round, index=0) {
 if (data.rounds.some(r => r.id === round.id)) throw Error('같은 경기 기록이 있어 되돌릴 수 없어요.');
 if (data.rounds.length >= 1000) throw Error('경기 저장 한도에 도달했어요. 먼저 백업해 주세요.');
 const rounds = [...data.rounds];
 rounds.splice(Math.max(0, Math.min(index, rounds.length)), 0, structuredClone(round));
 return {...data, rounds};
}
