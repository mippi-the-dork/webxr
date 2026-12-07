import assert from 'node:assert/strict';
import fs from 'node:fs';
import {BONUS_ORDERS,bonusWave,bonusOrder,isBonusWave,BONUS_ORDER_COUNT} from '../bonus-orders.mjs';
import {WAVES,LEVELS,TYPES,freshBonus,isBonus,boardFor,levelIndex,orderIndex,orderFor,unlocked,upgradesEnabled,need,build,start,step,next,mastery,layoutSnapshot,placementCost} from '../sim.mjs';
import {loadProgress,saveProgress,record,checkpoint,resume,bonusUnlocked,canSelectOrder} from '../progression.mjs';
import {orderBenchmark,goldMastery} from '../mastery-benchmarks.mjs';
import {orderHint} from '../hints.mjs';
const layouts=JSON.parse(fs.readFileSync(new URL('./bonus-solutions.json',import.meta.url)));
assert.equal(WAVES.length,50);
assert.equal(BONUS_ORDERS.length,30);
assert.equal(BONUS_ORDER_COUNT,30);
assert.equal(layouts.length,30);
assert.throws(()=>freshBonus(10,0));
assert.throws(()=>freshBonus(0,3));
const progress=loadProgress(null);
assert.equal(bonusUnlocked(progress),false);
progress.unlocked=49;
assert.equal(canSelectOrder(progress,50),false,'reaching the last order is not completion');
const play=(level,index,layout,dt)=>{
 const g=freshBonus(level,index);
 for(const c of layout)assert.ok(build(g,c.id,c.type,c.pattern),'valid cart '+JSON.stringify(c));
 assert.ok(start(g));
 for(let j=0;j<5000&&g.phase==='run';j++)step(g,dt);
 return g;
};
let sols=0,total=0,ruins=0;
for(let l=0;l<10;l++)for(let i=0;i<3;i++){
 const wave=bonusWave(l,i),j=wave-50,w=bonusOrder(wave),proof=layouts[j],g=freshBonus(l,i);
 assert.ok(isBonus(g)&&isBonusWave(wave));
 assert.equal(boardFor(g),LEVELS[l]);assert.equal(levelIndex(g),l);assert.equal(orderIndex(g),i);assert.equal(orderFor(g),w);
 assert.equal(g.credits,w.par);assert.equal(w.money,w.par);assert.equal(need(w),6);assert.equal(w.inputs.length,3);
 assert.deepEqual(w.inputs.map(s=>s.pace).sort(),[.5,1,2]);
 assert.equal(new Set(w.inputs.map(s=>s.phase)).size,3);
 assert.ok(Object.keys(TYPES).every(k=>unlocked(g,k)));assert.ok(upgradesEnabled(g));
 assert.deepEqual(orderBenchmark(wave),[proof.reduce((n,c)=>n+placementCost(c.type,c.pattern),0),proof.length]);
 assert.equal(orderHint(g,w,boardFor(g)),w.idea);
 for(const rate of [.25,1]){
  const r=play(l,i,proof,rate);
  assert.equal(r.phase,'won','bonus '+wave);assert.equal(r.correct,6);assert.equal(r.failed,0);
  assert.ok(r.results.every(x=>x.ok));
  assert.deepEqual(mastery(r),{perfect:true,efficient:true,compact:true,steady:true});
  assert.equal(next(r),false,'bonus orders are independent');
  assert.equal(goldMastery(r),false,'reference itself is not gold');
  if(rate===1){total+=r.correct;ruins+=r.results.flatMap(x=>x.history).filter(h=>h.reason==='bird'&&h.changed).length;}
 }
 for(let k=0;k<proof.length;k++)assert.notEqual(play(l,i,proof.filter((_,n)=>n!==k),1).correct,6,'reference cart redundant '+wave+'/'+k);
 sols++;
}
assert.ok(ruins>0,'at least one bird challenge involves spoiling scoops');
const passed=play(0,0,layouts[0],1);
record(progress,passed);checkpoint(progress,passed);assert.equal(progress.records[50],undefined);assert.equal(progress.checkpoint,null);
progress.records[49]={perfect:false};assert.ok(bonusUnlocked(progress));
assert.ok(Array.from({length:30},(_,i)=>canSelectOrder(progress,50+i)).every(Boolean));assert.equal(canSelectOrder(progress,80),false);
record(progress,passed);checkpoint(progress,passed);
assert.equal(progress.unlocked,49);assert.ok(progress.records[50].perfect);
assert.equal(resume(progress).phase,'won');assert.equal(resume(progress).wave,50);
const planning=freshBonus(9,2);assert.ok(build(planning,layouts[29][0].id,layouts[29][0].type,layouts[29][0].pattern));
checkpoint(progress,planning);assert.equal(resume(progress).wave,79);assert.equal(resume(progress).credits,planning.credits);
assert.deepEqual(resume(progress).machines.map(m=>m?.type),planning.machines.map(m=>m?.type));
const storage={value:'',setItem(k,v){this.value=v},getItem(){return this.value}};assert.ok(saveProgress(storage,progress));assert.deepEqual(loadProgress(storage),progress);
delete progress.records[49];assert.equal(resume(progress).wave,0);
console.log(sols+' independent bonus layouts replayed at two step sizes: '+total+' accepted cones, '+ruins+' spoiled scoops recovered; unlock, persistence, budgets and nonredundancy passed.');
