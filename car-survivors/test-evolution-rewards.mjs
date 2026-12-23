import assert from 'node:assert/strict';
import {createCampaignFixture} from './test-campaign-fixture.mjs';
import {recipes,eligibleRecipes,syncCrateEligibility,evolve} from './recipes.mjs';
import {dropReward,collectCrates,dismissReward} from './rewards.mjs';
import {applyUpgrade} from './upgrades.mjs';
import {refresh} from './stats.mjs';
function ready(s,...ids){s.weapons=[];s.ranks={};for(const id of ids){for(const i of recipes.find(r=>r.result===id).ingredients){s.ranks[i.id]=i.rank;if(i.type==='weapon'&&!s.weapons.some(w=>w.id===i.id))s.weapons.push({id:i.id,rank:i.rank,cooldown:0})}}refresh(s)}
function crate(s,count=1,allowed=true){s.crates.push({...s.p,count,evolutionAllowed:allowed,advanced:allowed});syncCrateEligibility(s)}
for(const r of recipes){const s=createCampaignFixture();ready(s,r.result);crate(s);assert.ok(s.crates[0].advanced);collectCrates(s);assert.deepEqual(s.reward.grants,[{kind:'evolution',id:r.result,rank:1}]);assert.ok(s.reward.advanced);assert.equal(s.weapons.length,1);assert.equal(s.weapons[0].id,r.result);assert.ok(dismissReward(s))}
for(const count of [1,3,5]){
 const outcomes=new Set();for(let seed=1;seed<=32;seed++){const s=createCampaignFixture(seed*100000);s.level=25;ready(s,'bulletstorm','inferno');crate(s,count);collectCrates(s);assert.equal(s.reward.grants.length,count);assert.equal(s.reward.items.length,count);assert.equal(s.reward.options,undefined);assert.ok(s.reward.advanced);const evolutions=s.reward.grants.filter(g=>g.kind==='evolution');outcomes.add(evolutions[0].id);assert.equal(evolutions.length,Math.min(2,count));assert.equal(new Set(evolutions.map(g=>g.id)).size,evolutions.length);assert.equal(s.evolutionHistory.length,evolutions.length);assert.ok(dismissReward(s))}
 assert.equal(outcomes.size,2,'seeded random eligible selection');
}
{
 const s=createCampaignFixture();s.time=300;ready(s,'bulletstorm');s.weapons[0].rank=7;s.ranks['weapon-machine-gun']=7;dropReward(s,{...s.p,crate:true});assert.equal(s.crates[0].advanced,false);assert.ok(applyUpgrade(s,'weapon-machine-gun'));assert.equal(s.crates[0].advanced,true);crate(s,3);assert.ok(evolve(s,'bulletstorm'));assert.ok(s.crates.every(c=>!c.advanced));collectCrates(s);assert.equal(s.reward.advanced,false);assert.equal(s.reward.grants.length,s.reward.crateCount);
}
{
 const s=createCampaignFixture();s.time=299;ready(s,'bulletstorm');dropReward(s,{...s.p,crate:true});s.time=600;syncCrateEligibility(s);assert.equal(s.crates[0].advanced,false);collectCrates(s);assert.equal(s.reward.advanced,false);
}
{
 const s=createCampaignFixture();s.weapons=[];s.ranks={};refresh(s);crate(s,5);collectCrates(s);assert.equal(s.scrap,125);assert.equal(s.reward.grants.length,5);assert.ok(s.reward.grants.every(g=>g.kind==='scrap'));assert.equal(s.reward.advanced,false);
}
console.log('All 39 evolution recipes through actual crates; seeded random choice, 1/3/5 grant conservation, stale-purple downgrade, late eligibility and scrap fallback passed');



