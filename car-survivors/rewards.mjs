import {sound} from './audio-events.mjs';
import {dropXP} from './xp.mjs';
import {eligibleRecipes,evolve,recipeName,recipeDescription,recipeOptions} from './recipes.mjs';
import {availableUpgrades,applyUpgrade,checkLevel} from './upgrades.mjs';
import {rand} from './director.mjs';
export function dropReward(s,e){if(e.crate){const roll=rand(s)*Math.max(1,s.stats.luck);s.crates.push({x:e.x,z:e.z,count:roll>.97?5:roll>.8?3:1,advanced:s.time>=300})}const value=e.xp||1;dropXP(s,e.x,e.z,value)}
export const CRATE_COLLECTION_RADIUS=3;
export function collectCrates(s){if(s.reward||s.pending.length||s.p.hp<=0)return;const i=s.crates.findIndex(c=>Math.hypot(c.x-s.p.x,c.z-s.p.z)<CRATE_COLLECTION_RADIUS);if(i<0)return;const c=s.crates.splice(i,1)[0],items=[];sound(s,'crate',s.p.x,s.p.z,{count:c.count});const options=c.advanced?recipeOptions(s):[];if(options.length>1){s.reward={items:[],advanced:true,options,crateCount:c.count};return}for(let j=0;j<c.count;j++){const recipe=j===0&&c.advanced?eligibleRecipes(s)[0]:null;if(recipe&&evolve(s,recipe.result)){items.push(recipeDescription(recipe));items.push(recipeName(recipe.result)+' · Rank 1');s.reward={items,advanced:true};return}const pool=availableUpgrades(s).filter(u=>s.ranks[u.id]>0&&u.id!=='repair');if(pool.length){const u=pool[Math.floor(rand(s)*pool.length)];applyUpgrade(s,u.id);items.push(u.name+' · Rank '+s.ranks[u.id])}else{const cash=Math.round(25*s.stats.greed);s.scrap+=cash;items.push('+'+cash+' Scrap')}}s.reward={items}}
export function selectEvolution(s,id){if(!s.reward?.options?.some(o=>o.id===id))return false;const recipe=eligibleRecipes(s).find(r=>r.result===id);if(!recipe||!evolve(s,id))return false;s.reward={advanced:true,items:[recipeDescription(recipe),recipeName(id)+' · Rank 1']};return true}
export function dismissReward(s){if(!s.reward||s.reward.options?.length)return false;s.reward=null;checkLevel(s);return true}
