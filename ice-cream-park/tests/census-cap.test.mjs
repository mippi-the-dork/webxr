import assert from 'node:assert/strict';
import {newPark} from '../creative-core.mjs';
import {validateLevel} from '../level-codec.mjs';
import {fresh,boardFor,machineCover} from '../sim.mjs';
import {censusPlacements,formatSolutionCount} from '../census-placements.mjs';
import {countStaticLayouts,censusText} from '../creator-census.mjs';
import {campaignTemplate} from '../creator-templates.mjs';
const p=newPark(),b=boardFor(fresh(0,p)),slots=censusPlacements(b,{types:['mango'],upgrades:true,budget:3});
assert.ok(b.tiles.some(t=>t.kind==='empty'&&!slots.some(s=>s.id===t.id)));
assert.ok(slots.some(s=>!s.options.some(o=>o.pattern==='area')));
for(const s of slots)for(const o of s.options)assert.ok(machineCover(s.id,o,b).length);
assert.equal(formatSolutionCount(999999),'999,999');assert.equal(formatSolutionCount(1000000),'1,000,000');assert.equal(formatSolutionCount(1000001),'1,000,000+');
assert.match(censusText({exact:true,passing:1000001,mastery:42,weighted:true}),/1,000,000\+ passing · 42 full mastery/);
assert.equal(formatSolutionCount(99999,100000),'99,999');assert.equal(formatSolutionCount(100000,100000),'100,000');assert.equal(formatSolutionCount(100001,100000),'100,000+');
assert.match(censusText({exact:true,passing:100001,mastery:100001,weighted:true,countCap:100000}),/100,000\+ passing · 100,000\+ full mastery/);
for(const q of [validateLevel({...p,machines:['mango','apple'],upgrades:true,lots:[[-3,-1],[-3,2],[0,-1]],orders:[{...p.orders[0],money:3}]}),...([0,4,8,9].map(i=>{const q=campaignTemplate(i);q.lots=(q.lots??boardFor(fresh(0,q)).tiles.filter(t=>t.kind==='empty').map(t=>[t.x,t.z])).slice(0,5);for(const f of q.fixtures??[])if(!q.lots.some(([x,z])=>x===f.x&&z===f.z))q.lots.push([f.x,f.z]);q.orders=[{...q.orders[0],money:2}];return validateLevel(q);}))]){
 const brute=await countStaticLayouts(q,0,{limit:Infinity,yieldEvery:1000});const dp=await countStaticLayouts(q,0,{frontierOnly:true});
 if(brute.weighted){const replay=await countStaticLayouts(q,0,{limit:1e7,yieldEvery:1000});assert.equal(replay.exact,true);assert.equal(dp.passing,replay.passing);assert.equal(dp.mastery,replay.mastery);}
 else{assert.equal(dp.passing,brute.passing);assert.equal(dp.mastery,brute.mastery);}
}
// A small cap exercises saturation in both search implementations, including
// mastery stopping the passing search when both are already above the cap.
const simple=campaignTemplate(0);
for(const opts of [{frontierOnly:true},{limit:20000,yieldEvery:1000}]){
 const capped=await countStaticLayouts(simple,0,{...opts,countCap:1});
 assert.equal(capped.exact,true);assert.deepEqual([capped.countCap,capped.passing,capped.mastery],[1,2,2]);
 const split=await countStaticLayouts(simple,0,{...opts,countCap:10,masteryCap:1});assert.equal(split.exact,true);assert.deepEqual([split.passing,split.mastery],[11,2]);
}
assert.match(censusText({exact:false,passing:20000,mastery:1001,masteryDone:true,weighted:true,countCap:100000,masteryCap:1000}),/≥20,000 passing · 1,000\+ full mastery/);
console.log('Census path reach, cap boundary, grouped vs replay counts validated.');
