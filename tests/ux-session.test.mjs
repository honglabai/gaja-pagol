import test from 'node:test';
import assert from 'node:assert/strict';
import {createRound, emptyData, setScore} from '../dist/core.mjs';
import {createDataSession} from '../dist/storage.mjs';
import {removeActiveRound, restoreDeletedRound} from '../dist/records.mjs';
import {pickerSuggestions, recordingHoles} from '../dist/course-picker.mjs';

test('a failed score keeps the old snapshot until retry, even after another input', () => {
 const original = {...emptyData(),rounds:[setScore(createRound({names:['나']}),0,0,4)]};
 let raw = JSON.stringify(original), blocked = true;
 const storage = {
  getItem: () => raw,
  setItem: (_,value) => {
   if (blocked) throw new DOMException('quota','QuotaExceededError');
   raw = value;
  }
 };
 const session = createDataSession(storage,'key');
 const next = score => ({...session.data,rounds:[setScore(session.data.rounds[0],0,0,score)]});
 assert.equal(session.commit(next(5),{label:'5타'}).ok,false);
 assert.equal(session.commit(next(6),{label:'6타'}).blocked,true);
 assert.equal(session.error,'quota');
 assert.equal(session.pending.context.label,'5타');
 assert.equal(session.data.rounds[0].scores[0][0],4);
 assert.equal(createDataSession(storage,'key').data.rounds[0].scores[0][0],4);
 blocked = false;
 assert.equal(session.retry().ok,true);
 assert.equal(session.pending,null);
 assert.equal(createDataSession(storage,'key').data.rounds[0].scores[0][0],5);
});

test('discard preserves old data and only explicit restore can replace damaged data', () => {
 let raw = JSON.stringify(emptyData()), blocked = true;
 const storage = {
  getItem: () => raw,
  setItem: (_,value) => {
   if (blocked) throw new DOMException('blocked','SecurityError');
   raw = value;
  }
 };
 const session = createDataSession(storage,'key');
 assert.equal(session.commit({...emptyData(),friends:['친구']}).error,'access');
 session.discard();
 assert.equal(session.pending,null);
 assert.deepEqual(session.data.friends,[]);
 blocked = false;
 raw = '{broken';
 const protectedSession = createDataSession(storage,'key');
 assert.equal(protectedSession.commit(emptyData()).error,'protected');
 assert.equal(raw,'{broken');
 assert.equal(protectedSession.replace(emptyData()).ok,true);
 assert.equal(protectedSession.locked,false);
});

test('undoing a deletion restores only the selected round and rejects a duplicate ID', () => {
 const first = createRound({names:['나']});
 const second = setScore(createRound({names:['친구']}),0,0,4);
 const old = {...emptyData(),rounds:[first, second]};
 const deleted = removeActiveRound(old,second.id);
 const restored = restoreDeletedRound(deleted,second,1);
 assert.deepEqual(restored,old);
 assert.throws(() => restoreDeletedRound(restored,second,1), /같은 경기/);
});

test('picker preserves addresses for same-name courses and limits expanded suggestions', () => {
 const list = Array.from({length:10},(_,i) => ({id:'course'+i,name:'가평구장',address:'주소'+i}));
 const first = pickerSuggestions(list,'ㄱㅍ');
 assert.equal(first.items.length,8);
 assert.equal(first.total,10);
 assert.equal(first.hasMore,true);
 assert.equal(pickerSuggestions(list,'ㄱㅍ',{limit:16}).items.length,10);
 assert.deepEqual(pickerSuggestions(list,'',{favorites:['course9']}).items,[list[9]]);
 assert.equal(recordingHoles(36),36);
 assert.equal(recordingHoles(27),null);
});
