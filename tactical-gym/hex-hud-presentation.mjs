// HUD presentation only: legal targets and AP costs come from the action engine.
import {unit,unitActions,actionSpec,targets,baseAP,reserveCapacity} from './hex-combat.mjs';
export const ACTION_GROUPS=[['movement','Movement'],['attack','Attack'],['terrain','Terrain'],['support','Support'],['rotate','Rotate']];
export function abilityGroup(spec){return spec.target==='tile'?'movement':spec.target==='terrain'?'terrain':['ally','self'].includes(spec.target)?'support':'attack';}
export function abilityHUD(state,id,locked=false){
 const hero=unit(state,id);if(!hero?.hp)return [];
 return unitActions(state,id).map(action=>{
  const spec=actionSpec(state,id,action),legal=hero.team==='player'?targets(state,id,action):[];
  const unavailable=hero.team==='enemy'?'Inspection only':locked?'Wait for your turn':hero.ap<spec.cost?'Not enough AP':!legal.length?'No valid targets':'';
  return {action,spec,group:abilityGroup(spec),legalCount:legal.length,unavailable};
 });
}
export function actionEconomy(hero){const base=baseAP(hero),reserve=reserveCapacity(hero);return {base,reserve,available:hero.ap,banked:hero.reserve??0,pips:Array.from({length:base+reserve},(_,i)=>({reserve:i>=base,filled:i<hero.ap}))};}

export function rotationHUD(state,id,locked=false){const hero=unit(state,id);if(!hero?.hp||hero.team!=='player')return [];return [-1,1].map(direction=>({action:direction<0?'rotate-left':'rotate-right',direction,group:'rotate',spec:{name:direction<0?'Rotate Left':'Rotate Right',cost:0,target:'facing',description:direction<0?'Rotate counterclockwise 60 degrees.':'Rotate clockwise 60 degrees.'},legalCount:1,unavailable:locked||state.phase!=='player'||state.outcome?'Wait for your turn':''}));}
