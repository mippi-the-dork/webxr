// Offline shortlist selection. Structural acceptance is not combat acceptance.
import {ENCOUNTERS,encounterState} from './hex-encounters.mjs';
import {canonicalGeometry} from './hex-generation-library.mjs';

export function curateCandidates(candidates,{limit=64}={}){
 if(!Number.isInteger(limit)||limit<1)throw Error('Invalid shortlist budget');
 const baseline={player:new Set(),enemy:new Set(),footprint:new Set()};
 for(const id of Object.keys(ENCOUNTERS)){
  const s=encounterState(id,null,[],14);
  for(const team of ['player','enemy'])baseline[team].add(canonicalGeometry(s.units.filter(u=>u.team===team).map(u=>s.coordinates[u.pos])));
  baseline.footprint.add(canonicalGeometry(s.coordinates));
 }
 const seen={player:new Set(baseline.player),enemy:new Set(baseline.enemy),footprint:new Set(baseline.footprint),terrain:new Set()};
 const counts={archetype:{},objective:{},opening:{}},selected=[];
 const pool=candidates.map(c=>({c,footprint:canonicalGeometry(c.state.coordinates)}));
 const bump=(group,key)=>group[key]=(group[key]??0)+1;
 function value({c,footprint}){
  return (!seen.player.has(c.playerKey)?12:0)+(!seen.enemy.has(c.enemyKey)?8:0)+(!seen.footprint.has(footprint)?10:0)+(!seen.terrain.has(c.terrainKey)?2:0)
   +12/(1+(counts.archetype[c.archetype]??0))+10/(1+(counts.objective[c.objective]??0))
   +3/(1+(counts.opening[c.opening]??0))-(c.screen.flags.includes('enemy-no-static-melee-approach')?20:0);
 }
 while(pool.length&&selected.length<limit){
  pool.sort((a,b)=>value(b)-value(a)||a.c.id.localeCompare(b.c.id));
  const {c,footprint}=pool.shift();selected.push(c);
  seen.player.add(c.playerKey);seen.enemy.add(c.enemyKey);seen.footprint.add(footprint);seen.terrain.add(c.terrainKey);
  for(const k of ['archetype','objective','opening'])bump(counts[k],c[k]);
 }
 return {selected,counts,distinct:Object.fromEntries(Object.entries(seen).map(([k,v])=>[k,v.size])),newDistinct:Object.fromEntries(Object.entries(baseline).map(([k,v])=>[k,seen[k].size-v.size]))};
}
