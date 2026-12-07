import assert from 'node:assert/strict';
import {newPark,sharedFragment,readShared,proofLayout,DRAFTS_KEY} from '../creative-core.mjs';
import {validateLevel,encodeLevel} from '../level-codec.mjs';
import {fresh,boardFor,build,start,step,next,mastery,move,state,stop,sell} from '../sim.mjs?v=20261207-4';
import {SAVE_KEY} from '../progression.mjs';
import {PARK_RUNS_KEY,MAX_PARKS,saveParkRun,resumeParkRun,discardParkRun,parkRunStatus,visitPark,finishPark,passportEntry} from '../community.mjs';
import {PARK_COLLECTION,featuredParks} from '../park-collection.mjs';
const map=new Map([[SAVE_KEY,'campaign untouched'],[DRAFTS_KEY,'creator untouched']]);
const storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
const level=validateLevel({...newPark(),name:'Checkpoint Park',orders:[newPark().orders[0],newPark().orders[0]]}),code=encodeLevel(level),fragment=sharedFragment(level),park=readShared(fragment);
const results=[];let g=fresh(0,level);
visitPark(storage,park,fragment);
assert.ok(saveParkRun(storage,g,results));assert.equal(resumeParkRun(storage,level),null);
const id=boardFor(g).tiles.find(t=>t.x===-3&&t.z===-1).id;
assert.ok(build(g,id,'mango'));assert.ok(saveParkRun(storage,g,results));
let loaded=resumeParkRun(storage,level);assert.deepEqual(proofLayout(loaded.game),proofLayout(g));assert.equal(loaded.game.credits,g.credits);assert.equal(loaded.game.phase,'plan');assert.equal(loaded.game.attempts,0);
assert.ok(start(g));step(g,3);assert.ok(saveParkRun(storage,g,results));
loaded=resumeParkRun(storage,level);assert.equal(loaded.game.phase,'plan');assert.equal(loaded.game.carriers.length,0);assert.equal(loaded.game.results.length,0);assert.equal(loaded.game.attempts,1);assert.deepEqual(proofLayout(loaded.game),proofLayout(g));
g=loaded.game;assert.ok(start(g));while(g.phase==='run')step(g,1);assert.equal(g.phase,'complete');
results.push({correct:g.correct,total:2,mastery:mastery(g)});assert.ok(saveParkRun(storage,g,results));
loaded=resumeParkRun(storage,level);assert.equal(loaded.game.wave,1);assert.equal(loaded.game.phase,'plan');assert.equal(loaded.game.credits,g.credits);assert.equal(loaded.game.score,g.correct);assert.equal(loaded.game.attempts,2);assert.deepEqual(loaded.results,results);assert.deepEqual(proofLayout(loaded.game),proofLayout(g));assert.deepEqual(parkRunStatus(storage,code),{order:2,total:2,attempts:2});
// Resuming after the NEXT ORDER button must be equivalent to resuming directly after the pass.
assert.ok(next(g));assert.ok(saveParkRun(storage,g,results));assert.deepEqual(proofLayout(resumeParkRun(storage,level).game),proofLayout(loaded.game));assert.equal(resumeParkRun(storage,level).game.credits,loaded.game.credits);
g=loaded.game;assert.ok(start(g));while(g.phase==='run')step(g,1);assert.equal(g.phase,'won');results.push({correct:g.correct,total:2,mastery:mastery(g)});
const win=finishPark(storage,park,fragment,results,g.attempts);assert.ok(win.saved&&win.newBest);assert.equal(win.summary.attempts,3);assert.ok(saveParkRun(storage,g,results));assert.equal(resumeParkRun(storage,level),null);assert.equal(passportEntry(storage,level).completions,1);assert.equal(passportEntry(storage,level).best.correct,4);
// Every featured park's proof can be rebuilt and resumed with its exact path,
// upgrades, fixture placements, configuration, money and authored rules.
for(const feature of featuredParks()){
 const l=feature.level;let q=fresh(0,l),done=[];
 for(let i=0;i<l.orders.length;i++){
  for(let j=0;j<q.machines.length;j++)if(q.machines[j]&&!q.machines[j].fixed)assert.ok(sell(q,j));
  q.routeChoice=feature.proof[i].lane;for(const cart of feature.proof[i].carts)assert.ok(build(q,...cart));
  assert.ok(saveParkRun(storage,q,done));const saved=resumeParkRun(storage,l);assert.ok(saved,feature.level.name);assert.equal(saved.game.credits,q.credits);assert.deepEqual(proofLayout(saved.game),proofLayout(q));
  assert.deepEqual(saved.game.machines.map(m=>m?.fixed?[m.type,m.pattern]:null),q.machines.map(m=>m?.fixed?[m.type,m.pattern]:null));
  q=saved.game;assert.ok(start(q));while(q.phase==='run')step(q,1);assert.ok(mastery(q).perfect,feature.level.name);
  done.push({correct:q.correct,total:l.orders[i].count,mastery:mastery(q)});
  if(q.phase==='complete')assert.ok(next(q));else assert.equal(q.phase,'won');
 }
 assert.ok(discardParkRun(storage,l));
}
// Independent parks, reset only current run, corrupted records and storage denial.
const a=fresh(0,level),other=validateLevel({...level,name:'Another park'}),b=fresh(0,other);
for(const q of [a,b]){assert.ok(build(q,id,'mango'));assert.ok(saveParkRun(storage,q,[]));}
assert.ok(discardParkRun(storage,level));assert.equal(resumeParkRun(storage,level),null);assert.ok(resumeParkRun(storage,other));assert.equal(passportEntry(storage,level).completions,1);
const original=map.get(PARK_RUNS_KEY);
for(const tamper of [r=>r.wave=999,r=>r.attempts=-1,r=>r.layout.lane=9,r=>r.layout.carts.push(r.layout.carts[0]),r=>r.layout.carts[0][1]='constructor',r=>r.layout.carts[0][0]=999,r=>r.orders=[{correct:100,total:2,mastery:{}}]]){
 const runs=JSON.parse(original);tamper(runs.find(r=>r.code===encodeLevel(other)));map.set(PARK_RUNS_KEY,JSON.stringify(runs));assert.equal(resumeParkRun(storage,other),null);
}
map.set(PARK_RUNS_KEY,original);
const denied={getItem(){throw Error('denied')},setItem(){throw Error('denied')}};
assert.equal(resumeParkRun(denied,other),null);assert.equal(saveParkRun(denied,b,[]),false);
for(let i=0;i<MAX_PARKS+2;i++){const l=validateLevel({...level,name:'Run '+i});const q=fresh(0,l);assert.ok(build(q,id,'mango'));assert.ok(saveParkRun(storage,q,[]));}
assert.equal(JSON.parse(map.get(PARK_RUNS_KEY)).length,MAX_PARKS);assert.equal(resumeParkRun(storage,other),null);
assert.equal(map.get(SAVE_KEY),'campaign untouched');assert.equal(map.get(DRAFTS_KEY),'creator untouched');
console.log('Community checkpoints: planning, interrupted production, passed order, exact budget, featured proof replay, independent reset, completion, malformed saves, bounded storage and campaign/creator isolation passed.');
