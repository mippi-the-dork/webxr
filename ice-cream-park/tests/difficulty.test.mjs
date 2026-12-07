import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DIFFICULTY_TIERS,difficultyTier,difficultyMarkup} from '../difficulty.mjs';
import {orderComplexity,parkComplexity} from '../park-design.mjs';
import {LEVEL_DEFS} from '../campaign.mjs';
import {BONUS_ORDERS} from '../bonus-orders.mjs';
import {PARK_COLLECTION} from '../park-collection.mjs';
assert.deepEqual(DIFFICULTY_TIERS,['Gentle','Moderate','Tricky','Hard','Expert']);
assert.deepEqual([0,2,3,4,5,6,7,11,12,30].map(n=>difficultyTier(n).rating),[1,1,2,2,3,3,4,4,5,5]);
const campaign=LEVEL_DEFS.flatMap(l=>l.orders.map((_,i)=>orderComplexity(l,i)));
const bonus=BONUS_ORDERS.map((w,i)=>orderComplexity({...LEVEL_DEFS[Math.floor(i/3)],orders:[w]},0));
assert.equal(campaign.length,50);assert.equal(bonus.length,30);
assert.deepEqual(new Set(campaign.map(d=>d.rating)),new Set([1,2,3,4,5]));
assert.deepEqual(new Set(bonus.map(d=>d.rating)),new Set([4,5]));
for(const d of [...campaign,...bonus,...PARK_COLLECTION.map(x=>parkComplexity(x.level))]){
 assert.equal(d.label,DIFFICULTY_TIERS[d.rating-1]);
 assert.equal(difficultyTier(d.score).rating,d.rating);
 for(const compact of [true,false]){
  const markup=difficultyMarkup(d,{compact});assert.equal((markup.match(/<i(?: | >|>)/g)||[]).length,5);
  assert.equal((markup.match(/class="filled"/g)||[]).length,d.rating);
  assert.ok(markup.includes('Estimated difficulty: '+d.label+' ('+d.rating+'/5)'));
  assert.ok(markup.includes('data-difficulty="'+d.rating+'"'));
  assert.ok(markup.includes(d.rating+'/5'));
 }
}
for(const l of [...LEVEL_DEFS,...PARK_COLLECTION.map(x=>x.level)]){
 const d=parkComplexity(l);assert.equal(d.rating,Math.max(...d.orders.map(o=>o.rating)));
}
assert.ok(bonus[1].reasons.includes('Existing scoops must change'));
assert.ok(bonus.every(d=>d.reasons.includes('Mixed entry beats')));
assert.equal(difficultyMarkup({rating:6}),'');
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
for(const page of ['index.html','creative.html'])assert.match(read(page),/href="\.\/difficulty\.css\?v=/);
assert.match(read('main.mjs'),/difficultyMarkup\(campaignDifficulty\(i\),\{compact:true\}\)/);
assert.match(read('main.mjs'),/game.customLevel\?orderComplexity\(game.customLevel,game.wave\):campaignDifficulty/);
assert.match(read('creative.mjs'),/difficultyBadge\(orderComplexity\(p,i\)\)/);
assert.match(read('creative.mjs'),/difficultyBadge\(d.difficulty\)/);
console.log('80 built-in ratings, shared community/creator scale, multi-tier bonus calibration, accessible markup and per-order displays passed.');
