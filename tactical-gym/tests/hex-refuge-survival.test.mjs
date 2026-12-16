import test from 'node:test';
import assert from 'node:assert/strict';
import {refugeExperiment} from '../hex-refuge-experiments.mjs';
import {act,targets,unitActions,beginEnemy,enemyAction,copy,unit,validState} from '../hex-combat.mjs';

const heroes=['v','r','g'],profiles=[['healthy',{v:12,r:8,g:9}],['injured',{v:8,r:5,g:6}]];
const variants=['control','vanguard-shift','open-center','vanguard-open-center'];
const policies=['survival','damage','terrain'];
const hp=s=>heroes.map(id=>unit(s,id).hp),sum=a=>a.reduce((n,x)=>n+x,0),living=s=>hp(s).filter(x=>x>0).length;
const enemyHP=s=>sum(s.units.filter(u=>u.team==='enemy').map(u=>u.hp));
function end(s){if(s.outcome)return s;assert.ok(beginEnemy(s));for(let i=0;s.phase==='enemy'&&!s.outcome;i++){assert.ok(i<100);enemyAction(s);}assert.ok(validState(s));return s;}
function score(s,policy){
 const status=s.outcome==='defeat'?-100000:s.outcome==='victory'?100000:0;
 if(policy==='evasion')return status+living(s)*100+sum(hp(s))*5;
 if(policy==='damage')return status+living(s)*25+sum(hp(s))*3-enemyHP(s)*15;
 return status+living(s)*100+sum(hp(s))*5-enemyHP(s)*2;
}
function candidates(s,policy){
 const out=[];
 for(const id of heroes)for(const action of unitActions(s,id))for(const target of targets(s,id,action)){
  if(policy==='evasion'&&!['move','reposition','climb','raise','lower'].includes(action))continue;
  const next=copy(s);assert.ok(act(next,id,action,target).ok);const projected=end(copy(next));
  const terrain=action==='raise'||action==='lower';
  out.push({next,id,action,target,value:score(projected,policy)+(policy==='terrain'&&terrain?2:0)});
 }
 return out.sort((a,b)=>b.value-a.value||a.id.localeCompare(b.id)||a.action.localeCompare(b.action)||a.target-b.target);
}
function play(start,policy){
 let s=copy(start);const trace=[],phases=[];
 for(let round=1;round<=3&&!s.outcome;round++){
  for(let i=0;i<8&&!s.outcome;i++){
   const options=candidates(s,policy),idle=score(end(copy(s)),policy),best=options[0];
   if(!best||best.value<idle)break;
   trace.push({round,id:best.id,action:best.action,target:best.target});s=best.next;
  }
  s=end(s);phases.push({round,hp:hp(s),enemyHP:enemyHP(s),outcome:s.outcome});
 }
 assert.ok(s.outcome,'survival encounter must terminate by round three');
 const replay=copy(start);
 for(let round=1;round<=3&&!replay.outcome;round++){
  for(const a of trace.filter(t=>t.round===round))assert.ok(act(replay,a.id,a.action,a.target).ok);
  end(replay);
 }
 assert.deepEqual(hp(replay),hp(s));assert.equal(enemyHP(replay),enemyHP(s));assert.equal(replay.outcome,s.outcome);
 return {outcome:s.outcome,hp:hp(s),enemyHP:enemyHP(s),phases,trace};
}
test('E6C5 matched Refuge full survival diagnostic',()=>{
 let count=0;
 for(const variant of variants)for(const [profile,health] of profiles)for(const policy of policies){
  const start=refugeExperiment(variant,health),original=JSON.stringify(start);
  const result=play(start,policy);assert.equal(JSON.stringify(start),original);
  console.log('S05_E6C5 '+JSON.stringify({variant,profile,policy,...result}));count++;
 }
 assert.equal(count,24);
});

test('E6C6 Refuge non-offensive survival diagnostic',()=>{
 for(const variant of ['control','vanguard-open-center'])for(const [profile,health] of profiles){
  const start=refugeExperiment(variant,health),before=JSON.stringify(start);
  const result=play(start,'evasion');
  assert.equal(JSON.stringify(start),before);
  assert.ok(result.trace.every(a=>['move','reposition','climb','raise','lower'].includes(a.action)));
  console.log('S05_E6C6 '+JSON.stringify({variant,profile,policy:'evasion',...result}));
 }
});

// Full-player-phase beam search avoids rejecting a useful setup solely because
// its intermediate single-action forecast is poor. No direct offensive actions.
test('E6C7 Refuge bounded defensive turn search',()=>{
 const allowed=['move','reposition','climb','raise','lower'];
 const signature=s=>JSON.stringify([s.units,s.tiles,s.combo,s.braced,s.guard,s.slowed,s.objective,s.outcome]);
 for(const variant of ['control','vanguard-open-center'])for(const [profile,health] of profiles){
  const start=refugeExperiment(variant,health);let s=copy(start);const trace=[],phases=[];
  for(let round=1;round<=3&&!s.outcome;round++){
   let beam=[{state:s,trace:[]}],best={state:end(copy(s)),trace:[]};
   for(let depth=0;depth<6;depth++){
    const seen=new Set(),pool=[];
    for(const parent of beam)if(!parent.state.outcome)for(const id of heroes)for(const action of unitActions(parent.state,id).filter(a=>allowed.includes(a)))for(const target of targets(parent.state,id,action)){
     const next=copy(parent.state);assert.ok(act(next,id,action,target).ok);
     const key=signature(next);if(seen.has(key))continue;seen.add(key);
     const projected=end(copy(next)),steps=[...parent.trace,{round,id,action,target}];
     if(score(projected,'evasion')>score(best.state,'evasion'))best={state:projected,trace:steps};
     pool.push({state:next,trace:steps,value:score(projected,'evasion')});
    }
    beam=pool.sort((a,b)=>b.value-a.value).slice(0,6);
    if(!beam.length)break;
   }
   trace.push(...best.trace);s=best.state;phases.push({round,hp:hp(s),enemyHP:enemyHP(s),outcome:s.outcome});
  }
  assert.ok(s.outcome);
  const replay=copy(start);
  for(let round=1;round<=3&&!replay.outcome;round++){for(const a of trace.filter(t=>t.round===round))assert.ok(act(replay,a.id,a.action,a.target).ok);end(replay);}
  assert.deepEqual(hp(replay),hp(s));assert.equal(replay.outcome,s.outcome);assert.equal(enemyHP(replay),enemyHP(s));
  console.log('S05_E6C7 '+JSON.stringify({variant,profile,hp:hp(s),enemyHP:enemyHP(s),outcome:s.outcome,phases,trace}));
 }
});

test('E6C8 Refuge matched job and synergy build sensitivity',async()=>{
 const {MODIFIERS}=await import('../hex-combat.mjs');
 // Synthetic legal Stone combinations, not claims about acquisition frequency.
 const builds={control:[],defensive:['sentineljob','pathfinder','lifebinder'],offensive:['lancer','volleyjob','geomagus'],coordination:['faultstrike','followthrough','markedearth']};
 for(const [build,mods] of Object.entries(builds)){
  assert.ok(mods.every(m=>MODIFIERS[m]));
  for(const variant of ['control','vanguard-open-center'])for(const [profile,health] of profiles){
   const start=refugeExperiment(variant,health,mods),before=JSON.stringify(start);
   assert.deepEqual(start.modifiers,mods);
   const result=play(start,'survival');assert.equal(JSON.stringify(start),before);
   console.log('S05_E6C8 '+JSON.stringify({build,mods,variant,profile,...result}));
  }
 }
});

test('E6D8 Iron Bridge matched full encounter diagnostic',async()=>{
 const {IRREGULAR_CANDIDATES}=await import('../hex-spatial-candidates.mjs');
 const {encounterState}=await import('../hex-encounters.mjs');
 const builds={base:[],defensive:['sentineljob','pathfinder','lifebinder'],coordination:['faultstrike','followthrough','markedearth']};
 for(const [build,mods] of Object.entries(builds))for(const [profile,health] of profiles)for(const variant of ['production','step','step-composition'])for(const policy of ['survival','damage']){
  const layout=structuredClone(IRREGULAR_CANDIDATES.bridge.layout);
  layout.h.push([3,0,1]);
  if(variant==='step-composition')layout.enemies=layout.enemies.map(e=>e[0]==='b2'?['pk',e[1],e[2],8,'pikeman',e[5]]:e);
  const start=encounterState('ironbridge',health,mods,12,variant==='production'?null:layout);
  assert.ok(validState(start));const original=JSON.stringify(start);
  let s=copy(start);const trace=[],phases=[];
  const limit=10;
  for(let round=1;round<=limit&&!s.outcome;round++){
   for(let i=0;i<8&&!s.outcome;i++){
    const options=candidates(s,policy),idle=score(end(copy(s)),policy),best=options[0];
    if(!best||best.value<idle)break;
    trace.push({round,id:best.id,action:best.action,target:best.target});s=best.next;
   }
   s=end(s);phases.push({round,hp:hp(s),enemyHP:enemyHP(s),outcome:s.outcome});
  }
  const replay=copy(start);
  for(let round=1;round<=phases.length&&!replay.outcome;round++){
   for(const a of trace.filter(t=>t.round===round))assert.ok(act(replay,a.id,a.action,a.target).ok);
   end(replay);
  }
  assert.deepEqual(hp(replay),hp(s));assert.equal(enemyHP(replay),enemyHP(s));assert.equal(replay.outcome,s.outcome);
  assert.equal(JSON.stringify(start),original);
  console.log('S05_E6D8 '+JSON.stringify({variant,build,profile,policy,outcome:s.outcome??'unresolved',hp:hp(s),enemyHP:enemyHP(s),phases,trace}));
 }
});
