// Opening-board diagnostic. Counts legal options, not distinct strategic solutions.
import {alive,unitActions,targets,previewAction,copy,unit,distance,reachable,endRound} from '../sim.mjs';
import {battleFor,newExpedition,ACT_POOLS} from '../expedition.mjs';
export const FIRST_ACT=['ridge','defend','capture','escort','survive',...ACT_POOLS[0],'warden'];
export function openingOpportunities(node,catalog=12,board=null){
 const s=board?copy(board):battleFor(node,newExpedition(1,catalog).hp,[],catalog);
 const rows=[];
 for(const u of alive(s).filter(u=>u.team==='player'))for(const action of unitActions(s,u.id))for(const pos of targets(s,u.id,action)){
  const p=previewAction(s,u.id,action,pos);
  rows.push({hero:u.id,action,pos,damage:p.targetDamage,terrain:p.terrainChanges??[],lanes:p.laneChanges??[],environment:p.impacts.filter(e=>['fall','edge','collision'].includes(e.type)).map(e=>e.type)});
 }
 const usefulTerrain=rows.filter(r=>r.terrain.length&&r.lanes.some(l=>(l.team==='player')===(l.kind==='opened')));
 const adverseTerrain=rows.filter(r=>r.terrain.length&&r.lanes.some(l=>(l.team==='enemy')===(l.kind==='opened')));
 // Test terrain followed by a legal allied attack or environmental displacement.
 const combinations=[],objectiveOptions=[],defensiveOptions=[];
 const baseline=copy(s);endRound(baseline);
 const health=t=>t.units.filter(u=>u.team==='player').reduce((n,u)=>n+u.hp,0);
 const enemyReach=t=>t.objective?.zone?.length?alive(t).filter(u=>u.team==='enemy'&&t.objective.zone.some(p=>p===u.pos||reachable(t,u).has(p))).length:0;
 const courierReach=t=>t.objective?.escort?Math.min(...[unit(t,t.objective.escort).pos,...reachable(t,unit(t,t.objective.escort)).keys()].map(p=>Math.min(...t.objective.zone.map(z=>distance(p,z))))):null;
 for(const r of rows.filter(r=>r.terrain.length)){
  const next=copy(s);
  // Lazy import unnecessary: replay using the real simulation.
  apply(next,r);
  const after=copy(next);if(!after.outcome)endRound(after);
  const hpGain=health(after)-health(baseline);if(hpGain>0||baseline.outcome==='defeat'&&after.outcome!=='defeat')defensiveOptions.push({setup:[r.hero,r.action,r.pos],hpGain,baseline:baseline.outcome,after:after.outcome});
  if(s.objective?.kind==='defend'||s.objective?.kind==='capture'){const reduced=enemyReach(s)-enemyReach(next);if(reduced>0)objectiveOptions.push({setup:[r.hero,r.action,r.pos],kind:'deny immediate objective access',reduced});}
  if(s.objective?.kind==='escort'){const improvement=courierReach(s)-courierReach(next);if(improvement>0)objectiveOptions.push({setup:[r.hero,r.action,r.pos],kind:'improve courier progress',improvement});}
  if(s.objective?.kind==='capture'){const original=alive(s).filter(u=>u.team==='player').flatMap(u=>[...reachable(s,u).keys()].filter(p=>s.objective.zone.includes(p)).map(p=>u.id+':'+p));const opened=alive(next).filter(u=>u.team==='player').flatMap(u=>[...reachable(next,u).keys()].filter(p=>next.objective.zone.includes(p)).map(p=>u.id+':'+p)).filter(k=>!original.includes(k));if(opened.length)objectiveOptions.push({setup:[r.hero,r.action,r.pos],kind:'open objective approach',opened});}
  for(const u of alive(next).filter(u=>u.team==='player'&&u.id!==r.hero))for(const a of unitActions(next,u.id).filter(a=>['shoot','strike','shove','snipe','pebble','cleave','bulwark'].includes(a))){
   for(const pos of targets(next,u.id,a)){
    const p=previewAction(next,u.id,a,pos),baseline=previewAction(s,u.id,a,pos);
    if(p.targetDamage>0&&(!baseline.ok||p.targetDamage>baseline.targetDamage||p.impacts.some(e=>['fall','edge','collision'].includes(e.type))&&!baseline.impacts.some(e=>['fall','edge','collision'].includes(e.type))))combinations.push({setup:[r.hero,r.action,r.pos],follow:[u.id,a,pos],damage:p.targetDamage,baseline:baseline.ok?baseline.targetDamage:null});
   }
  }
 }
 return {node,catalog,legalActions:rows.length,directAttacks:rows.filter(r=>['strike','shoot','shove','snipe','pebble','cleave','bulwark'].includes(r.action)).length,terrainActions:rows.filter(r=>r.terrain.length).length,beneficialTerrain:usefulTerrain.length,adverseTerrain:adverseTerrain.length,environmentalAttacks:rows.filter(r=>r.environment.length).length,crossHeroCombinations:combinations.length,examples:combinations.slice(0,5),defensiveTerrain:defensiveOptions.length,defensiveExamples:defensiveOptions.slice(0,5),objectiveTerrain:objectiveOptions.length,objectiveExamples:objectiveOptions.slice(0,5)};
}
import {act} from '../sim.mjs';
function apply(s,r){if(!act(s,r.hero,r.action,r.pos).ok)throw Error('Legal preview could not be replayed');}
if(process.argv[1]?.endsWith('opportunity-audit.mjs'))console.log(JSON.stringify(FIRST_ACT.map(id=>openingOpportunities(id)),null,2));
