// Field camp presentation uses the actual transaction preview, never duplicates its rules.
import {campOptions,campPreview,chooseCamp} from './hex-expedition.mjs';
import {MODIFIERS,CLASSES} from './hex-combat.mjs';
import {setProgress,buildDelta,actionChanges} from './hex-progression.mjs?v=hex-161';
export const CAMP_LOCATIONS={
 hearth:{name:'Campfire',subtitle:'Rest and recover',art:'hearth'},
 archive:{name:'Wayside archive',subtitle:'Study ancient stones',art:'archive'},
 training:{name:'Training ground',subtitle:'Hone your specialization',art:'training'},
 shrine:{name:'Cursed shrine',subtitle:'Power at a price',art:'shrine'},
 spring:{name:'Purifying spring',subtitle:'Lift a curse',art:'spring'},
 merchant:{name:'Traveling merchant',subtitle:'Spend Salvage on Stones or medical supplies',art:'merchant'},
 exchange:{name:'Trading post',subtitle:'Exchange an equipped stone',art:'exchange'},
 forge:{name:'Stone forge',subtitle:'Combine stones into an upgrade',art:'forge'},
 vault:{name:'Treasure vault',subtitle:'Choose a cache',art:'vault'},
 departure:{name:'Depart camp',subtitle:'Continue without an activity',art:'departure'}
};
const LOCATION={rest:'hearth',rescue:'hearth',study:'archive',train:'training',shrine:'shrine',purify:'spring',buy:'merchant',medic:'merchant',swap:'exchange',forge:'forge',vault:'vault',leave:'departure'};
const HERO={v:'vanguard',r:'ranger',g:'geomancer'};
export function campCardData(run,id){
 const option=campOptions(run).find(x=>x.id===id);if(!option)return null;
 const next=campPreview(run,id);if(!next)return null;
 const kind=id.split('-')[0],location=LOCATION[kind],lost=run.modifiers.filter(m=>!next.modifiers.includes(m)),gained=next.modifiers.filter(m=>!run.modifiers.includes(m));
 const actions=lost.length||gained.length?actionChanges(run.node,run.hp,run.modifiers,next.modifiers,run.layoutVersion??1):{gained:[],lost:[]};
 const health=Object.keys(HERO).filter(k=>run.hp[k]!==next.hp[k]).map(k=>({id:k,name:CLASSES[HERO[k]].name,max:CLASSES[HERO[k]].hp,before:run.hp[k],after:next.hp[k]}));
 return {...option,kind,location,lost,gained,actions,health,salvage:{before:run.salvage??0,after:next.salvage},sets:setProgress(run.modifiers,next.modifiers),changes:lost.length||gained.length?buildDelta(run.node,run.hp,run.modifiers,next.modifiers,run.layoutVersion??1):[],hero:health[0]?.id??MODIFIERS[gained[0]??lost[0]]?.unit??null};
}
export function campGroups(run){
 const groups=new Map();for(const option of campOptions(run)){const data=campCardData(run,option.id);if(!data)continue;if(!groups.has(data.location))groups.set(data.location,[]);groups.get(data.location).push(data);}
 return Object.keys(CAMP_LOCATIONS).filter(id=>groups.has(id)).map(id=>({id,...CAMP_LOCATIONS[id],options:groups.get(id)}));
}

// Record the same departure as a manual Leave only if there is no other option.
export function departEmptyCamp(run){
 const offers=campOptions(run);
 return offers.length===1&&offers[0].id==='leave'&&chooseCamp(run,'leave');
}

// Authored Stone effects are rendered in the gain/loss rows. Remove only an
// exact repeated effect from the general activity copy, retaining all costs.
export function campActivityCopy(data){
 let copy=data.description;
 for(const id of data.gained){
  const effect=MODIFIERS[id]?.description;
  if(effect&&copy.includes(effect))copy=copy.replace(effect,'').trim();
 }
 return copy;
}
