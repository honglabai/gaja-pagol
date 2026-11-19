import test from 'node:test';
import assert from 'node:assert/strict';
import {createRound,setScore,emptyData,summary,validateBackup,supportedHoles} from '../dist/core.mjs';
import {recordOverview} from '../dist/records.mjs';
import {visitInfo,sameVenue,venueFields} from '../dist/course-visit.mjs';
import {directory} from '../dist/courses-data.mjs';
import {findCourses} from '../dist/course-utils.mjs';
import {createDataSession} from '../dist/storage.mjs';

test('complete, export and restore every supported length with personal totals and tied ranks',()=>{
 for(const holes of supportedHoles){
  let round=createRound({names:['나','친구'],holes});
  for(let h=0;h<holes;h++)for(let p=0;p<2;p++)round=setScore(round,p,h,3);
  round.status='done';
  const data=validateBackup(JSON.parse(JSON.stringify({...emptyData(),rounds:[round]})));
  assert.equal(recordOverview(data.rounds).totalStrokes,holes*3);
  assert.deepEqual(summary(data.rounds[0]).map(p=>[p.total,p.rank]),[[holes*3,1],[holes*3,1]]);
 }
});
test('choose an exact venue from initials, do not link old same-name records by name alone',()=>{
 const [a,b]=findCourses(directory,{query:'ㅎㄹ'}).filter(c=>c.name==='효령파크골프장');
 const entry={course:a.name,...venueFields(a)};
 assert.ok(sameVenue(entry,a));assert.ok(!sameVenue(entry,b));
 assert.ok(!sameVenue({course:a.name},a));
 assert.ok(sameVenue({course:a.name,courseAddress:a.address},a));
});
test('expiry and local Seoul day control labels and booking targets',()=>{
 const s={method:'온라인',periodEnd:'2026-11-19',bookingUrl:'https://example.test',status:'휴장',statusDate:'2026-11-19'};
 assert.equal(visitInfo(s,new Date('2026-11-19T14:59:00Z')).today,'휴장');
 const expired=visitInfo(s,new Date('2026-11-19T15:00:00Z'));
 assert.equal(expired.bookingUrl,null);assert.equal(expired.today,'방문 전 확인');
 assert.ok(expired.expired);assert.equal(visitInfo().eligibility,'운영기관에 확인');
});
test('destructive replacement or stale par change cannot erase new input',()=>{
 let raw;const store={getItem:()=>raw??null,setItem:(_,s)=>{raw=s;}};
 const a=createDataSession(store,'s'),r=createRound({names:['나']});
 a.commit({...a.data,rounds:[r]});
 const b=createDataSession(store,'s');
 a.commit({...a.data,rounds:[setScore(r,0,0,3)]},{roundId:r.id,player:0,hole:0,value:3});
 assert.equal(b.replace(emptyData()).error,'stale');
 assert.equal(b.data.rounds[0].scores[0][0],3);
});

test('each official venue maps to a unique directory ID and a dated operator source',async()=>{
 const {officialCourses}=await import('../dist/course-official.mjs');
 const dirs=new Set(directory.map(c=>c.id));
 for(const [id,src] of Object.entries(officialCourses)){
  assert.ok(dirs.has(id));assert.ok(src.label&&/^https:\/\//.test(src.url));
  assert.match(src.checked,/^\d{4}-\d{2}-\d{2}$/);
  if(src.bookingUrl)assert.match(src.bookingUrl,/^https:\/\//);
  if(src.periodEnd)assert.equal(visitInfo(src,new Date('2099-01-01')).bookingUrl,null);
 }
});
