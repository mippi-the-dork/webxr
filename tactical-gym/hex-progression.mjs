// Pure progression comparisons, shared by UI and tests.
import {STONE_SETS,MODIFIERS,CLASSES,unit,unitActions,actionSpec,baseAP,reserveCapacity} from './hex-combat.mjs';
import {encounterState} from './hex-encounters.mjs';
export function setProgress(before,after){return Object.entries(STONE_SETS).flatMap(([id,s])=>{const a=s.requires.filter(m=>before.includes(m)).length,b=s.requires.filter(m=>after.includes(m)).length;return a===b?[]:[{id,name:s.name,before:a,after:b,total:s.requires.length,description:s.description}];});}
export function buildDelta(node,hp,before,after,layoutVersion=10){const a=encounterState(node,hp,before,layoutVersion),b=encounterState(node,hp,after,layoutVersion),out=[];for(const id of ['v','r','g']){const x=unit(a,id),y=unit(b,id),name=CLASSES[x.kind].name;const prev=unitActions(a,id),next=unitActions(b,id);for(const [label,f] of [['Base AP',baseAP],['Reserve',reserveCapacity]])if(f(x)!==f(y))out.push({hero:name,label,before:f(x),after:f(y)});for(const skill of new Set([...prev,...next])){const spec=actionSpec(b,id,skill);if(!prev.includes(skill)||!next.includes(skill)){out.push({hero:name,label:spec.name,before:prev.includes(skill)?'Available':'Locked',after:next.includes(skill)?'Available':'Locked'});continue;}const old=actionSpec(a,id,skill);for(const key of ['cost','damage','range'])if(old[key]!==spec[key])out.push({hero:name,label:spec.name+' '+key,before:old[key],after:spec[key]});}}return out;}
export function stoneFilter(id,m,query,rarity,ownedOnly,owned){return (!ownedOnly||owned.includes(id))&&(rarity==='all'||(rarity==='cursed'?m.curse:(m.rarity??'common')===rarity))&&[m.name,m.description,MODIFIERS[m.requires]?.name??''].join(' ').toLowerCase().includes(query.trim().toLowerCase());}

// Compare effective actions, not individual Stone grants: another Stone may retain an action.
export function actionChanges(node,hp,before,after,layoutVersion=10){
 const a=encounterState(node,hp,before,layoutVersion),b=encounterState(node,hp,after,layoutVersion);
 const changes=(from,to)=>['v','r','g'].flatMap(id=>unitActions(to,id).filter(action=>!unitActions(from,id).includes(action)).map(action=>({hero:CLASSES[unit(to,id).kind].name,...actionDetails(to,id,action)})));
 return {gained:changes(a,b),lost:changes(b,a)};
}
export function actionUnlocks(node,hp,before,after,layoutVersion=10){
 return actionChanges(node,hp,before,after,layoutVersion).gained;
}
function actionDetails(battle,id,action){
 const spec=actionSpec(battle,id,action);
 return {id:action,name:spec.name,cost:spec.cost,range:spec.range,damage:spec.damage??null,description:spec.description??spec.name};
}
// Current battle is authoritative while fighting; between battles use the active layout version.
export function loadoutDetails(run,id){
 const battle=run.status==='battle'?run.battle:encounterState(run.node,run.hp,run.modifiers,run.layoutVersion??1);
 const hero=unit(battle,id),base={...battle,modifiers:[]};
 const standard=new Set(unitActions(base,id));
 return {hero,ap:baseAP(hero),reserve:reserveCapacity(hero),actions:unitActions(battle,id).map(action=>({...actionDetails(battle,id,action),acquired:!standard.has(action)}))};
}
