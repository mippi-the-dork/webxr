// E7D1 checkpoint: E7C6 validated 64/276 structural candidates (608 tests).
// Bounded first-phase diagnostics only. Next: full objective-aware simulations
// on a diverse subset; no campaign registration or automatic acceptance.
import test from 'node:test';
import assert from 'node:assert/strict';
import {generateEncounterBatch} from '../hex-generation-batch.mjs';
import {ENCOUNTERS,encounterState} from '../hex-encounters.mjs';
import {canonicalGeometry} from '../hex-generation-library.mjs';
import {curateCandidates} from '../hex-generation-curation.mjs';
import {act,targets,unitActions,beginEnemy,enemyAction,copy,validState,distance,routes} from '../hex-combat.mjs';

const living=(s,team)=>s.units.filter(u=>u.team===team&&u.hp>0);
const hp=(s,team)=>living(s,team).reduce((n,u)=>n+u.hp,0);
const min=(values,fallback=12)=>values.length?Math.min(...values):fallback;
const proximity=(s,actors,sites)=>sites.reduce((n,p)=>n+min(actors.map(u=>distance(s,u.pos,p))),0);
function progress(s){
 const o=s.objective,p=living(s,'player'),e=living(s,'enemy');
 if(!o)return 0;
 const occupied=o.zone.filter(z=>p.some(u=>u.pos===z)).length;
 switch(o.kind){
 case 'construct':case 'demolish':
  return -4*o.zone.reduce((n,z)=>n+Math.max(0,o.kind==='construct'?o.height-s.tiles[z].h:s.tiles[z].h-o.height),0);
 case 'escort':case 'rescue':
  return -3*proximity(s,p.filter(u=>u.id===o.escort),o.zone);
 case 'rallypoint':
  return -3*p.reduce((n,u)=>n+min(o.zone.map(z=>distance(s,u.pos,z))),0);
 case 'patrol':
  return 10*(o.visited?.length??0)+5*occupied-proximity(s,p,o.zone.filter(z=>!o.visited?.includes(z)));
 case 'capture':case 'dominion':
  return 8*occupied+12*o.held-proximity(s,p,o.zone);
 case 'defend':
  return 5*occupied-proximity(s,p,o.zone)+Math.min(4,proximity(s,e,o.zone));
 case 'assassinate':
  return -4*(s.units.find(u=>u.id===o.target)?.hp??0);
 default:return 0;
 }
}
function value(s){
 const p=living(s,'player'),e=living(s,'enemy');
 return (s.outcome==='victory'?100000:s.outcome==='defeat'?-100000:0)
  +70*p.length+5*hp(s,'player')-8*hp(s,'enemy')+progress(s)
  -(s.objective?.kind==='survive'?0:p.reduce((n,u)=>n+min(e.map(v=>distance(s,u.pos,v.pos)),0),0)*.35);
}
function enemyPhase(start){
 const s=copy(start);
 if(!s.outcome){
  assert.ok(beginEnemy(s));
  let steps=0;
  while(s.phase==='enemy'&&!s.outcome){assert.ok(steps++<64,'enemy phase exceeded diagnostic budget');enemyAction(s);}
 }
 assert.ok(validState(s));
 return s;
}
const summary=s=>({hp:hp(s,'player'),living:living(s,'player').length,enemyHP:hp(s,'enemy'),outcome:s.outcome,score:value(s)});

// Exact legal opening actions. Only the highest immediate-value action per
// hero is forecast through the enemy phase. This deliberately does not search
// complete player turns, and is not a solvability or balance verdict.
function screenOpening(start){
 const idle=enemyPhase(start),p=living(start,'player');
 const heroes=[],responses=[];
 for(const u of p){
  const actions={};let best=null;
  for(const action of unitActions(start,u.id)){
   const legal=targets(start,u.id,action);
   const move=['move','reposition','climb'].includes(action);
   const safe=move?routes(start,u,action):null;
   let damaging=0,objectiveProgress=0;
   for(const target of legal){
    if(move&&safe.get(target)?.damage)continue;
    const next=copy(start);
    assert.ok(act(next,u.id,action,target).ok);
    if(hp(next,'enemy')<hp(start,'enemy'))damaging++;
    if(progress(next)>progress(start))objectiveProgress++;
    const rank=value(next);
    if(!best||rank>best.rank)best={id:u.id,action,target,rank,next};
   }
   actions[action]={legal:legal.length,safeMoves:move?legal.filter(t=>safe.has(t)&&!safe.get(t).damage).length:0,damaging,objectiveProgress};
  }
  heroes.push({id:u.id,actions});
  if(best){
   const projected=enemyPhase(best.next);
   responses.push({id:best.id,action:best.action,target:best.target,...summary(projected)});
  }
 }
 responses.sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
 const best=responses[0],flags=[];
 if(idle.units.filter(u=>u.team==='player'&&u.hp>0).length<p.length)flags.push('idle-casualty');
 if(idle.outcome==='defeat')flags.push('idle-defeat');
 if(!heroes.some(h=>Object.values(h.actions).some(a=>a.damaging)))flags.push('no-immediate-damage');
 if(heroes.some(h=>!Object.values(h.actions).some(a=>a.safeMoves)))flags.push('hero-no-safe-move');
 if(!best||best.score<=value(idle))flags.push('no-improving-single-action');
 if(best&&best.outcome==='victory')flags.push('one-action-victory');
 if(best&&best.living<p.length)flags.push('best-response-casualty');
 if(best?.outcome==='defeat')flags.push('best-response-defeat');
 return {idle:summary(idle),best:best??null,heroes,flags,forecasts:1+responses.length};
}
test('E7D1 bounded opening quality screen for curated encounters',()=>{
 const {selected}=curateCandidates(generateEncounterBatch().candidates,{limit:64});
 assert.equal(selected.length,64);
 const flags={},byObjective={},rows=[];
 let forecasts=0;
 for(const c of selected){
  const before=JSON.stringify(c.state),r=screenOpening(c.state);
  assert.equal(JSON.stringify(c.state),before,c.id);
  assert.ok(r.forecasts<=4);
  if(r.best){
   const replay=copy(c.state);
   assert.ok(act(replay,r.best.id,r.best.action,r.best.target).ok);
   assert.deepEqual(summary(enemyPhase(replay)),{hp:r.best.hp,living:r.best.living,enemyHP:r.best.enemyHP,outcome:r.best.outcome,score:r.best.score});
  }
  forecasts+=r.forecasts;
  for(const f of r.flags)flags[f]=(flags[f]??0)+1;
  const group=byObjective[c.objective]??={count:0,idleCasualties:0,improved:0};
  group.count++;
  if(r.flags.includes('idle-casualty'))group.idleCasualties++;
  if(r.best&&r.best.score>r.idle.score)group.improved++;
  rows.push({id:c.id,archetype:c.archetype,objective:c.objective,opening:c.opening,idle:r.idle,best:r.best,flags:r.flags});
 }
 assert.ok(forecasts<=256);
 console.log('S05_E7D1_OPENINGS '+JSON.stringify({total:rows.length,forecasts,flags,byObjective}));
 // Compact evidence for subsequent passes. Full diagnostics are reproducible
 // from candidate IDs and the batch seed; avoid dumping every combat state.
 console.log('S05_E7D1_REVIEW '+JSON.stringify(rows.filter(r=>r.flags.some(f=>['idle-defeat','best-response-defeat','no-improving-single-action','one-action-victory'].includes(f))).map(({id,objective,opening,flags})=>({id,objective,opening,flags}))));
});


// E7D2 checkpoint: E7D1 CI 609/609. Sample twelve objective families,
// excluding six weak opening responses. Two health profiles, at most eight
// rounds and eight actions per round. Greedy policy, not a solvability proof.
function playSample(start,injured){
 let s=copy(start);
 if(injured)for(const u of living(s,'player'))u.hp=Math.max(1,Math.floor(u.hp*.65));
 let rounds=0,actions=0;
 while(!s.outcome&&rounds<8){
  for(let step=0;step<8&&!s.outcome;step++){
   let best=null,rank=value(s);
   for(const u of living(s,'player'))for(const action of unitActions(s,u.id)){
    for(const target of targets(s,u.id,action)){
     const next=copy(s);
     if(!act(next,u.id,action,target).ok)continue;
     const v=value(next);
     if(v>rank+1e-9){rank=v;best=next;}
    }
   }
   if(!best)break;
   s=best;actions++;
  }
  if(!s.outcome)s=enemyPhase(s);
  rounds++;
 }
 assert.ok(validState(s));
 return {...summary(s),rounds,actions};
}
test('E7D2 bounded objective-aware full battle sample',()=>{
 const {selected}=curateCandidates(generateEncounterBatch().candidates,{limit:64});
 const excluded=new Set(['crossing-4-25-17','corridor-5-14-17','terrace-5-32-17','terrace-5-23-17','branching-5-41-17','basin-5-17-17']);
 const sample=new Map();
 for(const c of selected)if(!excluded.has(c.id)&&!sample.has(c.objective))sample.set(c.objective,c);
 assert.equal(sample.size,12);
 const rows=[];
 for(const c of sample.values()){
  const before=JSON.stringify(c.state);
  for(const injured of [false,true]){
   const r=playSample(c.state,injured);
   assert.ok(r.rounds<=8&&r.actions<=64);
   rows.push({id:c.id,objective:c.objective,archetype:c.archetype,injured,...r});
  }
  assert.equal(JSON.stringify(c.state),before);
 }
 console.log('S05_E7D2_COMBAT '+JSON.stringify({total:rows.length,wins:rows.filter(r=>r.outcome==='victory').length,defeats:rows.filter(r=>r.outcome==='defeat').length,unresolved:rows.filter(r=>!r.outcome).length,rows}));
});


// E7D3 checkpoint: 610/610 CI, initial 24 battles: 14 wins, 10 defeats.
// Retain six dual-profile winners provisionally; construct completed in round 1.
// Sample alternatives rather than repair weak candidates individually.
test('E7D3 alternative objective candidate sample',()=>{
 const {selected}=curateCandidates(generateEncounterBatch().candidates,{limit:64});
 const previous=new Set(['asymmetric-3-15-17','basin-5-32-17','branching-4-10-17','void-5-17-17','corridor-4-31-17','asymmetric-5-8-17','branching-5-8-17','crossing-3-18-17','terrace-5-8-17','compact-3-27-17','corridor-5-11-17','asymmetric-5-20-17','crossing-4-25-17','corridor-5-14-17','terrace-5-32-17','terrace-5-23-17','branching-5-41-17','basin-5-17-17']);
 const objectives=['patrol','dominion','capture','rallypoint','demolish','rescue','construct'];
 const rows=[],coverage={};
 for(const objective of objectives){
  const pool=selected.filter(c=>c.objective===objective&&!previous.has(c.id));
  coverage[objective]=Math.min(2,pool.length);
  for(const c of pool.slice(0,2)){
   const before=JSON.stringify(c.state);
   const healthy=playSample(c.state,false);
   // Avoid spending another simulation on a failed healthy run.
   const injured=healthy.outcome==='victory'?playSample(c.state,true):null;
   assert.equal(JSON.stringify(c.state),before);
   rows.push({id:c.id,objective,archetype:c.archetype,healthy,injured});
  }
 }
 assert.ok(rows.length>0&&rows.length<=14);
 console.log('S05_E7D3_ALTERNATIVES '+JSON.stringify({coverage,simulations:rows.length+rows.filter(r=>r.injured).length,dualWins:rows.filter(r=>r.healthy.outcome==='victory'&&r.injured?.outcome==='victory').length,rows}));
});


// E7D4 checkpoint: 611/611 CI. 25 candidates, 47 simulations, 12 dual
// winners (3 round-one completions flagged). Keep existing production
// objectives where generated replacements are weak. Expand diversity now.
test('E7D4 diversity-first remaining candidate sample',()=>{
 const {selected}=curateCandidates(generateEncounterBatch().candidates,{limit:64});
 const retainedIds=new Set(['branching-4-10-17','asymmetric-5-8-17','terrace-5-8-17','compact-3-27-17','asymmetric-5-20-17','compact-3-15-17','corridor-5-23-17','basin-4-19-17','terrace-3-39-17']);
 const excluded=new Set([...retainedIds,'asymmetric-3-15-17','basin-5-32-17','void-5-17-17','corridor-4-31-17','branching-5-8-17','crossing-3-18-17','corridor-5-11-17','void-4-16-17','branching-3-39-17','void-3-21-17','void-4-10-17','crossing-5-32-17','asymmetric-4-16-17','basin-3-21-17','crossing-3-21-17','asymmetric-4-10-17','crossing-4-25-17','corridor-5-14-17','terrace-5-32-17','terrace-5-23-17','branching-5-41-17','basin-5-17-17']);
 const retained=selected.filter(c=>retainedIds.has(c.id));
 assert.equal(retained.length,9);
 const pool=selected.filter(c=>!excluded.has(c.id)),rows=[];
 const players=new Set(retained.map(c=>c.playerKey)),enemies=new Set(retained.map(c=>c.enemyKey)),terrain=new Set(retained.map(c=>c.terrainKey));
 const counts={};for(const c of retained)counts[c.archetype]=(counts[c.archetype]??0)+1;
 const score=c=>(players.has(c.playerKey)?0:12)+(enemies.has(c.enemyKey)?0:8)+(terrain.has(c.terrainKey)?0:4)+8/(1+(counts[c.archetype]??0));
 while(pool.length&&rows.length<24){
  pool.sort((a,b)=>score(b)-score(a)||a.id.localeCompare(b.id));
  const c=pool.shift(),before=JSON.stringify(c.state),healthy=playSample(c.state,false);
  const injured=healthy.outcome==='victory'?playSample(c.state,true):null;
  const promising=healthy.outcome==='victory'&&injured?.outcome==='victory'&&healthy.rounds>1&&injured.rounds>1;
  if(promising){players.add(c.playerKey);enemies.add(c.enemyKey);terrain.add(c.terrainKey);counts[c.archetype]=(counts[c.archetype]??0)+1;}
  assert.equal(JSON.stringify(c.state),before);
  rows.push({id:c.id,objective:c.objective,archetype:c.archetype,healthy,injured,promising});
 }
 assert.ok(rows.length>0&&rows.length<=24);
 console.log('S05_E7D4_DIVERSITY '+JSON.stringify({attempts:rows.length,simulations:rows.length+rows.filter(r=>r.injured).length,promising:rows.filter(r=>r.promising).length,combined:{player:players.size,enemy:enemies.size,terrain:terrain.size,archetypes:counts},rows}));
});


// E7D5 checkpoint: 612/612 CI; 49 candidates, 90 battles, 21 provisional
// winners. Exhaust remaining shortlist only as needed for player diversity.
test('E7D5 production overlap and remaining diversity budget',()=>{
 const {selected}=curateCandidates(generateEncounterBatch().candidates,{limit:64});
 const ids=['branching-4-10-17','asymmetric-5-8-17','terrace-5-8-17','compact-3-27-17','asymmetric-5-20-17','compact-3-15-17','corridor-5-23-17','basin-4-19-17','terrace-3-39-17','crossing-3-3-17','void-5-32-17','basin-3-3-17','branching-3-21-17','crossing-3-39-17','void-5-8-17','asymmetric-5-35-17','compact-3-23-17','terrace-3-45-17','compact-3-3-17','terrace-5-41-17','compact-3-39-17'];
 const tested=new Set([...ids,'asymmetric-3-15-17','basin-5-32-17','void-5-17-17','corridor-4-31-17','branching-5-8-17','crossing-3-18-17','corridor-5-11-17','void-4-16-17','branching-3-39-17','void-3-21-17','void-4-10-17','crossing-5-32-17','asymmetric-4-16-17','basin-3-21-17','crossing-3-21-17','asymmetric-4-10-17','crossing-3-15-17','basin-3-15-17','basin-3-27-17','corridor-3-12-17','void-5-41-17','asymmetric-5-11-17','branching-3-45-17','branching-5-17-17','compact-3-21-17','terrace-3-15-17','terrace-3-21-17','terrace-3-3-17','crossing-4-25-17','corridor-5-14-17','terrace-5-32-17','terrace-5-23-17','branching-5-41-17','basin-5-17-17']);
 const sets={player:new Set(),enemy:new Set(),footprint:new Set()};
 for(const id of Object.keys(ENCOUNTERS)){
  const s=encounterState(id,null,[],14);
  for(const team of ['player','enemy'])sets[team].add(canonicalGeometry(s.units.filter(u=>u.team===team).map(u=>s.coordinates[u.pos])));
  sets.footprint.add(canonicalGeometry(s.coordinates));
 }
 const counts=()=>Object.fromEntries(Object.entries(sets).map(([k,v])=>[k,v.size]));
 const baseline=counts();
 const add=c=>{sets.player.add(c.playerKey);sets.enemy.add(c.enemyKey);sets.footprint.add(canonicalGeometry(c.state.coordinates));};
 const retained=selected.filter(c=>ids.includes(c.id));assert.equal(retained.length,21);
 retained.forEach(add);const provisional=counts(),rows=[];
 for(const c of selected.filter(c=>!tested.has(c.id))){
  if(sets.player.size>=30&&sets.enemy.size>=30)break;
  if(sets.player.has(c.playerKey)&&sets.enemy.has(c.enemyKey))continue;
  const healthy=playSample(c.state,false),injured=healthy.outcome==='victory'?playSample(c.state,true):null;
  const promising=healthy.outcome==='victory'&&injured?.outcome==='victory'&&healthy.rounds>1&&injured.rounds>1;
  if(promising){add(c);ids.push(c.id);}
  rows.push({id:c.id,objective:c.objective,healthy,injured,promising});
 }
 assert.ok(rows.length<=15);
 console.log('S05_E7D5_OVERLAP '+JSON.stringify({baseline,provisional,combined:counts(),ids,simulations:rows.length+rows.filter(r=>r.injured).length,rows}));
});
