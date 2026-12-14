import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {WAVES,start,step,layoutSnapshot,orderFor} from '../sim.mjs';
import {BONUS_ORDER_COUNT} from '../bonus-orders.mjs';
import {loadProgress,saveProgress,checkpoint,resume,record,SAVE_KEY} from '../progression.mjs';
import {referenceGame,runReference} from '../developer-tools.mjs';
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'));
const plans={campaign:read('./solutions.json'),bonus:read('./bonus-solutions.json')};
const memory=()=>({value:null,getItem(){return this.value;},setItem(k,v){this.value=v;}});
test('interrupted production restores a playable static layout for every authored order',()=>{
 for(let wave=0;wave<WAVES.length+BONUS_ORDER_COUNT;wave++){
  const storage=memory(),p=loadProgress(storage);p.unlocked=Math.min(wave,WAVES.length-1);
  if(wave>=WAVES.length)p.records[WAVES.length-1]={perfect:true};
  const g=referenceGame(wave,plans);assert.ok(start(g));step(g,.25);
  assert.equal(g.phase,'run');
  const before=layoutSnapshot(g),records=structuredClone(p.records);
  checkpoint(p,g);assert.ok(saveProgress(storage,p));
  const loaded=loadProgress(storage),restored=resume(loaded);
  assert.equal(restored.wave,wave);assert.equal(restored.phase,'plan');
  assert.equal(restored.credits,before.credits);assert.equal(restored.routeChoice,before.routeChoice);
  assert.deepEqual(restored.machines.map(m=>m&&[m.uid,m.type,m.pattern,m.fixed]),before.machines.map(m=>m&&[m.uid,m.type,m.pattern,m.fixed]));
  assert.equal(restored.carriers.length,0);assert.equal(restored.results.length,0);
  assert.deepEqual(loaded.records,records);
  runReference(restored,.25);assert.equal(restored.correct,orderFor(restored).count,'recovered order '+wave);
 }
});
test('malformed checkpoints cannot erase valid progression records',()=>{
 const storage=memory(),p=loadProgress(storage),g=runReference(referenceGame(0,plans),.25);
 record(p,g);checkpoint(p,g);
 const records=structuredClone(p.records),unlocked=p.unlocked;
 const mutations=[
  c=>{c.wave=-1;},
  c=>{c.layout.machines=[];},
  c=>{c.layout.credits=-1;},
  c=>{c.layout.routeChoice=999;},
  c=>{c.pulse=-1;},
  c=>{c.results=null;},
  c=>{c.layout.machines.find(Boolean).type='invalid';}
 ];
 for(const mutate of mutations){
  const damaged=structuredClone(p);mutate(damaged.checkpoint);
  assert.ok(saveProgress(storage,damaged));
  const loaded=loadProgress(storage),restored=resume(loaded);
  assert.equal(restored.phase,'plan');assert.equal(restored.wave,0);
  assert.deepEqual(loaded.records,records);assert.equal(loaded.unlocked,unlocked);
 }
});
test('storage read and write failures return safe defaults or failure indicators',()=>{
 const broken={getItem(){throw Error('blocked');},setItem(){throw Error('quota');}};
 const p=loadProgress(broken);assert.equal(p.unlocked,0);assert.deepEqual(p.records,{});
 assert.equal(saveProgress(broken,p),false);
 assert.equal(saveProgress(null,p),false);
 const storage=memory();storage.setItem(SAVE_KEY,'{invalid');
 assert.deepEqual(loadProgress(storage),{version:3,unlocked:0,records:{},checkpoint:null});
});
