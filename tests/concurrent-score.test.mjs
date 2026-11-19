import test from 'node:test';
import assert from 'node:assert/strict';
import {emptyData,createRound,setScore} from '../dist/core.mjs';
import {createDataSession} from '../dist/storage.mjs';

function setup(){
 const r=createRound({names:['나','친구']});
 let raw=JSON.stringify({...emptyData(),rounds:[r]});
 const storage={getItem:()=>raw,setItem:(_,v)=>{raw=v;}};
 const open=()=>createDataSession(storage,'rounds');
 const enter=(session,player,value)=>{
  const old=session.data.rounds[0];
  return session.commit({...session.data,rounds:[setScore(old,player,0,value)]},{roundId:r.id,player,hole:0,value});
 };
 return {open,enter};
}
test('100 pairs of stale sessions preserve scores in separate cells',()=>{
 for(let i=0;i<100;i++){
  const {open,enter}=setup(),a=open(),b=open();
  assert.equal(enter(a,0,3).ok,true);
  assert.equal(enter(b,1,4).ok,true);
  assert.deepEqual(open().data.rounds[0].scores.map(row=>row[0]),[3,4]);
 }
});
test('same cell conflict checks the latest score again before accepting replacement',()=>{
 const {open,enter}=setup(),a=open(),b=open();
 enter(a,0,4);
 assert.equal(enter(b,0,3).error,'score-conflict');
 assert.equal(b.pending.current,4);
 enter(a,0,5);
 assert.equal(b.retry(true).error,'score-conflict');
 assert.equal(b.pending.current,5);
 assert.equal(b.retry(true).ok,true);
 assert.equal(open().data.rounds[0].scores[0][0],3);
});
test('stale score cannot resurrect a deleted round',()=>{
 const {open,enter}=setup(),a=open(),b=open();
 assert.equal(a.commit({...a.data,rounds:[]}).ok,true);
 assert.equal(enter(b,0,3).ok,false);
 assert.equal(open().data.rounds.length,0);
});
