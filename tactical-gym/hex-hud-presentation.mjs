// HUD presentation only: legal targets and AP costs come from the action engine.
import {unit,unitActions,actionSpec,targets,baseAP,reserveCapacity,routes} from './hex-combat.mjs?v=hex-134';
export const ACTION_GROUPS=[['movement','Move'],['rotate','Rotate'],['attack','Attack'],['terrain','Terrain'],['support','Support']];
export function abilityGroup(spec){return spec.target==='tile'?'movement':spec.target==='terrain'?'terrain':['ally','self'].includes(spec.target)?'support':'attack';}
export function abilityHUD(state,id,locked=false,consolidateMovement=false){
 const hero=unit(state,id);if(!hero?.hp)return [];
 let actions=unitActions(state,id);
 // Only consolidate in presentation. Preserve action IDs for tutorials,
 // saved games, AI and any build where Move offers a different route.
 if(consolidateMovement&&!locked&&hero.team==='player'&&hero.kind==='ranger'&&actions.includes('move')&&actions.includes('reposition')&&state.phase==='player'&&!state.outcome){
  const move=actionSpec(state,id,'move'),reposition=actionSpec(state,id,'reposition');
  if(reposition.cost<=move.cost&&hero.ap>=reposition.cost){
   const basic=routes(state,hero,'move'),advanced=routes(state,hero,'reposition');
   // Preserve different paths, final facing and fall outcomes. Route movement
   // budget is not AP: mud discounts need not prevent consolidation.
   if(basic.size&&[...basic].every(([p,route])=>{const other=advanced.get(p);return other&&other.damage===route.damage&&other.terminal===route.terminal&&route.path.length===other.path.length&&route.path.every((v,i)=>v===other.path[i]);}))actions=actions.filter(a=>a!=='move');
  }
 }
 return actions.map(action=>{
  const spec=actionSpec(state,id,action),legal=hero.team==='player'?targets(state,id,action):[];
  const unavailable=hero.team==='enemy'?'Inspection only':locked?'Wait for your turn':hero.ap<spec.cost?'Not enough AP':!legal.length?'No valid targets':'';
  return {action,spec,group:abilityGroup(spec),legalCount:legal.length,unavailable};
 });
}
export function actionEconomy(hero){const base=baseAP(hero),reserve=reserveCapacity(hero);return {base,reserve,available:hero.ap,banked:hero.reserve??0,pips:Array.from({length:base+reserve},(_,i)=>({reserve:i>=base,filled:i<hero.ap}))};}

export function rotationHUD(state,id,locked=false){const hero=unit(state,id);if(!hero?.hp||hero.team!=='player')return [];return [-1,1].map(direction=>({action:direction<0?'rotate-left':'rotate-right',direction,group:'rotate',spec:{name:direction<0?'Rotate Left':'Rotate Right',cost:0,target:'facing',description:direction<0?'Rotate counterclockwise 60 degrees.':'Rotate clockwise 60 degrees.'},legalCount:1,unavailable:locked||state.phase!=='player'||state.outcome?'Wait for your turn':''}));}

// Readiness is independent of selection; zero AP is not a defeated unit.
export function rosterReadiness(u){return u.hp<=0?'fallen':u.ap<=0?'spent':'ready';}
export function abilityAvailability(data){return data.unavailable?'unavailable':data.spec.cost===0?'free':'ready';}
