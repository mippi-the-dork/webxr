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

test('E6D9 Iron Bridge stalled-state approach diagnostic',async()=>{
 const {IRREGULAR_CANDIDATES}=await import('../hex-spatial-candidates.mjs');
 const {encounterState}=await import('../hex-encounters.mjs');
 const fixtures=[{"build":"base","profile":"healthy","policy":"damage","trace":[{"round":1,"id":"g","action":"lower","target":22},{"round":1,"id":"r","action":"shoot","target":32},{"round":1,"id":"r","action":"shoot","target":32},{"round":1,"id":"g","action":"lower","target":1},{"round":1,"id":"v","action":"move","target":0},{"round":1,"id":"v","action":"move","target":1},{"round":2,"id":"r","action":"shoot","target":8},{"round":2,"id":"r","action":"shoot","target":8},{"round":2,"id":"g","action":"move","target":4},{"round":2,"id":"g","action":"lower","target":1},{"round":2,"id":"v","action":"climb","target":0},{"round":3,"id":"r","action":"shoot","target":27},{"round":3,"id":"r","action":"shoot","target":27},{"round":3,"id":"g","action":"lower","target":2},{"round":3,"id":"g","action":"lower","target":2},{"round":3,"id":"v","action":"move","target":5},{"round":3,"id":"v","action":"move","target":0},{"round":4,"id":"g","action":"move","target":14},{"round":4,"id":"v","action":"move","target":12},{"round":4,"id":"g","action":"lower","target":0},{"round":4,"id":"v","action":"move","target":13},{"round":5,"id":"v","action":"shove","target":6},{"round":5,"id":"g","action":"lower","target":0},{"round":5,"id":"g","action":"lower","target":3},{"round":5,"id":"v","action":"move","target":5},{"round":6,"id":"g","action":"climb","target":21},{"round":6,"id":"v","action":"move","target":11},{"round":6,"id":"v","action":"move","target":12},{"round":7,"id":"v","action":"shove","target":5},{"round":7,"id":"g","action":"lower","target":3},{"round":7,"id":"g","action":"lower","target":5},{"round":7,"id":"v","action":"move","target":0},{"round":8,"id":"g","action":"lower","target":5},{"round":8,"id":"g","action":"lower","target":6},{"round":8,"id":"v","action":"climb","target":6},{"round":9,"id":"g","action":"lower","target":6},{"round":9,"id":"g","action":"lower","target":7},{"round":9,"id":"v","action":"climb","target":7},{"round":10,"id":"g","action":"lower","target":7},{"round":10,"id":"g","action":"lower","target":8},{"round":10,"id":"v","action":"climb","target":8}],"hp":[6,0,3],"enemyHP":6},{"build":"base","profile":"injured","policy":"damage","trace":[{"round":1,"id":"g","action":"lower","target":22},{"round":1,"id":"r","action":"shoot","target":32},{"round":1,"id":"r","action":"shoot","target":32},{"round":1,"id":"g","action":"lower","target":1},{"round":1,"id":"v","action":"move","target":0},{"round":1,"id":"v","action":"move","target":1},{"round":2,"id":"r","action":"shoot","target":8},{"round":2,"id":"r","action":"shoot","target":8},{"round":2,"id":"g","action":"lower","target":22},{"round":2,"id":"g","action":"lower","target":1},{"round":2,"id":"v","action":"climb","target":0},{"round":3,"id":"v","action":"strike","target":5},{"round":3,"id":"g","action":"lower","target":21},{"round":3,"id":"g","action":"lower","target":2},{"round":3,"id":"v","action":"move","target":5},{"round":4,"id":"g","action":"raise","target":6},{"round":4,"id":"g","action":"lower","target":2},{"round":4,"id":"v","action":"move","target":11},{"round":4,"id":"v","action":"move","target":5},{"round":5,"id":"v","action":"strike","target":6},{"round":5,"id":"v","action":"strike","target":6},{"round":5,"id":"g","action":"climb","target":14},{"round":6,"id":"g","action":"lower","target":0},{"round":6,"id":"g","action":"lower","target":0},{"round":6,"id":"v","action":"climb","target":6},{"round":7,"id":"g","action":"lower","target":3},{"round":7,"id":"g","action":"lower","target":3},{"round":7,"id":"v","action":"move","target":5},{"round":7,"id":"v","action":"move","target":6},{"round":8,"id":"g","action":"lower","target":4},{"round":8,"id":"g","action":"lower","target":4},{"round":8,"id":"v","action":"move","target":5},{"round":8,"id":"v","action":"move","target":6},{"round":9,"id":"g","action":"lower","target":5},{"round":9,"id":"g","action":"lower","target":5},{"round":9,"id":"v","action":"move","target":7},{"round":9,"id":"v","action":"move","target":6},{"round":10,"id":"g","action":"lower","target":6},{"round":10,"id":"g","action":"lower","target":6},{"round":10,"id":"v","action":"climb","target":7}],"hp":[2,0,3],"enemyHP":6},{"build":"defensive","profile":"healthy","policy":"damage","trace":[{"round":1,"id":"g","action":"lower","target":22},{"round":1,"id":"r","action":"shoot","target":32},{"round":1,"id":"r","action":"shoot","target":32},{"round":1,"id":"g","action":"lower","target":1},{"round":1,"id":"v","action":"guard","target":14},{"round":1,"id":"v","action":"move","target":0},{"round":2,"id":"r","action":"shoot","target":8},{"round":2,"id":"r","action":"shoot","target":8},{"round":2,"id":"g","action":"move","target":4},{"round":2,"id":"g","action":"raise","target":4},{"round":2,"id":"v","action":"move","target":1},{"round":2,"id":"v","action":"move","target":0},{"round":3,"id":"r","action":"shoot","target":27},{"round":3,"id":"r","action":"shoot","target":27},{"round":3,"id":"g","action":"raise","target":4},{"round":3,"id":"g","action":"lower","target":1},{"round":3,"id":"v","action":"move","target":5},{"round":3,"id":"v","action":"move","target":0},{"round":4,"id":"v","action":"strike","target":5},{"round":4,"id":"g","action":"lower","target":2},{"round":4,"id":"g","action":"lower","target":2},{"round":4,"id":"v","action":"move","target":5},{"round":5,"id":"g","action":"lower","target":3},{"round":5,"id":"g","action":"lower","target":3},{"round":5,"id":"v","action":"move","target":0},{"round":5,"id":"v","action":"move","target":5},{"round":6,"id":"g","action":"lower","target":4},{"round":6,"id":"g","action":"raise","target":4},{"round":6,"id":"v","action":"move","target":0},{"round":6,"id":"v","action":"move","target":5},{"round":7,"id":"g","action":"lower","target":4},{"round":7,"id":"g","action":"raise","target":4},{"round":7,"id":"v","action":"move","target":0},{"round":7,"id":"v","action":"move","target":5},{"round":8,"id":"g","action":"lower","target":4},{"round":8,"id":"g","action":"raise","target":4},{"round":8,"id":"v","action":"move","target":0},{"round":8,"id":"v","action":"move","target":5},{"round":9,"id":"g","action":"lower","target":4},{"round":9,"id":"g","action":"raise","target":4},{"round":9,"id":"v","action":"move","target":0},{"round":9,"id":"v","action":"move","target":5},{"round":10,"id":"g","action":"lower","target":4},{"round":10,"id":"g","action":"lower","target":4},{"round":10,"id":"v","action":"move","target":0},{"round":10,"id":"v","action":"move","target":5}],"hp":[12,0,9],"enemyHP":6},{"build":"defensive","profile":"injured","policy":"damage","trace":[{"round":1,"id":"g","action":"lower","target":22},{"round":1,"id":"r","action":"shoot","target":32},{"round":1,"id":"r","action":"shoot","target":32},{"round":1,"id":"g","action":"raise","target":13},{"round":1,"id":"v","action":"guard","target":14},{"round":1,"id":"v","action":"move","target":0},{"round":2,"id":"r","action":"shoot","target":8},{"round":2,"id":"r","action":"shoot","target":8},{"round":2,"id":"g","action":"lower","target":22},{"round":2,"id":"g","action":"lower","target":1},{"round":2,"id":"v","action":"move","target":1},{"round":2,"id":"v","action":"move","target":0},{"round":3,"id":"v","action":"shove","target":1},{"round":3,"id":"g","action":"lower","target":1},{"round":3,"id":"g","action":"lower","target":2},{"round":3,"id":"v","action":"move","target":5},{"round":4,"id":"v","action":"move","target":14},{"round":4,"id":"v","action":"strike","target":13},{"round":4,"id":"g","action":"rune","target":14},{"round":5,"id":"v","action":"strike","target":13},{"round":5,"id":"g","action":"rune","target":14},{"round":5,"id":"v","action":"move","target":0},{"round":6,"id":"g","action":"raise","target":22},{"round":6,"id":"g","action":"raise","target":22},{"round":6,"id":"v","action":"move","target":2},{"round":6,"id":"v","action":"move","target":0},{"round":7,"id":"g","action":"raise","target":22},{"round":7,"id":"g","action":"raise","target":22},{"round":7,"id":"v","action":"move","target":2},{"round":7,"id":"v","action":"move","target":0},{"round":8,"id":"g","action":"lower","target":2},{"round":8,"id":"g","action":"lower","target":3},{"round":8,"id":"v","action":"move","target":5},{"round":8,"id":"v","action":"move","target":0},{"round":9,"id":"g","action":"lower","target":3},{"round":9,"id":"g","action":"lower","target":4},{"round":9,"id":"v","action":"move","target":5},{"round":9,"id":"v","action":"move","target":0},{"round":10,"id":"g","action":"lower","target":4},{"round":10,"id":"g","action":"lower","target":6},{"round":10,"id":"v","action":"move","target":2},{"round":10,"id":"v","action":"move","target":0}],"hp":[8,0,7],"enemyHP":6},{"build":"coordination","profile":"healthy","policy":"survival","trace":[{"round":1,"id":"g","action":"lower","target":22},{"round":1,"id":"r","action":"shoot","target":32},{"round":1,"id":"r","action":"shoot","target":32},{"round":1,"id":"g","action":"lower","target":32},{"round":1,"id":"v","action":"move","target":0},{"round":1,"id":"v","action":"move","target":1},{"round":2,"id":"g","action":"move","target":4},{"round":2,"id":"r","action":"move","target":5},{"round":2,"id":"r","action":"shoot","target":8},{"round":2,"id":"g","action":"lower","target":8},{"round":2,"id":"v","action":"move","target":6},{"round":2,"id":"v","action":"move","target":1},{"round":3,"id":"v","action":"shove","target":0},{"round":3,"id":"r","action":"shoot","target":26},{"round":3,"id":"r","action":"shoot","target":26},{"round":3,"id":"g","action":"lower","target":1},{"round":3,"id":"g","action":"lower","target":1},{"round":4,"id":"g","action":"lower","target":2},{"round":4,"id":"g","action":"lower","target":2},{"round":4,"id":"r","action":"move","target":0},{"round":4,"id":"r","action":"move","target":5},{"round":4,"id":"v","action":"climb","target":0},{"round":4,"id":"v","action":"move","target":6},{"round":5,"id":"g","action":"lower","target":3},{"round":5,"id":"g","action":"lower","target":3},{"round":5,"id":"r","action":"move","target":0},{"round":5,"id":"r","action":"move","target":5},{"round":5,"id":"v","action":"move","target":0},{"round":5,"id":"v","action":"move","target":6},{"round":6,"id":"g","action":"lower","target":4},{"round":6,"id":"g","action":"lower","target":4},{"round":6,"id":"r","action":"move","target":0},{"round":6,"id":"r","action":"move","target":5},{"round":6,"id":"v","action":"move","target":0},{"round":6,"id":"v","action":"move","target":6},{"round":7,"id":"g","action":"climb","target":9},{"round":7,"id":"r","action":"move","target":0},{"round":7,"id":"r","action":"move","target":5},{"round":7,"id":"v","action":"move","target":0},{"round":7,"id":"v","action":"move","target":6},{"round":8,"id":"g","action":"lower","target":6},{"round":8,"id":"g","action":"lower","target":6},{"round":8,"id":"r","action":"move","target":0},{"round":8,"id":"r","action":"move","target":5},{"round":8,"id":"v","action":"climb","target":0},{"round":9,"id":"g","action":"lower","target":7},{"round":9,"id":"g","action":"lower","target":7},{"round":9,"id":"r","action":"move","target":11},{"round":9,"id":"r","action":"move","target":5},{"round":10,"id":"g","action":"lower","target":8},{"round":10,"id":"g","action":"lower","target":9},{"round":10,"id":"r","action":"move","target":11},{"round":10,"id":"r","action":"move","target":5}],"hp":[12,5,2],"enemyHP":3},{"build":"coordination","profile":"healthy","policy":"damage","trace":[{"round":1,"id":"g","action":"lower","target":22},{"round":1,"id":"r","action":"shoot","target":32},{"round":1,"id":"g","action":"lower","target":32},{"round":1,"id":"r","action":"shoot","target":34},{"round":1,"id":"v","action":"move","target":0},{"round":1,"id":"v","action":"move","target":1},{"round":2,"id":"r","action":"shoot","target":8},{"round":2,"id":"g","action":"lower","target":8},{"round":2,"id":"g","action":"lower","target":8},{"round":2,"id":"r","action":"move","target":0},{"round":2,"id":"v","action":"move","target":2},{"round":2,"id":"v","action":"move","target":1},{"round":3,"id":"r","action":"move","target":2},{"round":3,"id":"r","action":"move","target":0},{"round":3,"id":"v","action":"move","target":2},{"round":3,"id":"v","action":"move","target":1},{"round":4,"id":"r","action":"shoot","target":26},{"round":4,"id":"r","action":"shoot","target":26},{"round":4,"id":"v","action":"move","target":2},{"round":4,"id":"v","action":"move","target":1},{"round":5,"id":"r","action":"move","target":2},{"round":5,"id":"r","action":"move","target":0},{"round":5,"id":"v","action":"move","target":2},{"round":5,"id":"v","action":"move","target":1},{"round":6,"id":"r","action":"move","target":2},{"round":6,"id":"r","action":"move","target":0},{"round":6,"id":"v","action":"move","target":2},{"round":6,"id":"v","action":"move","target":1},{"round":7,"id":"r","action":"move","target":2},{"round":7,"id":"r","action":"move","target":0},{"round":7,"id":"v","action":"move","target":2},{"round":7,"id":"v","action":"move","target":1},{"round":8,"id":"r","action":"move","target":2},{"round":8,"id":"r","action":"move","target":0},{"round":8,"id":"v","action":"move","target":2},{"round":8,"id":"v","action":"move","target":1},{"round":9,"id":"r","action":"move","target":2},{"round":9,"id":"r","action":"move","target":0},{"round":9,"id":"v","action":"move","target":2},{"round":9,"id":"v","action":"move","target":1},{"round":10,"id":"r","action":"move","target":2},{"round":10,"id":"r","action":"move","target":0},{"round":10,"id":"v","action":"move","target":2},{"round":10,"id":"v","action":"move","target":1}],"hp":[12,5,0],"enemyHP":4},{"build":"coordination","profile":"injured","policy":"damage","trace":[{"round":1,"id":"g","action":"lower","target":22},{"round":1,"id":"r","action":"shoot","target":32},{"round":1,"id":"g","action":"lower","target":32},{"round":1,"id":"r","action":"shoot","target":34},{"round":1,"id":"v","action":"move","target":0},{"round":1,"id":"v","action":"move","target":1},{"round":2,"id":"r","action":"shoot","target":8},{"round":2,"id":"g","action":"lower","target":8},{"round":2,"id":"g","action":"lower","target":8},{"round":2,"id":"r","action":"move","target":0},{"round":2,"id":"v","action":"move","target":2},{"round":2,"id":"v","action":"move","target":1},{"round":3,"id":"r","action":"shoot","target":26},{"round":3,"id":"r","action":"shoot","target":26},{"round":3,"id":"v","action":"move","target":2},{"round":3,"id":"v","action":"move","target":1},{"round":4,"id":"r","action":"move","target":2},{"round":4,"id":"r","action":"move","target":0},{"round":4,"id":"v","action":"move","target":2},{"round":4,"id":"v","action":"move","target":1},{"round":5,"id":"r","action":"move","target":2},{"round":5,"id":"r","action":"move","target":0},{"round":5,"id":"v","action":"move","target":2},{"round":5,"id":"v","action":"move","target":1},{"round":6,"id":"r","action":"move","target":2},{"round":6,"id":"r","action":"move","target":0},{"round":6,"id":"v","action":"move","target":2},{"round":6,"id":"v","action":"move","target":1},{"round":7,"id":"r","action":"move","target":2},{"round":7,"id":"r","action":"move","target":0},{"round":7,"id":"v","action":"move","target":2},{"round":7,"id":"v","action":"move","target":1},{"round":8,"id":"r","action":"move","target":2},{"round":8,"id":"r","action":"move","target":0},{"round":8,"id":"v","action":"move","target":2},{"round":8,"id":"v","action":"move","target":1},{"round":9,"id":"r","action":"move","target":2},{"round":9,"id":"r","action":"move","target":0},{"round":9,"id":"v","action":"move","target":2},{"round":9,"id":"v","action":"move","target":1},{"round":10,"id":"r","action":"move","target":2},{"round":10,"id":"r","action":"move","target":0},{"round":10,"id":"v","action":"move","target":2},{"round":10,"id":"v","action":"move","target":1}],"hp":[8,5,0],"enemyHP":4}];
 const builds={base:[],defensive:['sentineljob','pathfinder','lifebinder'],coordination:['faultstrike','followthrough','markedearth']};
 const distance=(s,a,b)=>{const [q,r]=s.coordinates[a.pos],[x,y]=s.coordinates[b.pos];return Math.max(Math.abs(q-x),Math.abs(r-y),Math.abs(q+r-x-y));};
 const approach=s=>s.units.filter(u=>u.team==='player'&&u.hp>0).reduce((n,u)=>{const foes=s.units.filter(e=>e.team==='enemy'&&e.hp>0);return n+(foes.length?Math.min(...foes.map(e=>distance(s,u,e))):0);},0);
 for(const f of fixtures){
  const layout=structuredClone(IRREGULAR_CANDIDATES.bridge.layout);layout.h.push([3,0,1]);
  let s=encounterState('ironbridge',profiles.find(([p])=>p===f.profile)[1],builds[f.build],12,layout);
  for(let round=1;round<=10;round++){for(const a of f.trace.filter(t=>t.round===round))assert.ok(act(s,a.id,a.action,a.target).ok);end(s);}
  assert.deepEqual(hp(s),f.hp);assert.equal(enemyHP(s),f.enemyHP);assert.ok(!s.outcome);
  const start=copy(s),trace=[],phases=[];
  // Capture the actual post-manipulation crossing geometry, not the original layout.
  console.log('S05_E6D10_START '+JSON.stringify({build:f.build,profile:f.profile,policy:f.policy,tiles:s.coordinates.map((coord,i)=>({coord,h:s.tiles[i].h,wall:s.tiles[i].wall,surface:s.tiles[i].surface})),units:s.units.filter(u=>u.hp>0).map(u=>({id:u.id,coord:s.coordinates[u.pos],hp:u.hp}))}));
  for(let round=1;round<=6&&!s.outcome;round++){
   for(let i=0;i<8&&!s.outcome;i++){
    const options=candidates(s,'damage').map(x=>({...x,rank:x.value-2*approach(x.next)})).sort((a,b)=>b.rank-a.rank);
    const best=options[0],idle=score(end(copy(s)),'damage')-2*approach(s);
    if(!best||best.rank<=idle)break;
    assert.ok(act(s,best.id,best.action,best.target).ok);trace.push({round,id:best.id,action:best.action,target:best.target});
   }
   end(s);phases.push({round,hp:hp(s),enemyHP:enemyHP(s),approach:approach(s)});
  }
  // A bounded full-turn beam can accept temporary exposure to cross a bottleneck.
  if(!s.outcome){
   const initial=copy(s),routeTrace=[],rounds=[];
   const {reason,routes}=await import('../hex-combat.mjs');
   // Prefer actual movement distance to a legal Strike position over raw hex distance.
   function access(state){
    const v=unit(state,'v'),foes=state.units.filter(u=>u.team==='enemy'&&u.hp>0);
    if(!v?.hp||!foes.length)return 0;
    const probe=copy(state),p=unit(probe,'v');p.ap=99;
    let best=20;
    const queue=[{pos:p.pos,depth:0}],seen=new Set([p.pos]);
    for(let i=0;i<queue.length;i++){
     const cur=queue[i];p.pos=cur.pos;
     if(foes.some(e=>reason(probe,'v','strike',e.pos)===null)){best=cur.depth;break;}
     if(cur.depth>=6)continue;
     for(const action of ['move','climb'])for(const [pos,route] of routes(probe,p,action))if(!route.damage&&!seen.has(pos)){seen.add(pos);queue.push({pos,depth:cur.depth+1});}
    }
    return best;
   }
   const value=(state)=>score(state,'damage')-8*access(state)-approach(state);
   for(let round=1;round<=6&&!s.outcome;round++){
    let beam=[{state:copy(s),trace:[]}],best={state:end(copy(s)),trace:[]};let bestValue=value(best.state);
    for(let depth=0;depth<6;depth++){
     const pool=[],seen=new Set();
     for(const parent of beam)if(!parent.state.outcome)for(const id of heroes)for(const action of unitActions(parent.state,id))for(const target of targets(parent.state,id,action)){
      const next=copy(parent.state);assert.ok(act(next,id,action,target).ok);
      const key=JSON.stringify([next.units,next.tiles,next.combo,next.guard,next.braced,next.slowed,next.outcome]);if(seen.has(key))continue;seen.add(key);
      const projected=end(copy(next)),steps=[...parent.trace,{round,id,action,target}];
      // Cheap ranking first; evaluate route access for the short list only.
      pool.push({state:next,projected,trace:steps,rank:score(projected,'damage')-2*approach(next)});
     }
     beam=pool.sort((a,b)=>b.rank-a.rank).slice(0,24).map(x=>({...x,rank:value(x.projected)})).sort((a,b)=>b.rank-a.rank).slice(0,4);
     for(const x of beam)if(x.rank>bestValue){bestValue=x.rank;best={state:x.projected,trace:x.trace};}
     if(!beam.length)break;
    }
    routeTrace.push(...best.trace);s=best.state;rounds.push({round,hp:hp(s),enemyHP:enemyHP(s),access:access(s)});
   }
   const check=copy(initial);for(let round=1;round<=rounds.length&&!check.outcome;round++){for(const a of routeTrace.filter(t=>t.round===round))assert.ok(act(check,a.id,a.action,a.target).ok);end(check);}
   assert.deepEqual(hp(check),hp(s));assert.equal(enemyHP(check),enemyHP(s));assert.equal(check.outcome,s.outcome);
   console.log('S05_E6D10 '+JSON.stringify({build:f.build,profile:f.profile,policy:f.policy,outcome:s.outcome??'unresolved',hp:hp(s),enemyHP:enemyHP(s),rounds,trace:routeTrace}));
   // Restore the earlier diagnostic result for its independent replay check.
   s=initial;
  }
  const replay=copy(start);for(let round=1;round<=phases.length;round++){for(const a of trace.filter(t=>t.round===round))assert.ok(act(replay,a.id,a.action,a.target).ok);end(replay);}
  assert.deepEqual(hp(replay),hp(s));assert.equal(enemyHP(replay),enemyHP(s));assert.equal(replay.outcome,s.outcome);
  console.log('S05_E6D9 '+JSON.stringify({build:f.build,profile:f.profile,policy:f.policy,startUnits:start.units.filter(u=>u.hp>0).map(u=>({id:u.id,hp:u.hp,coord:start.coordinates[u.pos],height:start.tiles[u.pos].h})),outcome:s.outcome??'unresolved',hp:hp(s),enemyHP:enemyHP(s),phases,trace}));
 }
});

test('E6D14 Storm Court matched full encounter diagnostic',async()=>{
 const {encounterState}=await import('../hex-encounters.mjs');
 const builds={base:[],coordination:['faultstrike','followthrough','markedearth']};
 for(const [build,mods] of Object.entries(builds))for(const [profile,health] of profiles)for(const variant of ['production','step-2-0','step-3-0'])for(const policy of ['survival','damage']){
  const start=encounterState('stormcourt',health,mods,12);
  if(variant!=='production'){
   const q=variant==='step-2-0'?2:3,p=start.coordinates.findIndex(([x,y])=>x===q&&y===0);
   assert.ok(p>=0&&!start.tiles[p].wall&&!start.units.some(u=>u.hp>0&&u.pos===p));
   start.tiles[p].h=1;
  }
  assert.ok(validState(start));const original=JSON.stringify(start);
  let s=copy(start);const trace=[],phases=[];
  for(let round=1;round<=8&&!s.outcome;round++){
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
  console.log('S05_E6D14 '+JSON.stringify({variant,build,profile,policy,outcome:s.outcome??'unresolved',hp:hp(s),enemyHP:enemyHP(s),phases,trace}));
 }
});

test('E6D15 Storm Court preferred step defensive and offensive build diagnostic',async()=>{
 const {encounterState}=await import('../hex-encounters.mjs');
 const builds={defensive:['sentineljob','pathfinder','lifebinder'],offensive:['lancer','volleyjob','geomagus']};
 for(const [build,mods] of Object.entries(builds))for(const [profile,health] of profiles)for(const variant of ['production','step-3-0']){
  const start=encounterState('stormcourt',health,mods,12);
  if(variant==='step-3-0')start.tiles[start.coordinates.findIndex(([q,r])=>q===3&&r===0)].h=1;
  assert.ok(validState(start));const original=JSON.stringify(start);
  let s=copy(start);const trace=[],phases=[];
  for(let round=1;round<=8&&!s.outcome;round++){
   for(let i=0;i<8&&!s.outcome;i++){
    const options=candidates(s,'survival'),idle=score(end(copy(s)),'survival'),best=options[0];
    if(!best||best.value<idle)break;
    trace.push({round,id:best.id,action:best.action,target:best.target});s=best.next;
   }
   s=end(s);phases.push({round,hp:hp(s),enemyHP:enemyHP(s),outcome:s.outcome});
  }
  const replay=copy(start);for(let round=1;round<=phases.length&&!replay.outcome;round++){for(const a of trace.filter(t=>t.round===round))assert.ok(act(replay,a.id,a.action,a.target).ok);end(replay);}
  assert.deepEqual(hp(replay),hp(s));assert.equal(enemyHP(replay),enemyHP(s));assert.equal(replay.outcome,s.outcome);assert.equal(JSON.stringify(start),original);
  console.log('S05_E6D15 '+JSON.stringify({variant,build,profile,outcome:s.outcome??'unresolved',hp:hp(s),enemyHP:enemyHP(s),phases,trace}));
 }
});

test('E6D22 matched live patrol objective diagnostic',async()=>{
 const {encounterState}=await import('../hex-encounters.mjs');
 const {largeCandidate,tunedLargeCandidate,irregularCandidate,tunedIrregularCandidate}=await import('../hex-spatial-candidates.mjs');
 const visited=s=>s.objective.visited?.length??0;
 const distance=(s,a,b)=>{const [q,r]=s.coordinates[a],[x,y]=s.coordinates[b];return Math.max(Math.abs(q-x),Math.abs(r-y),Math.abs(q+r-x-y));};
 function proximity(s){
  const living=s.units.filter(u=>u.team==='player'&&u.hp>0);
  return s.objective.zone.filter(p=>!s.objective.visited?.includes(p)).reduce((n,p)=>n+(living.length?Math.min(...living.map(u=>distance(s,u.pos,p))):20),0);
 }
 function value(s,policy){return score(s,'survival')+visited(s)*(policy==='objective'?180:80)-proximity(s)*(policy==='objective'?8:4);}
 for(const [id,k,initial,tuned] of [['outerwatch','watch',largeCandidate,tunedLargeCandidate],['threepaths','paths',irregularCandidate,tunedIrregularCandidate]])for(const [profile,health] of profiles)for(const [variant,make] of Object.entries({production:()=>encounterState(id,health,[],13),initial:()=>initial(k,health),tuned:()=>tuned(k,health)}))for(const policy of ['objective','cautious']){
  const start=make();assert.ok(validState(start));const original=JSON.stringify(start);
  let s=copy(start);const trace=[],phases=[];
  for(let round=1;round<=start.objective.limit&&!s.outcome;round++){
   for(let i=0;i<8&&!s.outcome;i++){
    const idle=value(end(copy(s)),policy),opts=[];
    for(const id of heroes)for(const action of unitActions(s,id))for(const target of targets(s,id,action)){
     const next=copy(s);assert.ok(act(next,id,action,target).ok);
     opts.push({id,action,target,next,value:value(end(copy(next)),policy)});
    }
    opts.sort((a,b)=>b.value-a.value||a.id.localeCompare(b.id)||a.action.localeCompare(b.action)||a.target-b.target);
    const best=opts[0];if(!best||best.value<=idle)break;
    trace.push({round,id:best.id,action:best.action,target:best.target});s=best.next;
   }
   s=end(s);phases.push({round,hp:hp(s),enemyHP:enemyHP(s),visited:visited(s),outcome:s.outcome});
  }
  const replay=copy(start);
  for(let round=1;round<=phases.length&&!replay.outcome;round++){for(const a of trace.filter(t=>t.round===round))assert.ok(act(replay,a.id,a.action,a.target).ok);end(replay);}
  assert.deepEqual(replay,s);assert.equal(JSON.stringify(start),original);
  console.log('S05_E6D22 '+JSON.stringify({id,variant,profile,policy,outcome:s.outcome??'unresolved',hp:hp(s),enemyHP:enemyHP(s),visited:visited(s),phases,trace}));
 }
});

test('E6D24 Three Paths matched build compatibility diagnostic',async()=>{
 const {encounterState}=await import('../hex-encounters.mjs');
 const {tunedIrregularCandidate}=await import('../hex-spatial-candidates.mjs');
 const visited=s=>s.objective.visited?.length??0;
 const distance=(s,a,b)=>{const [q,r]=s.coordinates[a],[x,y]=s.coordinates[b];return Math.max(Math.abs(q-x),Math.abs(r-y),Math.abs(q+r-x-y));};
 function proximity(s){
  const living=s.units.filter(u=>u.team==='player'&&u.hp>0);
  return s.objective.zone.filter(p=>!s.objective.visited?.includes(p)).reduce((n,p)=>n+(living.length?Math.min(...living.map(u=>distance(s,u.pos,p))):20),0);
 }
 function value(s,policy){return score(s,'survival')+visited(s)*(policy==='objective'?180:80)-proximity(s)*(policy==='objective'?8:4);}
 const id='threepaths',policy='cautious';
 const builds={defensive:['sentineljob','pathfinder','lifebinder'],offensive:['lancer','volleyjob','geomagus'],coordination:['faultstrike','followthrough','markedearth']};
 for(const [build,mods] of Object.entries(builds))for(const [profile,health] of profiles)for(const [variant,make] of Object.entries({production:()=>encounterState(id,health,mods,13),tuned:()=>tunedIrregularCandidate('paths',health,mods)})){
  const start=make();assert.ok(validState(start));const original=JSON.stringify(start);
  let s=copy(start);const trace=[],phases=[];
  for(let round=1;round<=start.objective.limit&&!s.outcome;round++){
   for(let i=0;i<8&&!s.outcome;i++){
    const idle=value(end(copy(s)),policy),opts=[];
    for(const id of heroes)for(const action of unitActions(s,id))for(const target of targets(s,id,action)){
     const next=copy(s);assert.ok(act(next,id,action,target).ok);
     opts.push({id,action,target,next,value:value(end(copy(next)),policy)});
    }
    opts.sort((a,b)=>b.value-a.value||a.id.localeCompare(b.id)||a.action.localeCompare(b.action)||a.target-b.target);
    const best=opts[0];if(!best||best.value<=idle)break;
    trace.push({round,id:best.id,action:best.action,target:best.target});s=best.next;
   }
   s=end(s);phases.push({round,hp:hp(s),enemyHP:enemyHP(s),visited:visited(s),outcome:s.outcome});
  }
  const replay=copy(start);
  for(let round=1;round<=phases.length&&!replay.outcome;round++){for(const a of trace.filter(t=>t.round===round))assert.ok(act(replay,a.id,a.action,a.target).ok);end(replay);}
  assert.deepEqual(replay,s);assert.equal(JSON.stringify(start),original);
  console.log('S05_E6D24 '+JSON.stringify({id,variant,build,profile,policy,outcome:s.outcome??'unresolved',hp:hp(s),enemyHP:enemyHP(s),visited:visited(s),phases,trace}));
 }
});

test('E6D24 Far Haven matched live rescue diagnostic',async()=>{
 const {encounterState}=await import('../hex-encounters.mjs');
 const {largeCandidate,tunedLargeCandidate}=await import('../hex-spatial-candidates.mjs');
 const distance=(s,a,b)=>{const [q,r]=s.coordinates[a],[x,y]=s.coordinates[b];return Math.max(Math.abs(q-x),Math.abs(r-y),Math.abs(q+r-x-y));};
 const extracted=s=>{const g=unit(s,s.objective.escort);return g.hp>0&&s.objective.zone.includes(g.pos);};
 function value(s,policy){
  const g=unit(s,s.objective.escort),d=Math.min(...s.objective.zone.map(p=>distance(s,g.pos,p)));
  return score(s,policy==='clear'?'damage':'survival')+g.hp*8+(extracted(s)?(policy==='extract'?35:15):0)-d*(policy==='extract'?9:3);
 }
 for(const [profile,health] of profiles)for(const [variant,make] of Object.entries({production:()=>encounterState('farhaven',health,[],13),initial:()=>largeCandidate('haven',health),tuned:()=>tunedLargeCandidate('haven',health)}))for(const policy of ['clear','extract']){
  const start=make();assert.equal(start.objective.kind,'rescue');assert.ok(validState(start));const original=JSON.stringify(start);
  let s=copy(start);const trace=[],phases=[];
  for(let round=1;round<=start.objective.limit&&!s.outcome;round++){
   for(let i=0;i<8&&!s.outcome;i++){
    const idle=value(end(copy(s)),policy),opts=[];
    for(const id of heroes)for(const action of unitActions(s,id))for(const target of targets(s,id,action)){
     const next=copy(s);assert.ok(act(next,id,action,target).ok);
     opts.push({id,action,target,next,value:value(end(copy(next)),policy)});
    }
    opts.sort((a,b)=>b.value-a.value||a.id.localeCompare(b.id)||a.action.localeCompare(b.action)||a.target-b.target);
    const best=opts[0];if(!best||best.value<=idle)break;
    trace.push({round,id:best.id,action:best.action,target:best.target});s=best.next;
   }
   s=end(s);phases.push({round,hp:hp(s),enemyHP:enemyHP(s),extracted:extracted(s),outcome:s.outcome});
  }
  const replay=copy(start);
  for(let round=1;round<=phases.length&&!replay.outcome;round++){for(const a of trace.filter(t=>t.round===round))assert.ok(act(replay,a.id,a.action,a.target).ok);end(replay);}
  assert.deepEqual(replay,s);assert.equal(JSON.stringify(start),original);
  if(s.outcome==='victory'){assert.ok(extracted(s));assert.equal(enemyHP(s),0);}
  console.log('S05_E6D24_RESCUE '+JSON.stringify({variant,profile,policy,outcome:s.outcome??'unresolved',reason:s.resultReason,hp:hp(s),enemyHP:enemyHP(s),extracted:extracted(s),phases,trace}));
 }
});

test('E6D25 Far Haven matched build sensitivity diagnostic',async()=>{
 const {encounterState}=await import('../hex-encounters.mjs');
 const {tunedLargeCandidate}=await import('../hex-spatial-candidates.mjs');
 const distance=(s,a,b)=>{const [q,r]=s.coordinates[a],[x,y]=s.coordinates[b];return Math.max(Math.abs(q-x),Math.abs(r-y),Math.abs(q+r-x-y));};
 const extracted=s=>{const g=unit(s,s.objective.escort);return g.hp>0&&s.objective.zone.includes(g.pos);};
 function value(s,policy){
  const g=unit(s,s.objective.escort),d=Math.min(...s.objective.zone.map(p=>distance(s,g.pos,p)));
  return score(s,policy==='clear'?'damage':'survival')+g.hp*8+(extracted(s)?(policy==='extract'?35:15):0)-d*(policy==='extract'?9:3);
 }
 const builds={defensive:['sentineljob','pathfinder','lifebinder'],offensive:['lancer','volleyjob','geomagus'],coordination:['faultstrike','followthrough','markedearth']};
 const policy='extract';
 for(const [build,mods] of Object.entries(builds))for(const [profile,health] of profiles)for(const [variant,make] of Object.entries({production:()=>encounterState('farhaven',health,mods,13),tuned:()=>tunedLargeCandidate('haven',health,mods)})){
  const start=make();assert.equal(start.objective.kind,'rescue');assert.ok(validState(start));const original=JSON.stringify(start);
  let s=copy(start);const trace=[],phases=[];
  for(let round=1;round<=start.objective.limit&&!s.outcome;round++){
   for(let i=0;i<8&&!s.outcome;i++){
    const idle=value(end(copy(s)),policy),opts=[];
    for(const id of heroes)for(const action of unitActions(s,id))for(const target of targets(s,id,action)){
     const next=copy(s);assert.ok(act(next,id,action,target).ok);
     opts.push({id,action,target,next,value:value(end(copy(next)),policy)});
    }
    opts.sort((a,b)=>b.value-a.value||a.id.localeCompare(b.id)||a.action.localeCompare(b.action)||a.target-b.target);
    const best=opts[0];if(!best||best.value<=idle)break;
    trace.push({round,id:best.id,action:best.action,target:best.target});s=best.next;
   }
   s=end(s);phases.push({round,hp:hp(s),enemyHP:enemyHP(s),extracted:extracted(s),outcome:s.outcome});
  }
  const replay=copy(start);
  for(let round=1;round<=phases.length&&!replay.outcome;round++){for(const a of trace.filter(t=>t.round===round))assert.ok(act(replay,a.id,a.action,a.target).ok);end(replay);}
  assert.deepEqual(replay,s);assert.equal(JSON.stringify(start),original);
  if(s.outcome==='victory'){assert.ok(extracted(s));assert.equal(enemyHP(s),0);}
  console.log('S05_E6D25 '+JSON.stringify({variant,build,profile,policy,outcome:s.outcome??'unresolved',reason:s.resultReason,hp:hp(s),enemyHP:enemyHP(s),extracted:extracted(s),phases,trace}));
 }
});
