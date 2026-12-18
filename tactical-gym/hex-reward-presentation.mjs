// Pure reward presentation. All outcomes and eligibility come from the expedition rules.
import {MODIFIERS} from './hex-combat.mjs';
import {rewardOptions,rewardPreview} from './hex-expedition.mjs';
import {buildDelta,setProgress,actionUnlocks} from './hex-progression.mjs';
const HERO={v:'Vanguard',r:'Ranger',g:'Geomancer'};
export function rewardCardData(run,id){
 if(!rewardOptions(run).includes(id))return null;
 const hp=rewardPreview(run,id);
 if(id==='recover'||id==='skip')return {id,name:id==='recover'?'Recover health':'Skip reward',description:id==='recover'?'Choose additional recovery instead of a stone.':'Continue without acquiring a stone.',hp};
 const m=MODIFIERS[id],after=[...run.modifiers,id],changes=buildDelta(run.node,run.hp,run.modifiers,after,run.layoutVersion??1);
 const type=m.rarity==='god'?'God Stone':m.curse?'Cursed stone':m.job?'Job Stone':m.ability||changes.some(x=>x.before==='Locked'&&x.after==='Available')?'Ability stone':'Upgrade stone';
 return {id,name:m.name,hero:HERO[m.unit],rarity:m.rarity??'common',type,description:m.description,requires:MODIFIERS[m.requires]?.name??null,hp,changes,unlocks:actionUnlocks(run.node,run.hp,run.modifiers,after,run.layoutVersion??1),sets:setProgress(run.modifiers,after)};
}

// Hide only a presentation alternative whose actual health outcome equals Skip.
// Mechanical reward eligibility and seeded offers remain unchanged.
export function visibleRewardOptions(run){
 const offers=rewardOptions(run);
 if(!offers.includes('recover')||!offers.includes('skip'))return offers;
 const recovery=rewardPreview(run,'recover'),baseline=rewardPreview(run,'skip');
 if(!recovery||!baseline)return offers;
 return Object.keys(baseline).some(id=>recovery[id]!==baseline[id])?offers:offers.filter(id=>id!=='recover');
}
