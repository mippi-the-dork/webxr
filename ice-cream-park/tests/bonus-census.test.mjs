import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {BONUS_COUNTS} from '../bonus-census-data.mjs';
import {bonusSolutionCounts,bonusCountLabel} from '../bonus-census.mjs';
import {freshBonus,testGame,orderFor} from '../sim.mjs';
import {bonusModel,evaluateModel} from './census-model.mjs';
import {countStaticLayoutsLocal} from '../creator-census.mjs';
import {campaignTemplate} from '../creator-templates.mjs';
import {PASS_CAP,MASTERY_CAP} from '../shared-analysis.mjs';
const file=name=>JSON.parse(readFileSync(new URL('./'+name,import.meta.url)));
const source=file('bonus-solution-census.json'),plans=file('bonus-solutions.json');
assert.equal(BONUS_COUNTS.length,30);
for(let i=0;i<30;i++){
 const game=freshBonus(Math.floor(i/3),i%3),r=source.orders[i],counts=bonusSolutionCounts(game);
 assert.ok(r);
 assert.deepEqual(counts,r);
 assert.deepEqual(BONUS_COUNTS[i],[r.passing,r.mastery,Number(r.passingDone),Number(r.masteryDone)]);
 assert.ok(r.passing>=r.mastery&&r.mastery>=1&&r.passing<=PASS_CAP+1&&r.mastery<=MASTERY_CAP+1);
 assert.equal(bonusCountLabel(counts,'passing'),r.passing>PASS_CAP?'100,000+':(r.passingDone?'':'≥')+r.passing.toLocaleString('en-US'));
 assert.equal(bonusCountLabel(counts,'mastery'),r.mastery>MASTERY_CAP?'1,000+':(r.masteryDone?'':'≥')+r.mastery.toLocaleString('en-US'));
 assert.equal(bonusSolutionCounts(testGame(game)),null);
 const m=bonusModel(i);assert.equal(evaluateModel(m,plans[i]).correct,orderFor(game).count);assert.equal(m.budget,game.credits);
}
assert.equal(bonusSolutionCounts({wave:49}),null);
assert.equal(bonusSolutionCounts({wave:80}),null);
assert.equal(bonusSolutionCounts({wave:51,customLevel:{}}),null);
assert.deepEqual(bonusSolutionCounts({wave:51}),{passing:8,mastery:8,passingDone:true,masteryDone:true});
// Independent production JS frontier cross-check of the first two native counts.
for(const i of [0,1]){
 const r=await countStaticLayoutsLocal(campaignTemplate(0,i),0,{countCap:PASS_CAP,masteryCap:MASTERY_CAP,includeExamples:true});
 assert.ok(r.exact);assert.deepEqual([r.passing,r.mastery],BONUS_COUNTS[i].slice(0,2));
}
console.log('All 30 bonus counts, cap/lower-bound labels, actual bonus rule models and independent JS cross-check passed.');
