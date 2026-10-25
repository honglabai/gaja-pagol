import test from 'node:test';
import assert from 'node:assert/strict';
const load=()=>import('../dist/senior-ui.mjs');
test('blank optional names produce usable labels without keyboard input',async()=>{const {participantNames}=await load();assert.deepEqual(participantNames([],4),['나','동반자 2','동반자 3','동반자 4']);assert.deepEqual(participantNames(['  김친구  ',''],2),['김친구','동반자 2']);assert.throws(()=>participantNames([],5));});
test('quick score choices expose one-tap numbers and selected checkmark',async()=>{const {quickScores}=await load();const html=quickScores(1,2,4);assert.match(html,/김|4타/);assert.match(html,/aria-pressed="true"/);assert.equal((html.match(/data-action="quick-score"/g)||[]).length,5);assert.match(html,/data-player="1"/);assert.match(html,/data-hole="2"/);});
test('remaining count distinguishes unentered score from completed score',async()=>{const {holeProgress}=await load();assert.deepEqual(holeProgress({names:['나','친구'],scores:[[3],[null]]},0),{entered:1,total:2,remaining:1,firstMissing:1});assert.equal(holeProgress({names:['나'],scores:[[3]]},0).remaining,0);});
