import {recipeName} from './recipes.mjs';
import {allWeapons} from './weapon-data.mjs';
import {weaponAvailable} from './weapon-unlocks.mjs';
import {equipment} from './stats.mjs';
import {itemDescription} from './item-help.mjs';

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
 return {id:w.id,unlocked,name:unlocked?w.name:'???',icon:unlocked?w.id:'lock',desc:w.desc||''};
}

export function journalEquipmentView(e){
 return {id:e.id,name:e.name,icon:e.id,desc:itemDescription(e.id),maxRank:e.max};
}
