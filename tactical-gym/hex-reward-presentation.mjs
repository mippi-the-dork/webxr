// Pure reward presentation. All outcomes and eligibility come from the expedition rules.
import {MODIFIERS} from './hex-combat.mjs';
import {rewardOptions,rewardPreview} from './hex-expedition.mjs';
import {buildDelta,setProgress} from './hex-progression.mjs';
const HERO={v:'Vanguard',r:'Ranger',g:'Geomancer'};
export function rewardCardData(run,id){
 if(!rewardOptions(run).includes(id))return null;
 const hp=rewardPreview(run,id);
 if(id==='recover'||id==='skip')return {id,name:id==='recover'?'Recover health':'Skip reward',description:id==='recover'?'Choose additional recovery instead of a stone.':'Continue without acquiring a stone.',hp};
 const m=MODIFIERS[id],after=[...run.modifiers,id],changes=buildDelta(run.node,run.hp,run.modifiers,after);
 const type=m.rarity==='god'?'God Stone':m.curse?'Cursed stone':m.job?'Job Stone':m.ability||changes.some(x=>x.before==='Locked'&&x.after==='Available')?'Ability stone':'Upgrade stone';
 return {id,name:m.name,hero:HERO[m.unit],rarity:m.rarity??'common',type,description:m.description,requires:MODIFIERS[m.requires]?.name??null,hp,changes,sets:setProgress(run.modifiers,after)};
}
