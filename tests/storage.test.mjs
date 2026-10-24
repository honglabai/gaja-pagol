import test from 'node:test';
import assert from 'node:assert/strict';
import {emptyData} from '../dist/core.mjs';
const load=()=>import('../dist/storage.mjs');
test('corrupted original remains intact when later save is attempted',async()=>{const {loadStore,persistStore}=await load();let raw='{broken json';const storage={getItem:()=>raw,setItem:(_,v)=>raw=v};const session=loadStore(storage,'test');assert.equal(session.locked,true);assert.equal(persistStore(storage,'test',emptyData(),session.locked),false);assert.equal(raw,'{broken json');assert.equal(session.raw,raw);});
test('valid records can be read and saved; quota failure preserves original',async()=>{const {loadStore,persistStore}=await load();let raw=JSON.stringify(emptyData());const storage={getItem:()=>raw,setItem:(_,v)=>raw=v};assert.equal(loadStore(storage,'test').locked,false);const d=emptyData();d.friends=['친구'];assert.equal(persistStore(storage,'test',d,false),true);assert.deepEqual(loadStore(storage,'test').data.friends,['친구']);const prior=raw;storage.setItem=()=>{throw Error('quota')};assert.equal(persistStore(storage,'test',emptyData(),false),false);assert.equal(raw,prior);});
