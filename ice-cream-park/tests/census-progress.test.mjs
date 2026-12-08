import assert from 'node:assert/strict';
import {campaignTemplate} from '../creator-templates.mjs';
import {countStaticLayouts,censusProgressText,CENSUS_CACHE_LIMITS} from '../creator-census.mjs';
import {ORDER_COUNTS} from '../order-census.mjs';
// Independent native campaign totals remain the authority. Include capped,
// uncapped, fixtures, upgrades and mixed selectable routes.
for(const i of [0,1,2,10,30,47]){
 const p=[];const r=await countStaticLayouts(campaignTemplate(Math.floor(i/5)),i%5,{frontierOnly:true,progressInterval:0,sliceMs:1,onProgress:(n,t,k,s)=>p.push(s)});
 assert.equal(r.exact,true);assert.deepEqual([r.passing,r.mastery],ORDER_COUNTS[i].map(Number),'order '+i);
 assert.ok(p.length>2);assert.ok(p.some(s=>s.passing>0&&(!s.passingDone||!s.masteryDone)));
 for(let j=0;j<p.length;j++){
  const s=p[j];assert.ok(s.cacheEntries<=CENSUS_CACHE_LIMITS.frontierEntries+CENSUS_CACHE_LIMITS.reachEntries);
  assert.ok(s.cacheBytes<=CENSUS_CACHE_LIMITS.frontierBytes+CENSUS_CACHE_LIMITS.reachBytes);
  assert.ok(s.passing<=r.passing&&s.mastery<=r.mastery);
  if(j){assert.ok(s.passing>=p[j-1].passing);assert.ok(s.mastery>=p[j-1].mastery);}
 }
 assert.equal(p.at(-1).passingDone,true);assert.equal(p.at(-1).masteryDone,true);
}
// This difficult order used to stall at ~70k state visits. Cancel based on
// work rather than machine-dependent wall time; keep the confirmed counts.
let last;const partial=await countStaticLayouts(campaignTemplate(8),2,{frontierOnly:true,progressInterval:0,sliceMs:1,cancel:()=>last?.checked>100000,onProgress:(n,t,k,s)=>last=s});
assert.equal(partial.cancelled,true);assert.equal(partial.exact,false);assert.ok(partial.checked>100000);
assert.ok(partial.passing<=Number(ORDER_COUNTS[42][0]));assert.ok(partial.mastery<=Number(ORDER_COUNTS[42][1]));
assert.match(censusProgressText({weighted:true,checked:70000,passing:123,mastery:8,passingDone:false,masteryDone:true,phase:'passing'}),/70,000.*≥123 passing.*8 mastery.*Counting passing/);
console.log('Exact and capped counts, monotonic proven lower bounds, cache ceilings and cancellation beyond 100k grouped states validated.');
