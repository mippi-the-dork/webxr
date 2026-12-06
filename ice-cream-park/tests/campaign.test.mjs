import assert from 'node:assert/strict';
import fs from 'node:fs';
import {LEVELS,WAVES,TYPES,fresh,build,move,sell,upgrade,start,stop,step,next,need,canPlace,layoutSnapshot,restoreLayout,testGame,machineCost,mastery,coneSpec,orderFor,beatNumber,pathFlash} from '../sim.mjs';
import {loadProgress,saveProgress,checkpoint,resume,record} from '../progression.mjs';
const solutions=JSON.parse(fs.readFileSync(new URL('./solutions.json',import.meta.url)));
let total=0,upgraded=0,coneCount=0;
let g=fresh(),p=loadProgress(null);
for(let i=0;i<WAVES.length;i++){
 assert.equal(g.wave,i);assert.equal(g.phase,'plan');
 const w=WAVES[i],plan=solutions[i];assert.ok(Array.isArray(plan));
 for(let id=0;id<g.machines.length;id++)if(g.machines[id]&&!g.machines[id].fixed)assert.ok(sell(g,id));
 for(const m of plan){assert.ok(canPlace(g,m.id),i+' blocked '+m.id);assert.ok(build(g,m.id,m.type),i+' funds');}
 for(let j=0;j<9;j++)step(g,1);
 for(const m of plan)if(m.pattern!=='area'){assert.ok(upgrade(g,m.id,m.pattern),i+' upgrade');upgraded++;}
 const snap=layoutSnapshot(g),t=testGame(g,0);assert.ok(!t.machines.some((m,id)=>m&&m===g.machines[id]));
 for(let j=0;j<300&&t.phase==='run';j++)step(t,1);
 assert.equal(t.correct,1,'test '+i);assert.deepEqual(layoutSnapshot(g),snap);
 assert.ok(start(g));
 for(let j=0;j<500&&g.phase==='run';j++)step(g,.25);
 assert.equal(g.correct,w.count,'campaign order '+(i+1));assert.equal(g.failed,0);
 assert.ok(g.results.every(r=>r.ok&&r.expected.join()===r.stack.join()));
 coneCount+=w.count;total+=g.time;record(p,g);checkpoint(p,g);
 assert.equal(resume(p).phase,g.phase);assert.equal(p.records[i].perfect,true);assert.equal(p.records[i].efficient,true);assert.equal(p.records[i].compact,true);assert.equal(p.records[i].steady,true);
 if(i===7)assert.ok(g.results.some(r=>r.history.some(h=>h.reason==='capped')));
 if(i===26)assert.ok(g.results.some(r=>r.history.some(h=>h.reason==='clash')));
 if(i<49)assert.ok(next(g));
}
assert.equal(g.phase,'won');assert.equal(p.unlocked,49);assert.equal(Object.keys(p.records).length,50);
const store={value:'',getItem(){return this.value},setItem(k,v){this.value=v}};assert.ok(saveProgress(store,p));assert.deepEqual(loadProgress(store),p);
g=fresh();assert.ok(build(g,0,'mango'));assert.ok(start(g));assert.ok(g.nextSpawn>=g.machines[0].finish);step(g,g.nextSpawn);assert.equal(g.carriers[0].stack[0],'mango');
assert.ok(stop(g));const before=layoutSnapshot(g);assert.ok(sell(g,0));assert.ok(restoreLayout(g,before));assert.equal(g.machines[0].type,'mango');
g=fresh(6);g.wave=30;assert.ok(LEVELS[6].tiles.some(t=>t.kind==='lawn'));assert.ok(!canPlace(g,LEVELS[6].tiles.find(t=>t.kind==='lawn').id));assert.ok(solutions[30].some(m=>m.pattern!=='area'));
g=fresh(9);g.wave=45;g.routeChoice=1;const tc=testGame(g);assert.equal(coneSpec(orderFor(tc),0).route,1);
g.wave=49;const specs=[coneSpec(WAVES[49],0),coneSpec(WAVES[49],1)];assert.notEqual(specs[0].phase,specs[1].phase);assert.notEqual(specs[0].route,specs[1].route);assert.notEqual(specs[0].pace,specs[1].pace);assert.notDeepEqual(specs[0].recipe,specs[1].recipe);
g=fresh(9);g.wave=45;g.routeChoice=1;for(const m of solutions[45])assert.ok(build(g,m.id+52,m.type));start(g);for(let i=0;i<200&&g.phase==='run';i++)step(g,1);assert.equal(g.correct,WAVES[45].count,'lane B');
console.log('50/50 perfect orders, '+coneCount+' cones, '+upgraded+' upgraded carts; '+(total/60).toFixed(1)+' min at 1× including preparation. Save, test sandbox, construction, undo, lane selection and mixed specifications passed.');
