import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {WAVES,boardFor,orderFor,need,canPlace,move,swap,sell,build,patternOptions,canBuildPattern,step,mastery} from '../sim.mjs';
import {goldMastery,levelGold} from '../mastery-benchmarks.mjs';
import {record,checkpoint,resume,saveProgress,loadProgress} from '../progression.mjs';
import {BONUS_ORDER_COUNT} from '../bonus-orders.mjs';
import {referenceGame,runReference} from '../developer-tools.mjs';
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'));
const plans={campaign:read('./solutions.json'),bonus:read('./bonus-solutions.json')};
const key=g=>JSON.stringify([g.routeChoice,g.machines.flatMap((m,id)=>m&&!m.fixed?[[id,m.type,m.pattern]]:[])]);
test('audit bounded single-edit neighborhoods of all 80 reference layouts',()=>{
 const rows=[],goldRecords={};
 for(let wave=0;wave<WAVES.length+BONUS_ORDER_COUNT;wave++){
  const base=referenceGame(wave,plans);step(base,1);
  const w=orderFor(base),board=boardFor(base),ids=base.machines.flatMap((m,id)=>m&&!m.fixed?[id]:[]);
  const seen=new Set([key(base)]),row={wave,tested:0,passing:0,perfect:0,mastery:0,gold:0,goldExample:null,byEdit:{}};
  function candidate(kind,edit){
   const g=structuredClone(base);if(!edit(g))return;
   const k=key(g);if(seen.has(k))return;seen.add(k);
   const stats=row.byEdit[kind]??={tested:0,passing:0,perfect:0,mastery:0};
   row.tested++;stats.tested++;runReference(g,.5);
   if(g.correct>=need(w)){row.passing++;stats.passing++;}
   if(g.correct===w.count){row.perfect++;stats.perfect++;}
   if(Object.values(mastery(g)).every(Boolean)){row.mastery++;stats.mastery++;}
   if(goldMastery(g)){row.gold++;if(!row.goldExample){row.goldExample={kind,cost:g.peakCost,carts:g.peakCarts,layout:JSON.parse(k)};const p={version:3,unlocked:Math.min(wave,WAVES.length-1),records:{},checkpoint:null};if(wave>=WAVES.length)p.records[WAVES.length-1]={perfect:true};record(p,g);assert.equal(p.records[wave]?.gold,true);checkpoint(p,g);const storage={value:null,setItem(_k,v){this.value=v;},getItem(){return this.value;}};assert.ok(saveProgress(storage,p));const loaded=loadProgress(storage);assert.equal(loaded.records[wave].gold,true);assert.equal(goldMastery(resume(loaded)),true);goldRecords[wave]=true;}}
  }
  for(const id of ids){
   const m=base.machines[id],t=board.tiles[id];
   // Only cardinal one-tile relocations; not an exhaustive board search.
   for(const target of board.tiles)if(Math.abs(t.x-target.x)+Math.abs(t.z-target.z)===1&&canPlace(base,target.id))candidate('move',g=>move(g,id,target.id));
   candidate('remove',g=>sell(g,id));
   for(const pattern of ['area',...patternOptions(m.type)])if(pattern!==m.pattern&&canBuildPattern(base,m.type,pattern))candidate('pattern',g=>sell(g,id)&&build(g,id,m.type,pattern));
  }
  for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++)candidate('swap',g=>swap(g,ids[i],ids[j]));
  rows.push(row);
 }
 assert.equal(rows.length,80);
 assert.ok(rows.every(r=>r.mastery<=r.perfect&&r.perfect<=r.passing&&r.passing<=r.tested));
 console.log('Solution neighborhood audit:',JSON.stringify(rows));
 const parks=Array.from({length:10},(_,level)=>{const records=Object.fromEntries(Array.from({length:5},(_,i)=>[level*5+i,{gold:!!goldRecords[level*5+i]}]));return {level:level+1,demonstrated:levelGold(records,level),orders:Object.keys(records).filter(w=>records[w].gold).map(Number)};});
 console.log('Gold attainability audit:',JSON.stringify({parks,orders:rows.filter(r=>r.gold).map(r=>({wave:r.wave,count:r.gold,example:r.goldExample})),unproven:rows.filter(r=>!r.gold).map(r=>r.wave)}));
});
