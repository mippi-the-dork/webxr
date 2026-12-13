import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {WAVES,orderFor,need,coneSpec,cartCount,machineCost,mastery} from '../sim.mjs';
import {BONUS_ORDER_COUNT} from '../bonus-orders.mjs';
import {referenceGame,runReference} from '../developer-tools.mjs';
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'));
const plans={campaign:read('./solutions.json'),bonus:read('./bonus-solutions.json')};
test('all 80 reference layouts remain affordable and satisfy mastery budgets',()=>{
 const rows=[];
 for(let wave=0;wave<WAVES.length+BONUS_ORDER_COUNT;wave++){
  const g=referenceGame(wave,plans),w=orderFor(g),cost=machineCost(g),carts=cartCount(g),budget=g.credits+cost;
  const specs=Array.from({length:w.count},(_,i)=>coneSpec(w,i,g.routeChoice));
  const row={wave,budget,cost,headroom:budget-cost,carts,par:w.par,cartPar:w.cartPar,allowedMisses:w.count-need(w),distinctSpecs:new Set(specs.map(s=>JSON.stringify(s))).size};
  assert.ok(row.headroom>=0,'budget: '+wave);
  assert.ok(cost<=w.par&&carts<=w.cartPar,'mastery budget: '+wave);
  runReference(g,.25);
  assert.equal(g.correct,w.count,'perfect: '+wave);
  assert.ok(Object.values(mastery(g)).every(Boolean),'mastery: '+wave);
  rows.push(row);
 }
 assert.equal(rows.length,80);
 // Report actual reference costs, never claim exhaustive search minima.
 console.log('Campaign reference difficulty baseline:',JSON.stringify(rows));
});
