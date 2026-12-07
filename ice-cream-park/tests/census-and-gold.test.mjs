import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fresh,build,sell,start,step,mastery,placementCost,WAVES} from '../sim.mjs';
import {model,evaluateModel} from './census-model.mjs';
import {BENCHMARKS,goldMastery,levelGold} from '../mastery-benchmarks.mjs';
import {loadProgress,checkpoint,resume,record} from '../progression.mjs';
const proofs=JSON.parse(fs.readFileSync(new URL('./solutions.json',import.meta.url)));
let seed=21345;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;};
function replay(i,carts,lane=0){const g=fresh(Math.floor(i/5));g.wave=i;g.credits+=i%5;g.routeChoice=lane;for(const c of carts)assert.ok(build(g,c.id,c.type,c.pattern));assert.ok(start(g));while(g.phase==='run')step(g,1);return g;}
let samples=0;
for(let i=0;i<50;i++){
 const m=model(i),proof=proofs[i];
 assert.deepEqual(BENCHMARKS[i],[proof.reduce((n,c)=>n+placementCost(c.type,c.pattern),0),proof.length]);
 assert.equal(evaluateModel(m,proof).correct,WAVES[i].count,'reference '+i);
 const real=replay(i,proof);assert.equal(goldMastery(real),false,'reference should never earn gold');
 for(let k=0;k<12;k++){
  const carts=k%2?proof.map(c=>({...c})):[],lots=m.lots.slice();if(k%2&&carts.length)carts.splice(rnd(carts.length),1);
  const n=rnd(6);for(let j=0;j<n&&lots.length;j++){const l=lots.splice(rnd(lots.length),1)[0];if(carts.some(c=>c.id===l.id))continue;const opts=l.opts.flatMap(o=>o.variants.filter(Boolean));const [type,pattern]=opts[rnd(opts.length)];const c={id:l.id,type,pattern};if(carts.reduce((a,b)=>a+placementCost(b.type,b.pattern),0)+placementCost(type,pattern)<=m.budget)carts.push(c);}
  const r=evaluateModel(m,carts),g=replay(i,carts);assert.equal(r.pass,['complete','won'].includes(g.phase),'pass '+i);assert.equal(r.perfect,g.correct===WAVES[i].count,'perfect '+i);if(r.pass)assert.equal(r.correct,g.correct);samples++;
 }
}
// Independently enumerate the entire 10:03 mastery space (zero, one or
// two carts within $4), counting physical placements, not event signatures.
const finalModel=model(47),eligible=finalModel.lots.flatMap(l=>l.opts.flatMap(o=>o.variants.filter(Boolean).map(([type,pattern])=>({id:l.id,type,pattern,cost:o.cost}))));
let exact=Number(evaluateModel(finalModel,[]).perfect);
for(let a=0;a<eligible.length;a++){const c=eligible[a];if(c.cost>4)continue;if(evaluateModel(finalModel,[c]).perfect)exact++;for(let b=a+1;b<eligible.length;b++){const d=eligible[b];if(c.id!==d.id&&c.cost+d.cost<=4&&evaluateModel(finalModel,[c,d]).perfect)exact++;}}
assert.equal(exact,1,'unique 10:03 mastery layout');
const lane=model(45,1);const layout=[{id:110,type:'mango',pattern:'area'},{id:116,type:'apple',pattern:'area'}];assert.ok(evaluateModel(lane,layout).perfect);assert.ok(goldMastery(replay(45,layout,1)));
// A genuine live-edited run beats the static reference for 4:01.
const live=fresh(3);assert.ok(build(live,6,'strawberry'));assert.ok(start(live));while(live.pulse<10)step(live,1);assert.ok(sell(live,6));assert.ok(build(live,34,'tangerine'));while(live.phase==='run')step(live,1);
assert.equal(live.correct,3);assert.equal(live.peakCost,2);assert.equal(live.peakCarts,1);assert.equal(mastery(live).steady,false);assert.ok(goldMastery(live));
// Gold is based on peak usage, not the final cheap layout or simply having live edits.
const g=replay(45,layout,1);g.runEdits=2;assert.ok(goldMastery(g));g.peakCost=4;assert.equal(goldMastery(g),false);g.peakCost=2;g.peakCarts=3;assert.equal(goldMastery(g),false);g.peakCarts=2;g.earnedMastery={...g.earnedMastery,perfect:false};assert.equal(goldMastery(g),false);
const better=replay(45,layout,1),p=loadProgress(null);record(p,better);assert.equal(p.records[45].gold,true);checkpoint(p,better);assert.ok(goldMastery(resume(p)));record(p,replay(45,proofs[45]));assert.equal(p.records[45].gold,true);assert.equal(levelGold(p.records,9),false);for(let i=46;i<50;i++)record(p,replay(i,proofs[i]));assert.ok(levelGold(p.records,9));
console.log(samples+' sampled static layouts and all 50 references agree with the simulation; gold peak limits, live edits, persistence and level award validated.');
