import assert from 'node:assert/strict';
import fs from 'node:fs';
import {LEVELS,WAVES,TYPES,fresh,build,move,sell,upgrade,start,stop,step,next,need,canPlace,layoutSnapshot,restoreLayout,testGame,machineCost,mastery,coneSpec,orderFor,beatNumber,pathFlash,canFastFinish,flavorOf,isDirty} from '../sim.mjs';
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
g=fresh(9);g.wave=45;g.routeChoice=1;for(const m of [{id:110,type:'mango'},{id:116,type:'apple'}])assert.ok(build(g,m.id,m.type));start(g);for(let i=0;i<200&&g.phase==='run';i++)step(g,1);assert.equal(g.correct,WAVES[45].count,'lane B');
// Peak investment cannot be reduced retroactively by selling carts mid-order.
g=fresh();g.wave=0;const first=solutions[0][0];assert.ok(build(g,first.id,first.type));assert.ok(start(g));const spare=LEVELS[0].tiles.find(t=>canPlace(g,t.id));assert.ok(build(g,spare.id,'apple'));assert.ok(sell(g,spare.id));assert.equal(mastery(g).efficient,false);assert.equal(mastery(g).steady,false);
assert.equal(LEVELS[0].tiles.length,48);assert.equal(LEVELS[9].tiles.length,160);
assert.equal(flavorOf('dirty:cherry'),'cherry');assert.ok(isDirty('dirty:mango'));
let birdHits=0,logHits=0,fastCones=0,idleFinish=0;
for(let i=0;i<50;i++){g=fresh(Math.floor(i/5));g.wave=i;g.credits+=i%5;for(const m of solutions[i])assert.ok(build(g,m.id,m.type));step(g,10);for(const m of solutions[i])if(m.pattern!=='area')assert.ok(upgrade(g,m.id,m.pattern));start(g);for(let j=0;j<500&&g.phase==='run';j++){if(canFastFinish(g))idleFinish++;step(g,.5);birdHits+=g.events.filter(e=>e.kind==='hazard'&&e.hazard==='bird'&&e.changed).length;logHits+=g.events.filter(e=>e.kind==='hazard'&&e.hazard==='log'&&e.changed).length;fastCones+=g.carriers.filter(c=>c.speed===2).length;}assert.equal(g.correct,WAVES[i].count,'fresh '+i);}
assert.ok(birdHits>0&&logHits>0&&fastCones>0&&idleFinish>0);console.log({birdHits,logHits,fastCones,idleFinish});
console.log('50/50 perfect orders, '+coneCount+' cones, '+upgraded+' upgraded carts; '+(total/60).toFixed(1)+' min at 1× including preparation. Save, test sandbox, construction, undo, lane selection and mixed specifications passed.');

// Half-tile occupancy follows the route, including west/north movement and corners.
const {tileAtPath,pathTileIndex}=await import('../sim.mjs');
for(const b of LEVELS)for(const r of b.routes)for(let i=0;i<r.length;i++){
 assert.equal(pathTileIndex(i+.5),i+1);
 assert.equal(tileAtPath(i+.499,r).s,i);assert.equal(tileAtPath(i+.5,r).s,i+1);
}
// Auto travel cannot skip future actions, change output or order timing.
let autoWall=0,normalWall=0;
for(let i=0;i<50;i++){
 const a=fresh(Math.floor(i/5));a.wave=i;a.credits+=i%5;
 for(const m of solutions[i])assert.ok(build(a,m.id,m.type));step(a,10);
 for(const m of solutions[i])if(m.pattern!=='area')assert.ok(upgrade(a,m.id,m.pattern));
 start(a);const b=structuredClone(a);
 for(let j=0;j<1000&&a.phase==='run';j++)step(a,.25);
 for(let j=0;j<1000&&b.phase==='run';j++){
  const fast=canFastFinish(b),rate=fast?4:1,before=b.time;step(b,.25*rate);autoWall+=(b.time-before)/rate;
  if(fast)assert.ok(!b.events.some(e=>['process','hazard','drop'].includes(e.kind)&&e.kind!=='drop'), 'unexpected action during auto travel '+i);
 }
 normalWall+=a.time;assert.equal(b.phase,a.phase);assert.deepEqual(b.results,a.results);assert.ok(Math.abs(a.time-b.time)<1e-7);
}
assert.ok(autoWall<normalWall);
console.log('Auto travel preserved all 50 solutions and exact event outcomes; '+(normalWall/60).toFixed(1)+' → '+(autoWall/60).toFixed(1)+' min including preparation.');

const {arrivalMarkers}=await import('../presentation.mjs');
let overtakingOrders=0;
for(let i=0;i<WAVES.length;i++){
 const g=fresh(Math.floor(i/5));g.wave=i;g.credits+=i%5;
 for(const m of solutions[i])assert.ok(build(g,m.id,m.type));step(g,10);
 for(const m of solutions[i])if(m.pattern!=='area')assert.ok(upgrade(g,m.id,m.pattern));
 start(g);
 for(let j=0;j<800&&g.phase==='run';j++){
  step(g,.25);const markers=arrivalMarkers(g.results,WAVES[i].count);
  assert.deepEqual(markers.slice(0,g.results.length).map(m=>m.id),g.results.map(r=>r.id));
  assert.ok(markers.slice(g.results.length).every(m=>m.state==='pending'));
  assert.equal(markers.filter(m=>m.state==='pass').length,g.correct);
  assert.equal(markers.filter(m=>m.state==='fail').length,g.failed);
 }
 if(g.results.some((r,j)=>r.id!==j))overtakingOrders++;
}
assert.ok(overtakingOrders>0);console.log(overtakingOrders+' orders have out-of-spawn-order arrivals; all ticket markers remain chronological.');

// Preselected patterns use one atomic construction purchase and retain beat timing.
const {placementCost,placementPreview,placeSelected,canBuildPattern,pathAt,cartCount}=await import('../sim.mjs');
{
 let early=fresh(5),id=LEVELS[5].tiles.find(t=>canPlace(early,t.id)).id;
 assert.equal(canBuildPattern(early,'mango','north'),false);
 const old=early.credits;assert.equal(build(early,id,'mango','north'),false);assert.equal(early.credits,old);
 let advanced=fresh(7);advanced.wave=36;advanced.credits=10;
 const plan=solutions[36][0],cost=placementCost(plan.type,plan.pattern),preview=placementPreview(advanced,plan.id,plan.type,plan.pattern);
 assert.ok(preview.valid);assert.equal(preview.cost,cost);assert.equal(preview.pattern,plan.pattern);
 const money=advanced.credits;assert.ok(placeSelected(advanced,plan.id,plan.type,plan.pattern).placed);
 assert.equal(advanced.credits,money-cost);assert.equal(advanced.machines[plan.id].level,2);assert.equal(advanced.machines[plan.id].pattern,plan.pattern);
 assert.equal(beatNumber(advanced.machines[plan.id].finish),TYPES[plan.type].beat);
 assert.ok(sell(advanced,plan.id));assert.equal(advanced.credits,money);
 advanced.credits=cost-1;assert.equal(build(advanced,plan.id,plan.type,plan.pattern),false);
 // Previous saves are migrated without losing money or progress when plots become restricted.
 const oldSave=loadProgress(null);oldSave.unlocked=36;const blocked=LEVELS[7].tiles.find(t=>t.kind==='lawn');
 advanced.machines[blocked.id]={uid:999,type:'mango',pattern:'north',level:2,fixed:false,finish:0};
 checkpoint(oldSave,advanced);const restored=resume(oldSave);
 assert.equal(restored.wave,36);assert.equal(restored.machines[blocked.id],null);assert.equal(restored.layoutRefund,3);assert.equal(restored.credits,advanced.credits+3);
}
// Two-cart mastery in these orders is impossible with default area coverage.
for(const i of [36,47]){
 const b=LEVELS[Math.floor(i/5)],base=fresh(b.index);base.wave=i;base.credits=100;
 const candidates=b.tiles.filter(t=>canPlace(base,t.id)).flatMap(t=>Object.keys(TYPES).map(type=>({id:t.id,type})));
 const solves=plan=>{const g=structuredClone(base);for(const m of plan)if(!build(g,m.id,m.type))return false;start(g);for(let j=0;j<250&&g.phase==='run';j++)step(g,1);return g.correct===WAVES[i].count;};
 assert.ok(!solves([]));
 for(let a=0;a<candidates.length;a++){const p=candidates[a];assert.ok(!solves([p]));for(let j=0;j<a;j++){const q=candidates[j];if(p.id!==q.id&&TYPES[p.type].cost+TYPES[q.type].cost<=WAVES[i].par)assert.ok(!solves([p,q]),'area-only mastery '+i);}}
}
console.log('Preselected pattern costs, unlocks, refunds, save migration, and two late pattern-dependent mastery challenges validated.');
// Render-only overtaking cannot change simulation and leaves space for the scoop silhouette.
const {displayConePosition}=await import('../presentation.mjs');let minimum=Infinity;
for(let i=0;i<WAVES.length;i++){
 const b=LEVELS[Math.floor(i/5)],g=fresh(b.index);g.wave=i;g.credits+=i%5;
 for(const m of solutions[i])assert.ok(build(g,m.id,m.type,m.pattern));start(g);
 for(let n=0;n<20000&&g.phase==='run';n++){step(g,1/60);const positions=g.carriers.map(c=>displayConePosition(c,g.carriers,(s,r)=>pathAt(s,b.routes[r])));for(let j=0;j<positions.length;j++)for(let k=0;k<j;k++){const a=positions[j],d=positions[k];minimum=Math.min(minimum,Math.hypot(a.x-d.x,a.z-d.z));}}
 assert.equal(g.correct,WAVES[i].count);
}
assert.ok(minimum>.53,'Overtaking clearance '+minimum);
console.log('60 Hz overtaking replay across 50 orders: minimum cone center separation '+minimum.toFixed(3)+' tiles.');
