import {recipeName} from './recipes.mjs';
import {allWeapons} from './weapon-data.mjs';
import {weaponAvailable} from './weapon-unlocks.mjs';
import {equipment} from './stats.mjs';
import {itemDescription,equipmentWeaponRequirements,weaponSupportsEquipment} from './item-help.mjs';
import {UPGRADE_TUNING} from './tuning.mjs';

// Journal knowledge views: locked entries mask names and art while retaining
// descriptions and already-available ingredient icons.
export function journalWeaponUnlocked(p,w){return w.advanced?!!p?.advanced?.includes(w.id):weaponAvailable(p,w.id)}

export function journalRecipeView(p,r){
 const unlocked=!!p?.advanced?.includes(r.result);
 const resultDef=allWeapons.find(w=>w.id===r.result);
 return {
  id:r.result,
  unlocked,
  result:{name:unlocked?recipeName(r.result):'???',icon:unlocked?r.result:'lock',desc:resultDef?.desc||''},
  ingredients:r.ingredients.map(i=>{
   const def=i.type==='weapon'?allWeapons.find(w=>w.id===i.id):null;
   const available=unlocked||!def||journalWeaponUnlocked(p,def);
   return {id:i.id,type:i.type,rank:i.rank,available,name:available?recipeName(i.id):'???',icon:available?i.id:'lock'};
  })
 };
}

export function journalWeaponView(p,w){
 const unlocked=journalWeaponUnlocked(p,w);
 // For each equipment, check if it modifies this weapon by checking if weapon flags include equipment stat
 const modifyingEquipment=equipment.filter(e=>{
   // Equipment modifies a weapon if the weapon's flags include the equipment's stat
   return w.flags&&w.flags.includes(e.stat)
 });
 const uniqueMods=modifyingEquipment.filter((e,i,a)=>a.indexOf(e.id)===i);
 return {
  id:w.id,
  unlocked,
  name:unlocked?w.name:'???',
  icon:unlocked?w.id:'lock',
  desc:w.desc||'',
  maxRank:w.max,
  overclockRanks:UPGRADE_TUNING.overclockExtraRanks,
  overclockLevel:UPGRADE_TUNING.overclockLevel,
  modifiers:uniqueMods.map(e=>({id:e.id,icon:e.id,name:e.name}))
 };
}

export function journalEquipmentView(p,e){
 const prerequisites=equipmentWeaponRequirements(e.id).map(id=>{
  const w=allWeapons.find(w=>w.id===id);
  const unlocked=!!w&&journalWeaponUnlocked(p,w);
  return {id,name:unlocked?w.name:'???',icon:unlocked?w.id:'lock',unlocked};
 });
 const unlocked=!prerequisites.length||prerequisites.some(i=>i.unlocked);
 const known=prerequisites.filter(i=>i.unlocked);
 let requirement='';
 if(prerequisites.length)requirement=known.length?'Requirements: '+known.slice(0,3).map(i=>i.name).join(', ')+(known.length>3?' +'+(known.length-3)+' more':''):'Requirements: an unlocked compatible weapon';
 return {id:e.id,unlocked,name:unlocked?e.name:'???',icon:unlocked?e.id:'lock',desc:itemDescription(e.id),maxRank:e.max,prerequisites,requirement};
}
