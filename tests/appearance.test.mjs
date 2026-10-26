import test from 'node:test';import assert from 'node:assert/strict';
const load=()=>import('../dist/appearance.mjs');
test('font arrows step and stop at each end',async()=>{const {stepFont}=await load();assert.equal(stepFont(1,1),1.15);assert.equal(stepFont(1.15,1),1.3);assert.equal(stepFont(1.3,1),1.3);assert.equal(stepFont(1,-1),1);assert.equal(stepFont(1.3,-1),1.15);});
test('install control hides only for completed or standalone installation',async()=>{const {showInstall}=await load();assert.equal(showInstall(false,false),true);assert.equal(showInstall(true,false),false);assert.equal(showInstall(false,true),false);});
