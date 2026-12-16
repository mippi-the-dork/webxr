// Cheap offline screening; flags are not proofs of combat difficulty.
import {hexKey,hexNeighbors,hexDistance} from './hex.mjs';
import {formationMetrics} from './hex-generation-archetypes.mjs';

export function deploymentScreen(cells,players,enemies){
 const open=new Map(cells.filter(t=>!t.wall).map(t=>[hexKey(t.coord),t]));
 const all=[...players,...enemies],keys=all.map(hexKey),reasons=[],flags=[];
 if(players.length!==3||!enemies.length)reasons.push('unit-count');
 if(new Set(keys).size!==keys.length)reasons.push('overlap');
 if(keys.some(k=>!open.has(k)))reasons.push('invalid-spawn');
 if(reasons.length)return {valid:false,reasons,flags};
 const distances=(from,blocked)=>{
  const start=hexKey(from),seen=new Map([[start,0]]),queue=[from];
  for(let i=0;i<queue.length;i++){
   const p=queue[i],k=hexKey(p);
   for(const n of hexNeighbors(p)){
    const nk=hexKey(n);
    if(!open.has(nk)||blocked.has(nk)||seen.has(nk)||Math.abs(open.get(nk).h-open.get(k).h)>1)continue;
    seen.set(nk,seen.get(k)+1);queue.push(n);
   }
  }
  return seen;
 };
 const enemyKeys=new Set(enemies.map(hexKey));
 const access=players.map(p=>{
  const paths=distances(p,enemyKeys);
  return {reachable:paths.size,engagement:enemies.map(e=>{
   const adjacent=hexNeighbors(e).filter(n=>paths.has(hexKey(n))&&Math.abs(open.get(hexKey(n)).h-open.get(hexKey(e)).h)<=1);
   return adjacent.length?Math.min(...adjacent.map(n=>paths.get(hexKey(n)))):null;
  }),nearestThreat:Math.min(...enemies.map(e=>hexDistance(p,e)))};
 });
 // Each hero must have some conventional engagement opportunity. Allies
 // may vacate; enemies held fixed. Missing access to individual enemies
 // is a diagnostic flag, not a proof of impossibility in live combat.
 if(access.some(a=>a.engagement.every(n=>n===null)))reasons.push('hero-no-melee-approach');
 if(enemies.some((_,i)=>access.every(a=>a.engagement[i]===null)))flags.push('enemy-no-static-melee-approach');
 if(access.some(a=>a.nearestThreat<=1))flags.push('immediate-contact');
 if(access.every(a=>a.nearestThreat>=5))flags.push('distant-opening');
 if(access.some(a=>a.reachable<open.size*.5))flags.push('occupied-chokepoint');
 return {valid:reasons.length===0,reasons,flags,access,player:formationMetrics(players),enemy:enemies.length>=2?formationMetrics(enemies):null};
}
