import {sound} from './audio-events.mjs';
import {dropXP} from './xp.mjs';
import {eligibleRecipes,evolve,recipeName,recipeDescription,syncCrateEligibility} from './recipes.mjs';
import {availableUpgrades,applyUpgrade,checkLevel} from './upgrades.mjs';
import {rand} from './director.mjs';
export const EVOLUTION_CRATE_TIME=300;
export function dropReward(s,e){
 if(e.crate){const roll=rand(s)*Math.max(1,s.stats.luck),evolutionAllowed=s.time>=EVOLUTION_CRATE_TIME;s.crates.push({x:e.x,z:e.z,count:roll>.97?5:roll>.8?3:1,evolutionAllowed,advanced:evolutionAllowed&&eligibleRecipes(s).length>0})}
 dropXP(s,e.x,e.z,e.xp||1)
}
export const CRATE_COLLECTION_RADIUS=3;
// Resolve the entire crate in one transaction. Each slot is exactly one grant;
// eligibility is recomputed after consuming ingredients or awarding ranks.
export function collectCrates(s){
 if(s.reward||s.pending.length||s.p.hp<=0)return;
 const i=s.crates.findIndex(c=>Math.hypot(c.x-s.p.x,c.z-s.p.z)<CRATE_COLLECTION_RADIUS);if(i<0)return;
 syncCrateEligibility(s);
 const c=s.crates.splice(i,1)[0],items=[],grants=[];
 sound(s,'crate',s.p.x,s.p.z,{count:c.count});
 for(let j=0;j<c.count;j++){
  const options=c.advanced?eligibleRecipes(s):[];
  if(options.length){const r=options[Math.floor(rand(s)*options.length)];if(evolve(s,r.result)){items.push(recipeDescription(r)+' · Rank 1');grants.push({kind:'evolution',id:r.result,rank:1});continue}}
  const pool=availableUpgrades(s).filter(u=>s.ranks[u.id]>0&&u.id!=='repair');
  if(pool.length){const u=pool[Math.floor(rand(s)*pool.length)];if(applyUpgrade(s,u.id)){items.push(u.name+' · Rank '+s.ranks[u.id]);grants.push({kind:'upgrade',id:u.id,rank:s.ranks[u.id]});continue}}
  const cash=Math.round(25*s.stats.greed);s.scrap+=cash;items.push('+'+cash+' Scrap');grants.push({kind:'scrap',amount:cash});
 }
 s.reward={items,grants,advanced:grants.some(g=>g.kind==='evolution'),crateCount:c.count};
 syncCrateEligibility(s);
}
export function dismissReward(s){if(!s.reward)return false;s.reward=null;checkLevel(s);return true}
