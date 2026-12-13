import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {WAVES,orderFor,replayOrderAttempt,layoutSnapshot,next,sell} from '../sim.mjs';
import {BONUS_ORDER_COUNT} from '../bonus-orders.mjs';
import {record,checkpoint,resume,saveProgress,loadProgress,bonusUnlocked} from '../progression.mjs';
import {referenceGame,runReference} from '../developer-tools.mjs';
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'));
const plans={campaign:read('./solutions.json'),bonus:read('./bonus-solutions.json')};
const memory=()=>({value:null,getItem(){return this.value;},setItem(k,v){this.value=v;}});
test('all 80 completed reference orders can replay twice without duplicate rewards or lost achievements',()=>{
 for(let wave=0;wave<WAVES.length+BONUS_ORDER_COUNT;wave++){
  const storage=memory(),p=loadProgress(storage);p.unlocked=Math.min(wave,WAVES.length-1);
  if(wave>=WAVES.length)p.records[WAVES.length-1]={perfect:true};
  let g=runReference(referenceGame(wave,plans),.25);
  record(p,g);const original=structuredClone(p.records),unlocked=p.unlocked,credits=g.credits,score=g.score;
  for(let i=0;i<2;i++){
   assert.ok(replayOrderAttempt(g),'replay '+wave);
   assert.equal(g.credits,credits);assert.equal(g.score,score);
   const layout=layoutSnapshot(g);
   checkpoint(p,g);assert.ok(saveProgress(storage,p));
   g=resume(loadProgress(storage));
   assert.equal(g.wave,wave);assert.equal(g.phase,'plan');assert.equal(g.replaying,true);
   assert.deepEqual(layoutSnapshot(g),layout,'layout retained '+wave);
   runReference(g,.25);assert.equal(g.correct,orderFor(g).count,'replay perfect '+wave);
   assert.equal(g.credits,credits,'no duplicate reward '+wave);assert.equal(g.score,score);
   record(p,g);assert.deepEqual(p.records,original);assert.equal(p.unlocked,unlocked);
  }
  if(g.phase==='complete'){assert.ok(next(g));assert.equal(g.replaying,false);}
 }
});
test('a failed replay cannot revoke earned mastery or relock bonus orders',()=>{
 const storage=memory(),p=loadProgress(storage);p.unlocked=WAVES.length-1;
 p.records[WAVES.length-1]={perfect:true,efficient:true,compact:true,steady:true,gold:true};
 const g=runReference(referenceGame(0,plans),.25);record(p,g);
 const before=structuredClone(p.records);
 assert.ok(replayOrderAttempt(g));
 for(let id=0;id<g.machines.length;id++)if(g.machines[id]&&!g.machines[id].fixed)assert.ok(sell(g,id));
 runReference(g,.25);assert.equal(g.phase,'failed');record(p,g);
 checkpoint(p,g);assert.ok(saveProgress(storage,p));
 const loaded=loadProgress(storage);assert.deepEqual(loaded.records,before);
 assert.equal(loaded.unlocked,WAVES.length-1);assert.ok(bonusUnlocked(loaded));
});
