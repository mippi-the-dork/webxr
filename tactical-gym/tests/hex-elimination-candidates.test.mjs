import test from 'node:test';
import assert from 'node:assert/strict';
import {PRODUCTION_LAYOUTS_V15,FORMATION_CANDIDATES_V15} from '../hex-production-layouts-v15.mjs';
import {encounterState,V15_ENCOUNTER_IDS,ENCOUNTERS} from '../hex-encounters.mjs';
import {GEOMETRY_CANDIDATES_A5,DEPLOYMENT_DRAFTS_A5,ENEMY_DEPLOYMENT_DRAFTS_A5,MISSION_DRAFTS_A5} from '../hex-geometry-candidates-a5.mjs';
import {battlefieldIntel,newExpedition,settleBattle,rewardOptions,chooseReward,campOptions,chooseCamp,routeOptions,enterNode} from '../hex-expedition.mjs';
import {alive,act,actionSpec,clearLine,copy,distance,facing,enemyAction,beginEnemy,reason,routes,unitActions,validState} from '../hex-combat.mjs';

test('A3 elimination adaptation structural screening',()=>{
 const rows=[];
 for(const row of PRODUCTION_LAYOUTS_V15.filter(r=>r.objective!=='elimination')){
  const layout={...structuredClone(row.layout),objective:null};
  const state=encounterState('ridge',null,[],15,layout);
  assert.ok(validState(state),row.id);
  assert.equal(state.objective,null);
  const players=state.units.filter(u=>u.team==='player'),enemies=state.units.filter(u=>u.team==='enemy');
  const neighbors=(a,b)=>{const q=a[0]-b[0],r=a[1]-b[1];return Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r))===1;};
  const reachable=new Set(players.map(u=>u.pos)),queue=[...reachable];
  while(queue.length){
   const i=queue.shift(),a=state.tiles[i];
   for(const [j,b] of Object.entries(state.tiles)){
    const k=Number(j);
    if(!reachable.has(k)&&!b.wall&&neighbors(state.coordinates[i],state.coordinates[k])&&b.h-a.h<=1){reachable.add(k);queue.push(k);}
   }
  }
  const accessible=enemies.every(u=>reachable.has(u.pos));
  rows.push({id:row.id,archetype:row.archetype,sourceObjective:row.objective,tiles:Object.keys(state.tiles).length,enemies:enemies.length,accessible});
 }
 assert.equal(rows.length,24);
 console.log('A3_ELIMINATION_SCREEN '+JSON.stringify(rows));
});

// A bounded combat smoke study, not a balance model: two deterministic squad
// policies use production action legality, resolution and enemy turns.
const enemyHP=s=>alive(s).filter(u=>u.team==='enemy').reduce((n,u)=>n+u.hp,0);
const playerHP=s=>alive(s).filter(u=>u.team==='player').reduce((n,u)=>n+u.hp,0);
function combatChoice(s,u,policy){
 const enemies=alive(s).filter(e=>e.team==='enemy');
 const actions=unitActions(s,u.id);
 const attacks=[];
 for(const action of (policy==='adaptive'?actions.filter(a=>!['move','reposition','climb','rotate','leap','dash'].includes(a)):['strike','shoot','shove','lower','pebble'])){
  if(!actions.includes(action))continue;
  for(const e of enemies){
   if(reason(s,u.id,action,e.pos))continue;
   const trial=copy({...s,events:[],undo:null});
   act(trial,u.id,action,e.pos);
   const damage=enemyHP(s)-enemyHP(trial),cost=actionSpec(s,u.id,action).cost;
   if(policy==='adaptive'&&playerHP(trial)<playerHP(s))continue;
   if(damage>0)attacks.push({action,target:e.pos,score:damage/cost+(!trial.units.find(v=>v.id===e.id).hp?3:0)+(policy==='focus'?(10-e.hp)*.08:0)});
  }
 }
 if(attacks.length)return attacks.sort((a,b)=>b.score-a.score)[0];
 const preferred=u.kind==='ranger'?3:u.kind==='geomancer'?(policy==='guarded'?3:2):1;
 const positionScore=p=>{
  const distances=enemies.map(e=>distance(s,p,e.pos));
  const tactical=['range','guarded','adaptive'].includes(policy)&&u.kind==='ranger'&&enemies.some(e=>distance(s,p,e.pos)<=4&&clearLine(s,p,e.pos))?2:0;
  return -Math.min(...distances.map(d=>['range','guarded','adaptive'].includes(policy)?Math.abs(d-preferred):d)) + tactical + s.tiles[p].h*.2 - (policy==='guarded'&&u.kind!=='vanguard'?distances.filter(d=>d<=1).length*3:0);
 };
 const moves=[];
 const origin=positionScore(u.pos);
 for(const action of ['move','reposition','climb']){
  if(!actions.includes(action)||u.ap<actionSpec(s,u.id,action).cost)continue;
  for(const [target,r] of routes(s,u,action)){
   const score=positionScore(target)-origin-(r.damage??0)*2;
   if(score>0)moves.push({action,target,score});
  }
 }
 return moves.sort((a,b)=>b.score-a.score||a.target-b.target)[0];
}
function combatTrial(row,policy){
 const s=encounterState(row.base,null,[],15,{...structuredClone(row.layout),objective:null});
 const initialEnemyHP=enemyHP(s),initialPlayerHP=playerHP(s);
 for(let round=0;round<20&&!s.outcome;round++){
  for(const u of alive(s).filter(u=>u.team==='player')){
   for(let step=0;step<8&&u.hp>0&&u.ap>0&&!s.outcome;step++){
    const choice=combatChoice(s,u,policy);
    if(!choice)break;
    assert.ok(act(s,u.id,choice.action,choice.target).ok,row.id);
    assert.ok(validState(s),row.id);
   }
  }
  if(s.outcome)break;
  assert.ok(beginEnemy(s),row.id);
  for(let step=0;s.phase==='enemy'&&!s.outcome;step++){
   assert.ok(step<50,`${row.id}: enemy phase did not terminate`);
   enemyAction(s);
   assert.ok(validState(s),row.id);
  }
 }
 if(s.outcome==='victory')assert.equal(enemyHP(s),0,row.id);
 if(s.outcome==='defeat')assert.equal(playerHP(s),0,row.id);
 return {policy,outcome:s.outcome??'timeout',round:s.round,enemyDamage:initialEnemyHP-enemyHP(s),playerDamage:initialPlayerHP-playerHP(s),enemyHP:enemyHP(s),playerHP:playerHP(s)};
}

test('A3 elimination adaptation bounded combat screening',()=>{
 const rows=PRODUCTION_LAYOUTS_V15.map(row=>({id:row.id,archetype:row.archetype,sourceObjective:row.objective,control:row.objective==='elimination',trials:['focus','range'].map(policy=>combatTrial(row,policy))}));
 assert.equal(rows.filter(r=>r.control).length,2);
 assert.equal(rows.filter(r=>!r.control).length,24);
 for(const row of rows)assert.ok(row.trials.some(t=>t.outcome==='victory'),row.id+': neither policy completed elimination');
 console.log('A3_ELIMINATION_COMBAT '+JSON.stringify(rows));
});

test('A4 formation candidate combat screening',()=>{
 const rows=FORMATION_CANDIDATES_V15.map(row=>{
  const s=encounterState(row.base,null,[],15,structuredClone(row.layout));
  assert.ok(validState(s),row.id);
  assert.equal(s.objective?.kind??'elimination',row.objective,row.id);
  const players=s.units.filter(u=>u.team==='player'),enemies=s.units.filter(u=>u.team==='enemy');
  const reachable=unit=>{
   const seen=new Set([unit.pos]),queue=[unit.pos];
   while(queue.length){
    const i=queue.shift();
    for(const [j,t] of Object.entries(s.tiles)){
     const k=Number(j);
     if(!seen.has(k)&&!t.wall&&distance(s,i,k)===1&&t.h-s.tiles[i].h<=1){seen.add(k);queue.push(k);}
    }
   }
   return enemies.filter(e=>seen.has(e.pos)).length;
  };
  return {id:row.id,formation:row.formation,access:players.map(u=>({id:u.id,enemies:reachable(u)})),trials:row.objective==='elimination'?['focus','range'].map(policy=>combatTrial(row,policy)):[]};
 });
 console.log('A4_FORMATION_SCREEN '+JSON.stringify(rows));
 assert.equal(rows.length,FORMATION_CANDIDATES_V15.length);
 // Candidate losses are study results, not production regressions.
});

test('A4 formation identity and opening exposure audit',()=>{
 const rows=FORMATION_CANDIDATES_V15.map(row=>{
  const s=encounterState(row.base,null,[],15,structuredClone(row.layout));
  const p=s.units.filter(u=>u.team==='player'),e=s.units.filter(u=>u.team==='enemy');
  const spacing=us=>us.flatMap((u,i)=>us.slice(i+1).map(v=>distance(s,u.pos,v.pos))).sort((a,b)=>a-b);
  const inspect=(us,op)=>us.map(u=>{
   const nearest=Math.min(...op.map(v=>distance(s,u.pos,v.pos)));
   const threats=op.filter(v=>distance(s,u.pos,v.pos)===nearest);
   return {id:u.id,nearest,face:u.face,rearExposed:threats.every(v=>u.face===(facing(s,u.pos,v.pos)+3)%6),frontAligned:threats.some(v=>u.face===facing(s,u.pos,v.pos)),height:s.tiles[u.pos].h};
  });
  const signature=JSON.stringify([row.layout.radius,row.layout.omit,row.layout.h,row.layout.walls,row.layout.mud,row.layout.objective,p.map(u=>[u.id,s.coordinates[u.pos],u.face]),e.map(u=>[u.kind,u.role,s.coordinates[u.pos],u.face])]);
  return {id:row.id,formation:row.formation,objective:row.objective,playerSpacing:spacing(p),enemySpacing:spacing(e),players:inspect(p,e),enemies:inspect(e,p),signature};
 });
 const duplicates=rows.filter((r,i)=>rows.slice(0,i).some(x=>x.signature===r.signature)).map(r=>r.id);
 console.log('A4_FORMATION_IDENTITY '+JSON.stringify({duplicates,rows:rows.map(({signature,...r})=>r)}));
 assert.equal(rows.length,FORMATION_CANDIDATES_V15.length);
});

function missionChoice(s,u,policy){
 const o=s.objective, enemies=alive(s).filter(e=>e.team==='enemy');
 if(policy==='combat')return combatChoice(s,u,'focus');
 const zone=o.zone??[], allies=alive(s).filter(v=>v.team==='player');
 // Specialized mission behavior: use actual objective state and action legality.
 const terrain=['construct','demolish'].includes(o.kind);
 const terrainAction=o.kind==='construct'?'raise':'lower';
 const pending=terrain?zone.filter(p=>o.kind==='construct'?s.tiles[p].h<o.height:s.tiles[p].h>o.height):[];
 if(terrain&&actionsAvailable(u,terrainAction)){
  const target=pending.find(p=>!reason(s,u.id,terrainAction,p));
  if(target!==undefined)return {action:terrainAction,target};
 }
 function actionsAvailable(unit,action){return unitActions(s,unit.id).includes(action)&&unit.ap>=actionSpec(s,unit.id,action).cost;}
 const travel=o.kind==='rallypoint'||(['escort','rescue'].includes(o.kind)&&u.id===o.escort)||o.kind==='patrol'||(terrain&&u.kind==='geomancer');
 if(travel){
  const goals=terrain?pending:o.kind==='patrol'?zone.filter(p=>!(o.visited??[]).includes(p)):zone;
  const occupied=p=>allies.some(v=>v.id!==u.id&&v.pos===p);
  const targets=terrain?goals:goals.filter(p=>!occupied(p));
  const score=p=>targets.length?-Math.min(...targets.map(z=>terrain?Math.max(0,distance(s,p,z)-2):distance(s,p,z))):0;
  const moves=[];
  for(const action of ['move','reposition','climb'])if(actionsAvailable(u,action))for(const [target,r] of routes(s,u,action)){
   const gain=score(target)-score(u.pos)-(r.damage??0)*2;
   if(gain>0)moves.push({action,target,score:gain});
  }
  if(moves.length)return moves.sort((a,b)=>b.score-a.score||a.target-b.target)[0];
  if(!terrain&&zone.includes(u.pos)){
   const attack=enemies.length?combatChoice(s,u,'focus'):null;
   return attack&&!['move','reposition','climb'].includes(attack.action)?attack:null;
  }
 }
 if(!['capture','defend','survive'].includes(o.kind))return enemies.length?combatChoice(s,u,'focus'):null;
 const capture=o.kind==='capture',defend=o.kind==='defend';
 const holder=capture&&allies.some(v=>zone.includes(v.pos));
 const assigned=capture&&!holder&&allies.slice().sort((a,b)=>Math.min(...zone.map(p=>distance(s,a.pos,p)))-Math.min(...zone.map(p=>distance(s,b.pos,p))))[0]?.id===u.id;
 const score=p=>{
  const threat=enemies.length?Math.min(...enemies.map(e=>distance(s,p,e.pos))):8;
  const goal=zone.length?Math.min(...zone.map(z=>distance(s,p,z))):0;
  if(assigned)return -goal*4+threat*.2;
  if(defend)return -goal*2+Math.min(threat,3)*.3;
  return Math.min(threat,5)+s.tiles[p].h*.25;
 };
 const moves=[];
 for(const action of ['move','reposition','climb']){
  if(!unitActions(s,u.id).includes(action)||u.ap<actionSpec(s,u.id,action).cost)continue;
  for(const [target,r] of routes(s,u,action)){
   if(capture&&zone.includes(u.pos)&&!zone.includes(target))continue;
   const gain=score(target)-score(u.pos)-(r.damage??0)*3;
   if(gain>0)moves.push({action,target,score:gain});
  }
 }
 const move=moves.sort((a,b)=>b.score-a.score||a.target-b.target)[0];
 const attack=enemies.length?combatChoice(s,u,'focus'):null;
 if(assigned&&move)return move;
 if(attack&&['strike','shoot','shove','lower','pebble'].includes(attack.action))return attack;
 return move;
}
test('A4 mission candidate objective completion screening',()=>{
 const rows=FORMATION_CANDIDATES_V15.filter(r=>r.objective!=='elimination').map(row=>({id:row.id,objective:row.objective,trials:['combat','objective'].map(policy=>{
  const s=encounterState(row.base,null,[],15,structuredClone(row.layout));
  for(let round=0;round<20&&!s.outcome;round++){
   for(const u of alive(s).filter(u=>u.team==='player')){
    for(let step=0;step<8&&u.hp>0&&u.ap>0&&!s.outcome;step++){
     const choice=missionChoice(s,u,policy);
     if(!choice)break;
     assert.ok(act(s,u.id,choice.action,choice.target).ok,row.id);
     assert.ok(validState(s),row.id);
    }
   }
   if(s.outcome)break;
   assert.ok(beginEnemy(s),row.id);
   for(let step=0;s.phase==='enemy'&&!s.outcome;step++){
    assert.ok(step<50,row.id);
    enemyAction(s);
    assert.ok(validState(s),row.id);
   }
  }
  return {policy,outcome:s.outcome??'timeout',reason:s.resultReason,round:s.round,playerHP:playerHP(s),enemyHP:enemyHP(s),held:s.objective.held??null};
 })}));
 assert.equal(rows.length,12);
 console.log('A4_MISSION_SCREEN '+JSON.stringify(rows));
});

test('A5 new battlefield geometry screening',()=>{
 const geometry=s=>JSON.stringify(s.coordinates.map((p,i)=>[...p,s.tiles[i].h,!!s.tiles[i].wall,s.tiles[i].surface??null]));
 const candidateIds=new Set([...GEOMETRY_CANDIDATES_A5,...DEPLOYMENT_DRAFTS_A5,...ENEMY_DEPLOYMENT_DRAFTS_A5,...MISSION_DRAFTS_A5].map(row=>'v15-'+row.id));
 const live=new Set(V15_ENCOUNTER_IDS.filter(id=>!candidateIds.has(id)).map(id=>geometry(encounterState(id,null,[],15))));
 const shapes={},results=[],failures=[];
 for(const row of GEOMETRY_CANDIDATES_A5){
  const s=encounterState(row.base,null,[],15,row.layout);
  assert.ok(validState(s),row.id);
  assert.equal(s.objective,null);
  const signature=geometry(s);assert.ok(!live.has(signature),row.id+' duplicates existing geometry');live.add(signature);
  const intel=battlefieldIntel(s);
  if(intel.shape.toLowerCase()!==row.archetype)failures.push(row.id+' shape '+intel.shape+' expected '+row.archetype);
  shapes[intel.shape]=(shapes[intel.shape]??0)+1;
  const trials=['focus','range'].map(policy=>combatTrial(row,policy));
  if(!trials.every(t=>t.outcome==='victory'))failures.push(row.id+' failed a combat policy');
  assert.deepEqual(encounterState('v15-'+row.id,null,[],15),{...s,encounter:'v15-'+row.id});
  results.push({name:row.name,shape:intel.shape,tiles:intel.tiles,trials});
 }
 console.log('A5_GEOMETRY_SCREEN '+JSON.stringify(results));
 assert.equal(results.length,GEOMETRY_CANDIDATES_A5.length);
 assert.ok(shapes.Elongated>=2&&shapes.Narrow>=2&&shapes.Gapped>=2,'Original shape coverage');
 assert.deepEqual(failures,[]);
});

test('A5 mission draft objective completion screening',()=>{
 const rows=MISSION_DRAFTS_A5.map(row=>({id:row.id,objective:row.objective,trials:['combat','objective'].map(policy=>{
  const s=encounterState(row.base,null,[],15,structuredClone(row.layout));
  assert.ok(validState(s),row.id);
  assert.equal(s.objective?.kind,row.objective,row.id);
  for(let round=0;round<20&&!s.outcome;round++){
   for(const u of alive(s).filter(u=>u.team==='player')){
    for(let step=0;step<8&&u.hp>0&&u.ap>0&&!s.outcome;step++){
     const choice=missionChoice(s,u,policy);
     if(!choice)break;
     assert.ok(act(s,u.id,choice.action,choice.target).ok,row.id);
     assert.ok(validState(s),row.id);
    }
   }
   if(s.outcome)break;
   assert.ok(beginEnemy(s),row.id);
   for(let step=0;s.phase==='enemy'&&!s.outcome;step++){
    assert.ok(step<50,row.id);
    enemyAction(s);
    assert.ok(validState(s),row.id);
   }
  }
  return {policy,outcome:s.outcome??'timeout',reason:s.resultReason,round:s.round,playerHP:playerHP(s),enemyHP:enemyHP(s),held:s.objective.held??null};
 })}));
 assert.equal(rows.length,12);
 console.log('A5_MISSION_SCREEN '+JSON.stringify(rows));
});


test('A5 deployment draft screening',()=>{
 const drafts=[...DEPLOYMENT_DRAFTS_A5,...ENEMY_DEPLOYMENT_DRAFTS_A5];
 const signatures=new Set(GEOMETRY_CANDIDATES_A5.map(r=>JSON.stringify(r.layout)));
 const rows=drafts.map(row=>{
  const s=encounterState(row.base,null,[],15,structuredClone(row.layout));
  assert.ok(validState(s),row.id);
  const signature=JSON.stringify(row.layout);
  assert.ok(!signatures.has(signature),row.id+' duplicate');signatures.add(signature);
  const intel=battlefieldIntel(s);
  const p=s.units.filter(u=>u.team==='player'),e=s.units.filter(u=>u.team==='enemy');
  const rear=(us,op)=>us.filter(u=>{const d=Math.min(...op.map(v=>distance(s,u.pos,v.pos)));return op.filter(v=>distance(s,u.pos,v.pos)===d).every(v=>u.face===(facing(s,u.pos,v.pos)+3)%6);}).map(u=>u.id);
  return {id:row.id,formation:row.formation,playerFormation:intel.playerFormation,enemyFormation:intel.enemyFormation,rear:[...rear(p,e),...rear(e,p)],trials:['focus','range'].map(policy=>combatTrial(row,policy))};
 });
 console.log('A5_DEPLOYMENT_SCREEN '+JSON.stringify(rows));
 assert.equal(rows.length,16);
});

test('A5 registered variants preserve their source geometry and authored encounter',()=>{
 const geometry=s=>JSON.stringify(s.coordinates.map((p,i)=>[...p,s.tiles[i].h,!!s.tiles[i].wall,s.tiles[i].surface??null]));
 for(const row of [...DEPLOYMENT_DRAFTS_A5,...ENEMY_DEPLOYMENT_DRAFTS_A5,...MISSION_DRAFTS_A5]){
  const source=GEOMETRY_CANDIDATES_A5.find(r=>row.id.startsWith(r.id+'-'));
  assert.ok(source,row.id);
  const id='v15-'+row.id;
  const s=encounterState(id,null,[],15);
  assert.equal(geometry(s),geometry(encounterState('v15-'+source.id,null,[],15)),row.id);
  assert.deepEqual(s,{...encounterState(row.base,null,[],15,structuredClone(row.layout)),encounter:id});
  assert.equal(s.objective?.kind??'elimination',row.objective);
 }
});

test('A6 production elimination difficulty baseline',()=>{
 const rows=[];
 const ids=[...new Set([...V15_ENCOUNTER_IDS,...Object.keys(ENCOUNTERS)])];
 for(const id of ids){
  const initial=encounterState(id,null,[],15);
  if(initial.objective)continue;
  const trials=[];
  for(const policy of ['focus','range']){
   const s=encounterState(id,null,[],15),startHP=playerHP(s);
   let actions=0,moves=0;
   for(let round=0;round<20&&!s.outcome;round++){
    for(const u of alive(s).filter(u=>u.team==='player')){
     for(let step=0;step<8&&u.hp>0&&u.ap>0&&!s.outcome;step++){
      const choice=combatChoice(s,u,policy);if(!choice)break;
      assert.ok(act(s,u.id,choice.action,choice.target).ok,id);
      actions++;if(['move','reposition','climb'].includes(choice.action))moves++;
      assert.ok(validState(s),id);
     }
    }
    if(s.outcome)break;
    assert.ok(beginEnemy(s),id);
    for(let step=0;s.phase==='enemy'&&!s.outcome;step++){
     assert.ok(step<50,id);enemyAction(s);assert.ok(validState(s),id);
    }
   }
   trials.push({policy,outcome:s.outcome??'timeout',round:s.round,hp:playerHP(s),hpFraction:playerHP(s)/startHP,heroes:alive(s).filter(u=>u.team==='player').length,actions,moves});
  }
  const intel=battlefieldIntel(initial);
  rows.push({id,shape:intel.shape,size:intel.size,playerFormation:intel.playerFormation,enemyFormation:intel.enemyFormation,enemyHP:enemyHP(initial),trials});
 }
 assert.equal(rows.length,ids.filter(id=>!encounterState(id,null,[],15).objective).length);
 console.log('A6_DIFFICULTY_BASELINE '+JSON.stringify(rows.filter(r=>V15_ENCOUNTER_IDS.includes(r.id))));
 for(const row of rows.filter(r=>!V15_ENCOUNTER_IDS.includes(r.id)))console.log('A6_LEGACY_BASELINE_ROW '+JSON.stringify(row));
});

test('A6 production mission difficulty baseline',()=>{
 const rows=[];
 const ids=[...new Set([...V15_ENCOUNTER_IDS,...Object.keys(ENCOUNTERS)])];
 for(const id of ids){
  const initial=encounterState(id,null,[],15);
  if(!initial.objective)continue;
  const trials=[];
  for(const policy of ['combat','objective']){
   const s=encounterState(id,null,[],15),startHP=playerHP(s);
   let actions=0,moves=0;
   for(let round=0;round<20&&!s.outcome;round++){
    for(const u of alive(s).filter(u=>u.team==='player')){
     for(let step=0;step<8&&u.hp>0&&u.ap>0&&!s.outcome;step++){
      const choice=missionChoice(s,u,policy);if(!choice)break;
      assert.ok(act(s,u.id,choice.action,choice.target).ok,id);
      actions++;if(['move','reposition','climb'].includes(choice.action))moves++;
      assert.ok(validState(s),id);
     }
    }
    if(s.outcome)break;
    assert.ok(beginEnemy(s),id);
    for(let step=0;s.phase==='enemy'&&!s.outcome;step++){
     assert.ok(step<50,id);enemyAction(s);assert.ok(validState(s),id);
    }
   }
   trials.push({policy,outcome:s.outcome??'timeout',reason:s.resultReason??null,round:s.round,hp:playerHP(s),hpFraction:playerHP(s)/startHP,heroes:alive(s).filter(u=>u.team==='player').length,enemyHP:enemyHP(s),actions,moves});
  }
  const intel=battlefieldIntel(initial);
  rows.push({id,kind:initial.objective.kind,shape:intel.shape,size:intel.size,playerFormation:intel.playerFormation,enemyFormation:intel.enemyFormation,objectiveAware:['capture','defend','survive','construct','demolish','escort','rescue','rallypoint','patrol','assassinate'].includes(initial.objective.kind),trials});
 }
 assert.equal(rows.length,ids.filter(id=>encounterState(id,null,[],15).objective).length);
 console.log('A6_MISSION_BASELINE '+JSON.stringify(rows.filter(r=>V15_ENCOUNTER_IDS.includes(r.id))));
 for(const row of rows.filter(r=>!V15_ENCOUNTER_IDS.includes(r.id)))console.log('A6_LEGACY_BASELINE_ROW '+JSON.stringify(row));
});

test('A6 matched deployment tactical identity study',()=>{
 const groups=new Map();
 for(const id of V15_ENCOUNTER_IDS){
  const s=encounterState(id,null,[],15);if(s.objective)continue;
  const geometry=JSON.stringify(s.coordinates.map(([q,r],i)=>[q,r,s.tiles[i].h,!!s.tiles[i].wall,s.tiles[i].surface??null]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]));
  const signature=team=>JSON.stringify(s.units.filter(u=>u.team===team).map(u=>[u.id,u.kind,u.role??null,u.hp,u.maxHp??null,u.ap]).sort((a,b)=>String(a[0]).localeCompare(String(b[0]))));
  const key=JSON.stringify([geometry,signature('player'),signature('enemy')]);
  const deployment=team=>JSON.stringify(s.units.filter(u=>u.team===team).map(u=>[u.id,s.coordinates[u.pos],u.face]).sort((a,b)=>String(a[0]).localeCompare(String(b[0]))));
  const row={id,player:deployment('player'),enemy:deployment('enemy')};
  if(!groups.has(key))groups.set(key,[]);groups.get(key).push(row);
 }
 const pairs=[];
 for(const group of groups.values())for(let i=0;i<group.length;i++)for(let j=i+1;j<group.length;j++){
  const a=group[i],b=group[j],p=a.player!==b.player,e=a.enemy!==b.enemy;
  if(p===e)continue;
  pairs.push({a:a.id,b:b.id,changed:p?'player':'enemy'});
 }
 assert.ok(pairs.some(p=>p.changed==='player'));
 assert.ok(pairs.some(p=>p.changed==='enemy'));
 console.log('A6_MATCHED_DEPLOYMENTS '+JSON.stringify({groups:groups.size,pairs}));
});

test('A6 live expedition attrition pilot',()=>{
 for(const length of [12,24,36])for(const policy of ['recover','upgrade','supported','guarded','adaptive'])for(let seed=1;seed<=4;seed++){
  const r=newExpedition(seed,null,length),history=[];
  for(let stage=0;stage<length;stage++){
   const s=r.battle,startHP=playerHP(s),actionCounts={},availableActions=new Set();
   for(let round=0;round<20&&!s.outcome;round++){
    for(const u of alive(s).filter(u=>u.team==='player')){
     for(let step=0;step<8&&u.hp>0&&u.ap>0&&!s.outcome;step++){
      for(const action of unitActions(s,u.id))availableActions.add(action);
      const choice=s.objective?missionChoice(s,u,'objective'):combatChoice(s,u,policy==='guarded'?'guarded':policy==='adaptive'?'adaptive':'range');
      if(!choice)break;
      actionCounts[choice.action]=(actionCounts[choice.action]??0)+1;
      assert.ok(act(s,u.id,choice.action,choice.target).ok,r.node);
      assert.ok(validState(s),r.node);
     }
    }
    if(s.outcome)break;
    assert.ok(beginEnemy(s),r.node);
    for(let step=0;s.phase==='enemy'&&!s.outcome;step++){
     assert.ok(step<50,r.node);enemyAction(s);assert.ok(validState(s),r.node);
    }
   }
   const row={stage,node:r.node,startHP,endHP:playerHP(s),outcome:s.outcome??'timeout',round:s.round,modifiers:[...r.modifiers],heroes:s.units.filter(u=>u.team==='player').map(u=>({id:u.id,hp:u.hp})),enemyRemaining:s.units.filter(u=>u.team==='enemy'&&u.hp>0).map(u=>({id:u.id,kind:u.kind,hp:u.hp}))};
   row.actionCounts=actionCounts;row.availableActions=[...availableActions];
   history.push(row);
   if(!s.outcome)break;
   assert.ok(settleBattle(r));
   if(r.status==='defeat')break;
   const offers=rewardOptions(r);
   const reward=(policy==='upgrade'||['supported','guarded','adaptive'].includes(policy))&&row.endHP>=startHP*.6?offers.find(id=>id!=='recover'&&id!=='skip')??offers[0]:offers.includes('recover')?'recover':offers[0];
   assert.ok(chooseReward(r,reward));row.reward=reward;
   if(r.status==='victory')break;
   for(let i=0;campOptions(r).length&&i<4;i++){const options=campOptions(r);const choice=['supported','guarded','adaptive'].includes(policy)?(options.find(o=>o.id.startsWith('rescue-'))??options.filter(o=>o.id.startsWith('rest-')).sort((a,b)=>r.hp[a.id.slice(5)]-r.hp[b.id.slice(5)])[0]??options.find(o=>o.id.startsWith('medic-'))??options.find(o=>o.id.startsWith('study-'))??options.find(o=>o.id==='leave')):options.find(o=>o.id==='leave');
    const camp=choice??options[0];if(['supported','guarded','adaptive'].includes(policy)&&options.some(o=>o.id.startsWith('rescue-')))assert.ok(camp.id.startsWith('rescue-'));assert.ok(chooseCamp(r,camp.id));(row.camps??=[]).push(camp.id);}
   const options=routeOptions(r);assert.ok(options.length);
   assert.ok(enterNode(r,options[(seed+stage)%options.length]));
  }
  console.log('A6_ATTRITION_ROW '+JSON.stringify({length,policy,seed,status:r.status,history}));
  const usage={};for(const h of history)for(const [action,n] of Object.entries(h.actionCounts))usage[action]=(usage[action]??0)+n;
  console.log('A6_ACTION_USAGE '+JSON.stringify({length,policy,seed,usage,available:[...new Set(history.flatMap(h=>h.availableActions))]}));
 }
});
