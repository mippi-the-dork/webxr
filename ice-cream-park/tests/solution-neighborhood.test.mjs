import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {WAVES,boardFor,orderFor,need,canPlace,move,swap,sell,build,patternOptions,canBuildPattern,step,mastery} from '../sim.mjs';
import {BONUS_ORDER_COUNT} from '../bonus-orders.mjs';
import {referenceGame,runReference} from '../developer-tools.mjs';
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'));
const plans={campaign:read('./solutions.json'),bonus:read('./bonus-solutions.json')};
const key=g=>JSON.stringify([g.routeChoice,g.machines.flatMap((m,id)=>m&&!m.fixed?[[id,m.type,m.pattern]]:[])]);
test('audit bounded single-edit neighborhoods of all 80 reference layouts',()=>{
 const rows=[];
 for(let wave=0;wave<WAVES.length+BONUS_ORDER_COUNT;wave++){
  const base=referenceGame(wave,plans);step(base,1);
  const w=orderFor(base),board=boardFor(base),ids=base.machines.flatMap((m,id)=>m&&!m.fixed?[id]:[]);
  const seen=new Set([key(base)]),row={wave,tested:0,passing:0,perfect:0,mastery:0,byEdit:{}};
  function candidate(kind,edit){
   const g=structuredClone(base);if(!edit(g))return;
   const k=key(g);if(seen.has(k))return;seen.add(k);
   const stats=row.byEdit[kind]??={tested:0,passing:0,perfect:0,mastery:0};
   row.tested++;stats.tested++;runReference(g,.5);
   if(g.correct>=need(w)){row.passing++;stats.passing++;}
   if(g.correct===w.count){row.perfect++;stats.perfect++;}
   if(Object.values(mastery(g)).every(Boolean)){row.mastery++;stats.mastery++;}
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
});
