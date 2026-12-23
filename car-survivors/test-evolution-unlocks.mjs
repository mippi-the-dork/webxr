import assert from 'node:assert/strict';
import {createCampaignFixture} from './test-campaign-fixture.mjs';
import {recipes,evolutionIds,unlockedRecipes,qualifyingEvolutions,eligibleRecipes,recipeOptions,recipeAffinity,syncCrateEligibility,evolve} from './recipes.mjs';
import {freshProfile,sanitize,settle,saveProfile,loadProfile} from './profile.mjs';
import {evolutionPreview,itemContext} from './item-help.mjs';
import {applyUpgrade} from './upgrades.mjs';
import {refresh} from './stats.mjs';
import {unlockRows} from './unlock-board.mjs';
import {completeProfile} from './qa-state.mjs';

// Fresh profiles start with every evolution locked.
{
 const p=freshProfile();
 assert.deepEqual(p.advanced,[]);
 assert.deepEqual(unlockedRecipes(p),[]);
 assert.equal(unlockRows(p).filter(r=>r.category==='evolution').every(r=>r.state==='locked'),true);
}
// Every recipe unlocks when any one ingredient reaches its max base rank; one rank below does not.
for(const r of recipes){
 for(const i of r.ingredients){
  const full=createCampaignFixture();
  if(i.type==='weapon'){full.weapons=[{id:i.id,rank:i.rank,cooldown:0}];full.ranks={[i.id]:i.rank}}
  else full.ranks={[i.id]:i.rank};
  refresh(full);
  assert.ok(qualifyingEvolutions(full).includes(r.result),r.result+' qualifies from '+i.id);
  const p=freshProfile();
  settle(p,full);
  assert.ok(p.advanced.includes(r.result),r.result+' unlocked by '+i.id);
  assert.ok(full.settlement.evolutions.includes(r.result));

  const short=createCampaignFixture();
  if(i.type==='weapon'){short.weapons=[{id:i.id,rank:i.rank-1,cooldown:0}];short.ranks={[i.id]:i.rank-1}}
  else if(i.rank>1)short.ranks={[i.id]:i.rank-1};
  refresh(short);
  assert.equal(qualifyingEvolutions(short).includes(r.result),false,r.result+' requires max base rank for '+i.id);
  const locked=freshProfile();
  settle(locked,short);
  assert.equal(locked.advanced.includes(r.result),false);
 }
}
// Max base rank, not overclock max, is the threshold.
{
 const s=createCampaignFixture();s.ranks['weapon-machine-gun']=8;s.weapons[0].rank=8;refresh(s);
 assert.ok(qualifyingEvolutions(s).includes('bulletstorm'));
 const p=freshProfile();settle(p,s);
 assert.ok(p.advanced.includes('bulletstorm'));
 assert.equal(eligibleRecipes({...createCampaignFixture(),evolutionUnlocks:[...p.advanced],ranks:{'weapon-machine-gun':8,'equipment-velocity-kit':5},weapons:[{id:'weapon-machine-gun',rank:9}]}).some(r=>r.result==='bulletstorm'),true,'overclock rank still counts as having reached base max');
}
// Peak ranks reached before an ingredient is consumed still unlock at settlement.
{
 const s=createCampaignFixture();s.weapons=[{id:'weapon-rocket',rank:8,cooldown:0}];s.ranks={'weapon-rocket-pod':8,'equipment-high-caliber-rounds':4};refresh(s);
 assert.ok(applyUpgrade(s,'equipment-high-caliber-rounds'));
 assert.ok(evolve(s,'inferno'));
 assert.equal(s.ranks['equipment-high-caliber-rounds'],undefined);
 const p=freshProfile();settle(p,s);
 assert.ok(p.advanced.includes('inferno'));
}
// Unlock only happens at settlement and cannot be used in the same run.
{
 const p=freshProfile();
 const run=createCampaignFixture();
 run.evolutionUnlocks=[...p.advanced];
 run.weapons=[{id:'weapon-machine-gun',rank:8,cooldown:0}];run.ranks={'weapon-machine-gun':8,'equipment-velocity-kit':5};refresh(run);
 assert.equal(eligibleRecipes(run).some(r=>r.result==='bulletstorm'),false);
 assert.equal(recipeAffinity(run,'equipment-velocity-kit'),0);
 assert.equal(evolutionPreview('equipment-velocity-kit',run,{all:true}).some(r=>r.id==='bulletstorm'),false);
 assert.equal(itemContext('equipment-velocity-kit',run).includes('Bulletstorm'),false);
 assert.equal(evolve(run,'bulletstorm'),false);
 run.crates.push({...run.p,count:1,evolutionAllowed:true,advanced:true});syncCrateEligibility(run);
 assert.equal(run.crates[0].advanced,false);
 assert.equal(p.advanced.includes('bulletstorm'),false);
 settle(p,run);
 assert.ok(p.advanced.includes('bulletstorm'));
 assert.equal(run.evolutionUnlocks.includes('bulletstorm'),false,'settlement does not mutate the run snapshot');
 assert.equal(eligibleRecipes(run).some(r=>r.result==='bulletstorm'),false,'newly unlocked evolution stays unavailable in the settled run');
 const next=createCampaignFixture();
 next.evolutionUnlocks=[...p.advanced];
 next.weapons=[{id:'weapon-machine-gun',rank:8,cooldown:0}];next.ranks={'weapon-machine-gun':8};refresh(next);
 assert.ok(recipeAffinity(next,'equipment-velocity-kit')>1);
 assert.ok(evolutionPreview('equipment-velocity-kit',next,{all:true}).some(r=>r.id==='bulletstorm'));
 assert.ok(itemContext('equipment-velocity-kit',next).includes('Bulletstorm'));
 next.ranks['equipment-velocity-kit']=5;refresh(next);
 assert.ok(eligibleRecipes(next).some(r=>r.result==='bulletstorm'));
 assert.ok(recipeOptions(next).some(r=>r.id==='bulletstorm'));
 next.crates.push({...next.p,count:1,evolutionAllowed:true,advanced:true});syncCrateEligibility(next);
 assert.equal(next.crates[0].advanced,true);
 assert.ok(evolve(next,'bulletstorm'));
}
// Journal recipes appear only after unlock; profile persistence preserves unlocks and filters invalid ids.
{
 const p=freshProfile();
 assert.deepEqual(unlockedRecipes(p),[]);
 const s=createCampaignFixture();s.evolutionUnlocks=[];s.ranks['weapon-machine-gun']=8,s.weapons[0].rank=8;refresh(s);settle(p,s);
 assert.deepEqual(unlockedRecipes(p).map(r=>r.result),['bulletstorm']);
 const data=new Map(),storage={setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k)??null};
 assert.ok(saveProfile(storage,p));
 const loaded=loadProfile(storage);assert.deepEqual(loaded.advanced,['bulletstorm']);
 const migrated=sanitize({version:1,weaponEconomy:1,scrap:77,ranks:{weaponSlots:2,equipmentSlots:1},owned:[],unlocked:[],discovered:['gun'],advanced:['bulletstorm','not-a-recipe','bulletstorm'],achievements:{}});
 assert.deepEqual(migrated.advanced,['bulletstorm']);
 assert.equal(migrated.scrap,77);assert.equal(migrated.ranks.weaponSlots1,1);assert.equal(migrated.ranks.weaponSlots2,1);assert.equal(migrated.ranks.weaponSlots3,undefined);assert.equal(migrated.ranks.equipmentSlots1,1);assert.equal(migrated.ranks.equipmentSlots2,undefined);
 assert.deepEqual([...evolutionIds].sort(),recipes.map(r=>r.result).sort());
}
// QA complete profile unlocks every evolution recipe and unlock-board completion reflects it.
{
 const p=completeProfile(freshProfile());
 assert.equal(unlockedRecipes(p).length,recipes.length);
 assert.equal(unlockRows(p).filter(r=>r.category==='evolution').every(r=>r.state==='complete'),true);
 const board=unlockRows(freshProfile()).filter(r=>r.category==='evolution');
 assert.equal(board.every(r=>r.status==='Locked'&&r.progress.includes('Max out any one ingredient')),true);
}
console.log('Evolution unlocks: fresh locks, any-ingredient max-base condition for all 39 recipes, overclock threshold, consumed-peak tracking, settlement-only timing, same-run gating, Journal visibility, persistence and unlock board passed');








