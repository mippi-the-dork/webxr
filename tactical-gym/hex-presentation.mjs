import {copy,beginEnemy,enemyAction,unit,alive,unitName,previewAction,reachable} from './hex-combat.mjs';
// Conditional forecast uses the same deterministic enemy phase as committed play.
export function forecast(s){
 if(s.phase!=='player'||s.outcome)return null;
 const next=copy(s);next.events=[];beginEnemy(next);
 const steps=[];let guard=0;
 while(next.phase==='enemy'&&!next.outcome&&guard++<1000){const result=enemyAction(next);if(result)steps.push(result);}
 if(next.phase==='enemy'&&!next.outcome)return null;
 const damage=alive(s).filter(u=>u.team==='player').map(u=>({id:u.id,pos:u.pos,name:unitName(u),amount:u.hp-unit(next,u.id).hp,remaining:unit(next,u.id).hp})).filter(u=>u.amount>0);
 return {damage,steps,outcome:next.outcome};
}
export function actionOverlay(s,id,mode,target){
 if(!mode||target===null)return null;
 const p=previewAction(s,id,mode,target);if(!p.ok)return null;
 const u=unit(s,id);
 const path=['move','reposition'].includes(mode)?[u.pos,...reachable(s,u,mode).get(target)]:['shoot','snipe','pebble','leap'].includes(mode)?[u.pos,target]:[];
 return {path,terrain:p.terrainChanges??[],impacts:p.impacts??[],damage:p.damage,details:p.damageDetails??[]};
}
