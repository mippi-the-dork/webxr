import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ORDER_COUNTS,orderSolutionCounts,formatSolutionCount} from '../order-census.mjs';
import {fresh,WAVES,LEVELS,testGame} from '../sim.mjs';
const census=JSON.parse(readFileSync(new URL('./solution-census.json',import.meta.url)));
assert.equal(ORDER_COUNTS.length,WAVES.length);
for(let i=0;i<WAVES.length;i++){
 const game=fresh(Math.floor(i/5));game.wave=i;
 const r=census.orders[i];assert.equal(r.status,'exact');
 assert.deepEqual(orderSolutionCounts(game),{passing:r.pass,mastery:r.mastery});
 assert.ok(BigInt(r.pass)>=BigInt(r.mastery));
 assert.equal(formatSolutionCount(r.pass),BigInt(r.pass)>1000000n?'1,000,000+':BigInt(r.pass).toLocaleString('en-US'));
 assert.equal(formatSolutionCount(r.mastery),BigInt(r.mastery)>1000000n?'1,000,000+':BigInt(r.mastery).toLocaleString('en-US'));
 assert.equal(orderSolutionCounts(testGame(game)),null);
}
assert.equal(formatSolutionCount('1681142360487082'),'1,000,000+');
assert.deepEqual(orderSolutionCounts({wave:47}),{passing:'109464',mastery:'1'});
assert.deepEqual(orderSolutionCounts({wave:42}),{passing:'236565',mastery:'41'});
assert.deepEqual(orderSolutionCounts({wave:45,routeChoice:1}),orderSolutionCounts({wave:45,routeChoice:0}));
assert.equal(orderSolutionCounts({wave:0,customLevel:LEVELS[0]}),null);
for(const wave of [-1,50,.5,undefined])assert.equal(orderSolutionCounts({wave}),null);
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8'),main=readFileSync(new URL('../main.mjs',import.meta.url),'utf8');
assert.match(html,/class="order-footer"><div id="order-results"[^>]*><\/div><button id="order-info"/);
assert.match(main,/\$\('order-info'\)\.hidden=!!practiceSession\|\|!!testOriginal\|\|\(!game\.customLevel&&!isBonus\(game\)&&!orderSolutionCounts\(game\)\)/);
assert.match(main,/Go for Gold!/);assert.match(main,/Live changes are allowed/);
console.log('All 50 public solution counts, exact number formatting, selectable paths, custom/test isolation and order-panel Gold disclosure validated.');
