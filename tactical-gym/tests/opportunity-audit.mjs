// Opening-board diagnostic. Counts legal options, not distinct strategic solutions.
import {alive,unitActions,targets,previewAction,copy} from '../sim.mjs';
import {battleFor,newExpedition,ACT_POOLS} from '../expedition.mjs';
export const FIRST_ACT=['ridge','defend','capture','escort','survive',...ACT_POOLS[0],'warden'];
export function openingOpportunities(node,catalog=12){
 const s=battleFor(node,newExpedition(1,catalog).hp,[],catalog);
 const rows=[];
 for(const u of alive(s).filter(u=>u.team==='player'))for(const action of unitActions(s,u.id))for(const pos of targets(s,u.id,action)){
  const p=previewAction(s,u.id,action,pos);
  rows.push({hero:u.id,action,pos,damage:p.targetDamage,terrain:p.terrainChanges??[],lanes:p.laneChanges??[],environment:p.impacts.filter(e=>['fall','edge','collision'].includes(e.type)).map(e=>e.type)});
 }
 const usefulTerrain=rows.filter(r=>r.terrain.length&&r.lanes.some(l=>(l.team==='player')===(l.kind==='opened')));
 const adverseTerrain=rows.filter(r=>r.terrain.length&&r.lanes.some(l=>(l.team==='enemy')===(l.kind==='opened')));
 // Test terrain followed by a legal allied attack or environmental displacement.
 const combinations=[];
 for(const r of rows.filter(r=>r.terrain.length)){
  const next=copy(s);
  // Lazy import unnecessary: replay using the real simulation.
  apply(next,r);
  for(const u of alive(next).filter(u=>u.team==='player'&&u.id!==r.hero))for(const a of unitActions(next,u.id).filter(a=>['shoot','strike','shove','snipe','pebble','cleave','bulwark'].includes(a))){
   for(const pos of targets(next,u.id,a)){
    const p=previewAction(next,u.id,a,pos),baseline=previewAction(s,u.id,a,pos);
    if(p.targetDamage>0&&(!baseline.ok||p.targetDamage>baseline.targetDamage||p.impacts.some(e=>['fall','edge','collision'].includes(e.type))&&!baseline.impacts.some(e=>['fall','edge','collision'].includes(e.type))))combinations.push({setup:[r.hero,r.action,r.pos],follow:[u.id,a,pos],damage:p.targetDamage,baseline:baseline.ok?baseline.targetDamage:null});
   }
  }
 }
 return {node,catalog,legalActions:rows.length,directAttacks:rows.filter(r=>['strike','shoot','shove','snipe','pebble','cleave','bulwark'].includes(r.action)).length,terrainActions:rows.filter(r=>r.terrain.length).length,beneficialTerrain:usefulTerrain.length,adverseTerrain:adverseTerrain.length,environmentalAttacks:rows.filter(r=>r.environment.length).length,crossHeroCombinations:combinations.length,examples:combinations.slice(0,5)};
}
import {act} from '../sim.mjs';
function apply(s,r){if(!act(s,r.hero,r.action,r.pos).ok)throw Error('Legal preview could not be replayed');}
if(process.argv[1]?.endsWith('opportunity-audit.mjs'))console.log(JSON.stringify(FIRST_ACT.map(id=>openingOpportunities(id)),null,2));
