import test from 'node:test';
import assert from 'node:assert/strict';
import {createRound,emptyData,validateBackup} from '../dist/core.mjs';
import * as records from '../dist/records.mjs';
const game=(holes,score,date='2026-11-01',names=['나','친구'])=>({...createRound({holes,names}),date, status:'done',scores:names.map((_,i)=>Array(holes).fill(score+i))});

test('overview separates hole counts, excludes active rounds and sorts actual dates',()=>{
 const a=game(9,3,'2026-10-01'),b=game(9,4,'2026-11-01'),c=game(18,4),d=game(36,5),active=createRound({names:['나']});
 const out=records.recordOverview([a,c,b,d,active]);
 assert.equal(out.completed,4);assert.equal(out.totalHoles,72);assert.equal(out.totalStrokes,315);
 assert.equal(out.groups[0].holes,9);assert.equal(out.groups[0].count,2);assert.equal(out.groups[0].average,31.5);assert.equal(out.groups[0].best,27);assert.equal(out.groups[0].latest,36);
 assert.equal(out.groups[1].average,72);assert.equal(out.groups.find(g=>g.holes===36).best,180);assert.equal(out.results[0].date,'2026-11-01');assert.equal(out.results.at(-1).id,a.id);
});
test('empty and active-only records have no invented average or best',()=>{
 for(const rounds of [[],[createRound({names:['나']})]]){
 const o=records.recordOverview(rounds);assert.equal(o.completed,0);assert.equal(o.totalHoles,0);assert.equal(o.totalStrokes,0);assert.ok(o.groups.every(g=>g.count===0&&g.average===null&&g.best===null&&g.latest===null));}
});
test('personal result defaults to first player and persists a different player without changing scores',()=>{
 const r=game(9,3),data={...emptyData(),rounds:[r]};assert.equal(records.myResult(r).name,'나');
 const next=records.selectRecordPlayer(data,r.id,1);assert.equal(records.myResult(next.rounds[0]).total,36);assert.equal(records.myResult(next.rounds[0]).relative,9);
 assert.equal(records.recordOverview(next.rounds).totalStrokes,36);assert.equal(data.rounds[0].myPlayer,undefined);assert.deepEqual(next.rounds[0].scores,r.scores);
 assert.throws(()=>records.selectRecordPlayer(data,r.id,2));assert.throws(()=>records.selectRecordPlayer(data,r.id,-1));assert.throws(()=>records.selectRecordPlayer(data,'missing',0));
});
test('active deletion removes only target and never mutates other records or input',()=>{
 const a=createRound({names:['나']}),b=createRound({names:['친구']}),done=game(18,3),data={...emptyData(),rounds:[a,done,b]};
 const next=records.removeActiveRound(data,b.id);assert.deepEqual(next.rounds.map(r=>r.id),[a.id,done.id]);assert.equal(data.rounds.length,3);assert.equal(next.rounds[1],done);
 assert.throws(()=>records.removeActiveRound(data,done.id));assert.throws(()=>records.removeActiveRound(data,'missing'));
});
test('backup accepts legacy selection absence and validates present personal player',()=>{
 const d={...emptyData(),rounds:[game(9,3)]};assert.doesNotThrow(()=>validateBackup(structuredClone(d)));
 for(const index of [-1,2,0.5,'1',null]){const invalid=structuredClone(d);invalid.rounds[0].myPlayer=index;assert.throws(()=>validateBackup(invalid));}
 d.rounds[0].myPlayer=1;assert.equal(validateBackup(d).rounds[0].myPlayer,1);
});
test('record changes are committed only after durable save and respect protected data',()=>{
 const data={...emptyData(),rounds:[createRound({names:['나']})]},next=records.removeActiveRound(data,data.rounds[0].id);let raw=JSON.stringify(data);
 const storage={getItem(){return raw},setItem(k,v){raw=v}};
 assert.equal(records.commitRecordChange(storage,'test',next),next);assert.equal(JSON.parse(raw).rounds.length,0);
 raw=JSON.stringify(data);assert.throws(()=>records.commitRecordChange(storage,'test',next,true));assert.equal(JSON.parse(raw).rounds.length,1);
 assert.throws(()=>records.commitRecordChange({setItem(){throw Error('quota')}},'test',next));assert.equal(data.rounds.length,1);
});
