// One seeded build-aware replacement; preserve the number of offers and all eligibility gates.
import {MODIFIERS,STONE_SETS,AP_STONES} from './hex-combat.mjs';
export function setAffinity(id,owned){if(owned.includes(id)||!MODIFIERS[id])return 0;let score=0;for(const set of Object.values(STONE_SETS)){if(!set.requires.includes(id))continue;const count=set.requires.filter(m=>owned.includes(m)).length;if(count)score=Math.max(score,count===set.requires.length-1?100:20*count);}return score;}
export function eligibleBuildReward(r,id){const m=MODIFIERS[id],boss=r.stage%4===3,elite=r.battle?.condition==='elite',act=Math.floor(r.stage/4);return !!m&&m.rarity!=='god'&&r.hp[m.unit]>0&&!r.modifiers.includes(id)&&!m.curse&&!AP_STONES[id]&&(!m.requires||r.modifiers.includes(m.requires))&&(!m.job||boss&&!r.modifiers.some(k=>MODIFIERS[k]?.job&&MODIFIERS[k].unit===m.unit))&&((m.rarity??'common')!=='legendary'||(boss||elite)&&act>=1)&&((m.rarity??'common')!=='epic'||act>=1);}
export function buildAwareOffers(r,offers){if(r.buildRewards!==1||r.status!=='reward')return offers;const owned=r.modifiers,candidates=Object.keys(MODIFIERS).filter(id=>eligibleBuildReward(r,id)&&setAffinity(id,owned)>0&&!offers.includes(id));const replaceable=id=>offers.some(slot=>MODIFIERS[slot]?.unit===MODIFIERS[id].unit&&!MODIFIERS[slot].job&&!AP_STONES[slot]&&setAffinity(slot,owned)<setAffinity(id,owned));const feasible=candidates.filter(replaceable);const best=Math.max(0,...feasible.map(id=>setAffinity(id,owned)));if(!best||offers.some(id=>setAffinity(id,owned)>=best))return offers;const pool=feasible.filter(id=>setAffinity(id,owned)===best);const seed=(Math.imul((r.seed+r.stage*104729+0x5917)>>>0,1664525)+1013904223)>>>0;const candidate=pool[seed%pool.length],hero=MODIFIERS[candidate].unit;const slots=offers.map((id,i)=>({id,i})).filter(({id})=>MODIFIERS[id]?.unit===hero&&!MODIFIERS[id].job&&!AP_STONES[id]&&setAffinity(id,owned)<best);if(!slots.length)return offers;slots.sort((a,b)=>setAffinity(a.id,owned)-setAffinity(b.id,owned)||b.i-a.i);const result=[...offers];result[slots[0].i]=candidate;return result;}

// Experimental first-boss reservation. Do not activate by default until matched
// progression results justify the opportunity cost of replacing an existing offer.
export function firstBossJobOffers(r,offers){
 if(r.firstBossJob!==1||r.status!=='reward'||r.stage!==3||r.modifiers.some(id=>MODIFIERS[id]?.job)||offers.some(id=>MODIFIERS[id]?.job))return offers;
 const candidates=Object.keys(MODIFIERS).filter(id=>MODIFIERS[id].job&&eligibleBuildReward(r,id)&&!offers.includes(id));
 const slots=offers.map((id,i)=>({id,i})).filter(({id})=>MODIFIERS[id]&&!MODIFIERS[id].job&&!AP_STONES[id]&&MODIFIERS[id].rarity!=='god'&&candidates.some(job=>MODIFIERS[job].unit===MODIFIERS[id].unit));
 if(!slots.length)return offers;
 const min=Math.min(...slots.map(s=>setAffinity(s.id,r.modifiers))),pool=slots.filter(s=>setAffinity(s.id,r.modifiers)===min);
 const seed=(Math.imul((r.seed+0x793b)>>>0,1664525)+1013904223)>>>0;
 const slot=pool[seed%pool.length],jobs=candidates.filter(id=>MODIFIERS[id].unit===MODIFIERS[slot.id].unit);
 const job=jobs[((seed>>>8)>>>0)%jobs.length],result=[...offers];result[slot.i]=job;return result;
}
