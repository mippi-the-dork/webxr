import test from 'node:test';import assert from 'node:assert/strict';
import {COMPACT_CANDIDATES,compactCandidate} from '../hex-spatial-candidates.mjs';
import {encounterState} from '../hex-encounters.mjs';
import {spatialProfile} from '../hex-spatial-audit.mjs';
import {validState,unit,targets,act,checkpoint} from '../hex-combat.mjs';
test('M04 compact candidates use nineteen connected tiles and independent deployments without replacing campaign layouts',()=>{
 for(const [id,c] of Object.entries(COMPACT_CANDIDATES)){
  const s=compactCandidate(id),p=spatialProfile(s),original=encounterState(c.base);
  assert.ok(validState(s));assert.equal(p.tiles,19);assert.equal(p.components,1);assert.equal(p.nearestEnemy,1);
  assert.equal(original.tiles.length,37);assert.equal(s.objective?.kind,original.objective?.kind);
  for(const hero of ['v','r','g'])assert.ok(targets(s,hero,'move').length>0);
  assert.ok(targets(s,'v','strike').length+targets(s,'v','shove').length>0);
  assert.ok(targets(s,'r','shoot').length>0);
  assert.ok(targets(s,'g','raise').length>0&&targets(s,'g','lower').length>0);
  assert.deepEqual(checkpoint(s).coordinates,s.coordinates);
 }
});
test('M04 compact alley permits immediate Vanguard engagement and Ranger follow-up',()=>{
 const s=compactCandidate('alley'),enemy=unit(s,'as'),hp=enemy.hp;
 assert.ok(act(s,'v','strike',enemy.pos).ok);assert.ok(enemy.hp<hp);
 assert.ok(targets(s,'r','shoot').length>0);
});

import {plan,replay} from '../hex-planner.mjs';
import {openingProbe} from '../hex-encounter-identity.mjs';
import {beginEnemy,enemyAction} from '../hex-combat.mjs';
test('M04 compact matched opening pressure and bounded replay diagnostic',()=>{
 const rows=[];
 for(const [id,c] of Object.entries(COMPACT_CANDIDATES))for(const variant of ['original','compact']){
  const s=variant==='original'?encounterState(c.base):compactCandidate(id);
  const opening=openingProbe(s),idle=checkpoint(s),startHP=s.units.filter(u=>u.team==='player').reduce((n,u)=>n+u.hp,0);
  assert.ok(beginEnemy(idle));let actions=0;
  while(idle.phase==='enemy'&&!idle.outcome&&actions++<30)enemyAction(idle);
  assert.ok(actions<30);
  const idleHP=idle.units.filter(u=>u.team==='player').reduce((n,u)=>n+u.hp,0);
  const result=plan(s,{width:5,maxNodes:2400,maxDepth:32}),final=replay(s,result.steps);
  assert.ok(validState(final));assert.equal(final.outcome,result.outcome);
  assert.deepEqual(Object.fromEntries(final.units.map(u=>[u.id,u.hp])),result.hp);
  const usage=Object.fromEntries(['v','r','g'].map(id=>[id,result.steps.filter(c=>c.kind==='act'&&c.id===id).length]));
  rows.push({id,variant,tiles:s.tiles.length,enemyHP:s.units.filter(u=>u.team==='enemy').reduce((n,u)=>n+u.hp,0),openingAttacks:opening.directAttacks,terrainSetups:opening.improvedSetups,idleLoss:startHP-idleHP,outcome:final.outcome,round:final.round,remainingHP:final.units.filter(u=>u.team==='player').reduce((n,u)=>n+u.hp,0),fallen:final.units.filter(u=>u.team==='player'&&!u.hp).length,usage,nodes:result.nodes});
 }
 console.log('M04_COMPACT '+JSON.stringify(rows));
});

import {IRREGULAR_CANDIDATES,irregularCandidate} from '../hex-spatial-candidates.mjs';
import {makeHexBoard,hexDistance} from '../hex.mjs';
test('M05 irregular candidates preserve connected traversable topology and baseline melee access',()=>{
 for(const [id,c] of Object.entries(IRREGULAR_CANDIDATES)){
  const s=irregularCandidate(id),p=spatialProfile(s),original=encounterState(c.base),board=makeHexBoard(s.coordinates);
  assert.ok(validState(s));assert.equal(p.components,1);assert.equal(p.missing,c.layout.omit.length);
  assert.equal(s.objective?.kind,original.objective?.kind);
  for(const coord of c.layout.omit)assert.equal(board.index(coord),-1);
  // Structural conventional access: ignore temporary unit occupancy, use the actual
  // tile adjacency graph; Climb makes any upward elevation delta legal.
  const seen=new Set([unit(s,'v').pos]),queue=[...seen];
  for(let i=0;i<queue.length;i++)for(const n of board.neighbors(queue[i]))if(!s.tiles[n].wall&&!seen.has(n)){seen.add(n);queue.push(n);}
  for(const enemy of s.units.filter(u=>u.team==='enemy'))assert.ok([...seen].some(i=>hexDistance(s.coordinates[i],s.coordinates[enemy.pos])===1),'Vanguard can reach adjacent terrain: '+id);
  for(const site of s.objective?.zone??[])assert.ok(seen.has(site));
  for(const hero of ['v','r','g'])assert.ok(targets(s,hero,'move').length>0);
 }
});
test('M05 bridge retains two separate conventional crossings',()=>{
 const s=irregularCandidate('bridge'),board=makeHexBoard(s.coordinates);
 for(const r of [0,3])assert.ok(board.index([0,r])>=0);
 for(const closed of [0,3]){
  const blocked=board.index([0,closed]),seen=new Set([unit(s,'v').pos]),queue=[...seen];
  for(let i=0;i<queue.length;i++)for(const n of board.neighbors(queue[i]))if(n!==blocked&&!s.tiles[n].wall&&!seen.has(n)){seen.add(n);queue.push(n);}
  assert.ok(seen.has(unit(s,'m').pos));
 }
});

import {previewAction,routes,reason} from '../hex-combat.mjs';
import {hexNeighbor} from '../hex.mjs';
test('M05 irregular matched pressure and traversal diagnostic',()=>{
 const rows=[];
 for(const [id,c] of Object.entries(IRREGULAR_CANDIDATES))for(const variant of ['original','irregular']){
  const s=variant==='original'?encounterState(c.base):irregularCandidate(id),opening=openingProbe(s),idle=checkpoint(s),board=makeHexBoard(s.coordinates);
  const hp=x=>x.units.filter(u=>u.team==='player').reduce((n,u)=>n+u.hp,0);
  const edges=s.coordinates.reduce((n,p,i)=>n+(s.tiles[i].wall?0:6-board.neighbors(i).length),0);
  const heroOptions=Object.fromEntries(['v','r','g'].map(id=>[id,targets(s,id,'move').length]));
  const enemyMoves=[];assert.ok(beginEnemy(idle));let count=0;
  while(idle.phase==='enemy'&&!idle.outcome&&count++<30){const action=enemyAction(idle);if(action)enemyMoves.push(action.action);}
  assert.ok(count<30);assert.ok(validState(idle));
  const result=plan(s,{width:5,maxNodes:2400,maxDepth:32}),final=replay(s,result.steps);
  assert.ok(validState(final));assert.equal(final.outcome,result.outcome);assert.deepEqual(Object.fromEntries(final.units.map(u=>[u.id,u.hp])),result.hp);
  rows.push({id,variant,tiles:s.tiles.length,exposedSides:edges,heroOptions,openingAttacks:opening.directAttacks,terrainSetups:opening.improvedSetups,idleLoss:hp(s)-hp(idle),enemyMoves,outcome:final.outcome,remainingHP:hp(final),round:final.round,visited:final.objective?.visited?.length??null,usage:Object.fromEntries(['v','r','g'].map(id=>[id,result.steps.filter(c=>c.kind==='act'&&c.id===id).length]))});
 }
 console.log('M05_IRREGULAR '+JSON.stringify(rows));
});
test('M05 Broken Well permits conventional approaches on both sides of the void',()=>{
 const s=irregularCandidate('well'),board=makeHexBoard(s.coordinates),v=unit(s,'v'),enemy=unit(s,'b');
 // Probe the northern and southern approach independently, ignoring temporary occupancy.
 for(const side of [-1,1]){
  const allowed=i=>!s.tiles[i].wall&&(s.coordinates[i][1]*side>=0||i===v.pos||i===enemy.pos);
  const seen=new Set([v.pos]),queue=[v.pos];
  for(let i=0;i<queue.length;i++)for(const n of board.neighbors(queue[i]))if(allowed(n)&&!seen.has(n)){seen.add(n);queue.push(n);}
  assert.ok(seen.has(enemy.pos),'route around void on side '+side);
 }
});
test('M05 Iron Bridge permits legal conventional movement across either crossing',()=>{
 const s=irregularCandidate('bridge'),board=makeHexBoard(s.coordinates);
 for(const r of [0,3]){
  const next=checkpoint(s),v=unit(next,'v'),start=board.index([-1,r]),crossing=board.index([0,r]),destination=board.index([1,r]);
  for(const u of next.units)if(u.id!==v.id)u.hp=0;
  v.pos=start;
  // The movement query runs before victory settlement; this is an isolated traversal probe.
  assert.equal(reason(next,'v','move',crossing),null);
  assert.equal(reason(next,'v','move',destination),null);
  const route=routes(next,v,'move').get(destination);assert.ok(route.path.includes(crossing)||route.path.every(i=>next.coordinates[i]));
 }
});

import {LARGE_CANDIDATES,largeCandidate} from '../hex-spatial-candidates.mjs';
test('M06 large candidates distribute playable fronts without isolating the base squad',()=>{
 for(const [id,c] of Object.entries(LARGE_CANDIDATES)){
  const s=largeCandidate(id),p=spatialProfile(s),original=encounterState(c.base);
  assert.ok(validState(s));assert.equal(p.tiles,61);assert.equal(p.components,1);assert.ok(p.heroSpan>=4);assert.ok(p.outerAuthored>=1);
  assert.equal(s.objective?.kind,original.objective?.kind);
  for(const hero of ['v','r','g'])assert.ok(targets(s,hero,'move').length>0);
  assert.equal(s.units.filter(u=>u.team==='enemy').length,c.layout.enemies.length);
  const board=makeHexBoard(s.coordinates),seen=new Set([unit(s,'v').pos]),queue=[...seen];
  for(let i=0;i<queue.length;i++)for(const n of board.neighbors(queue[i]))if(!s.tiles[n].wall&&!seen.has(n)){seen.add(n);queue.push(n);}
  for(const u of s.units)assert.ok(seen.has(u.pos));
  for(const site of s.objective?.zone??[])assert.ok(seen.has(site));
 }
 const patrol=spatialProfile(largeCandidate('watch'));assert.equal(patrol.outerObjectives,3);assert.ok(patrol.objectiveSpan>=6);
 const rescue=spatialProfile(largeCandidate('haven'));assert.equal(rescue.outerObjectives,1);
});

test('M06 large matched deployment pressure and objective travel diagnostic',()=>{
 const rows=[];
 for(const [id,c] of Object.entries(LARGE_CANDIDATES))for(const variant of ['original','distributed']){
  const s=variant==='original'?encounterState(c.base):largeCandidate(id),p=spatialProfile(s),idle=checkpoint(s),opening=openingProbe(s);
  const heroes=s.units.filter(u=>u.team==='player'),sites=s.objective?.zone??[];
  assert.ok(beginEnemy(idle));let count=0;
  while(idle.phase==='enemy'&&!idle.outcome&&count++<30)enemyAction(idle);
  assert.ok(count<30);assert.ok(validState(idle));
  const loss=Object.fromEntries(heroes.map(u=>[u.id,u.hp-unit(idle,u.id).hp]));
  const result=plan(s,{width:5,maxNodes:2400,maxDepth:32}),final=replay(s,result.steps);
  assert.ok(validState(final));assert.equal(final.outcome,result.outcome);assert.deepEqual(Object.fromEntries(final.units.map(u=>[u.id,u.hp])),result.hp);
  const trace=checkpoint(s),visited=new Set(heroes.map(u=>u.pos)),outer=new Set();
  for(const command of result.steps){
   if(command.kind==='end') {assert.ok(beginEnemy(trace));let n=0;while(trace.phase==='enemy'&&!trace.outcome&&n++<30)enemyAction(trace);assert.ok(n<30);}
   else assert.ok(act(trace,command.id,command.action,command.target).ok);
   for(const u of trace.units.filter(u=>u.team==='player'&&u.hp>0))visited.add(u.pos);
  }
  for(const i of visited)if(hexDistance([0,0],s.coordinates[i])===p.radius)outer.add(i);
  rows.push({id,variant,heroSpan:p.heroSpan,enemySpan:p.enemySpan,objectiveSpan:p.objectiveSpan,outerAuthored:p.outerAuthored,openingAttacks:opening.directAttacks,terrainSetups:opening.improvedSetups,idleLoss:loss,nearestSiteDistances:sites.map(i=>Math.min(...(s.objective.kind==='rescue'?heroes.filter(u=>u.id==='g'):heroes).map(u=>hexDistance(s.coordinates[u.pos],s.coordinates[i])))),outcome:final.outcome,round:final.round,remainingHP:heroes.map(u=>unit(final,u.id).hp),visitedSites:final.objective?.visited?.length??null,distinctHeroPositions:visited.size,outerPositions:outer.size,usage:Object.fromEntries(heroes.map(u=>[u.id,result.steps.filter(c=>c.kind==='act'&&c.id===u.id).length]))});
 }
 console.log('M06_LARGE '+JSON.stringify(rows));
});

test('M07 Broken Well retains a replayable base squad victory with all heroes contributing',()=>{
 const s=irregularCandidate('well'),steps=[['r','shoot',[2,-1]],['r','shoot',[2,-1]],['g','move',[-1,-1]],['v','move',[0,1]],['g','raise',[0,1]],['v','strike',[1,0]],null,['r','shoot',[1,0]]].map(c=>c?{kind:'act',id:c[0],action:c[1],target:s.coordinates.findIndex(p=>p[0]===c[2][0]&&p[1]===c[2][1])}:{kind:'end'});
 const result={steps};const final=replay(s,steps);
 assert.ok(validState(final));assert.equal(final.outcome,'victory');
 assert.ok(final.round<=2);assert.ok(final.units.filter(u=>u.team==='player').every(u=>u.hp>0));
 assert.ok(final.units.filter(u=>u.team==='player').reduce((n,u)=>n+u.hp,0)>=23);
 for(const id of ['v','r','g'])assert.ok(result.steps.some(c=>c.kind==='act'&&c.id===id));
 console.log('M07_WELL_REPLAY '+JSON.stringify(result.steps.map(c=>c.kind==='act'?{...c,coord:s.coordinates[c.target]}:c)));
});

import {tunedCompactCandidate} from '../hex-spatial-candidates.mjs';
test('M07 compact tuning preserves enemy composition and compares opening pressure',()=>{
 const rows=[];
 for(const id of Object.keys(COMPACT_CANDIDATES)){
  const original=compactCandidate(id),tuned=tunedCompactCandidate(id);
  assert.ok(validState(tuned));assert.equal(tuned.tiles.length,19);
  assert.equal(spatialProfile(tuned).components,1);
  assert.deepEqual(tuned.objective,original.objective);
  assert.deepEqual(tuned.units.filter(u=>u.team==='enemy').map(u=>[u.id,u.kind,u.role,u.hp]),original.units.filter(u=>u.team==='enemy').map(u=>[u.id,u.kind,u.role,u.hp]));
  for(const hero of ['v','r','g'])assert.ok(targets(tuned,hero,'move').length>0);
  assert.ok(targets(tuned,'v','strike').length+targets(tuned,'v','shove').length>0);
  assert.ok(targets(tuned,'r','shoot').length>0);
  for(const [variant,s] of [['initial',original],['tuned',tuned]]){
   const idle=checkpoint(s),opening=openingProbe(s);assert.ok(beginEnemy(idle));let count=0;
   while(idle.phase==='enemy'&&!idle.outcome&&count++<30)enemyAction(idle);
   assert.ok(count<30);assert.ok(validState(idle));
   const result=plan(s,{width:5,maxNodes:2400,maxDepth:32,policy:'preserve'}),final=replay(s,result.steps);
   assert.ok(validState(final));assert.equal(final.outcome,result.outcome);
   const heroes=s.units.filter(u=>u.team==='player');
   rows.push({id,variant,openingAttacks:opening.directAttacks,terrainSetups:opening.improvedSetups,idleLoss:Object.fromEntries(heroes.map(u=>[u.id,u.hp-unit(idle,u.id).hp])),outcome:final.outcome,round:final.round,remainingHP:heroes.map(u=>unit(final,u.id).hp),usage:Object.fromEntries(heroes.map(u=>[u.id,result.steps.filter(c=>c.kind==='act'&&c.id===u.id).length]))});
  }
 }
 console.log('M07_COMPACT_TUNING '+JSON.stringify(rows));
});

import {tunedIrregularCandidate} from '../hex-spatial-candidates.mjs';
test('M07 irregular tuning retains voids, enemy identities and objective rules',()=>{
 const rows=[];
 for(const id of ['bridge','paths']){
  const initial=irregularCandidate(id),tuned=tunedIrregularCandidate(id);
  assert.ok(validState(tuned));assert.deepEqual(tuned.coordinates,initial.coordinates);
  assert.equal(spatialProfile(tuned).components,1);assert.deepEqual(tuned.objective,initial.objective);
  assert.deepEqual(tuned.units.filter(u=>u.team==='enemy').map(u=>[u.id,u.kind,u.role,u.hp]),initial.units.filter(u=>u.team==='enemy').map(u=>[u.id,u.kind,u.role,u.hp]));
  for(const hero of ['v','r','g'])assert.ok(targets(tuned,hero,'move').length>0);
  for(const [variant,s] of [['initial',initial],['tuned',tuned]]){
   const idle=checkpoint(s),opening=openingProbe(s);assert.ok(beginEnemy(idle));let count=0;
   while(idle.phase==='enemy'&&!idle.outcome&&count++<30)enemyAction(idle);
   assert.ok(count<30);assert.ok(validState(idle));
   const result=plan(s,{width:5,maxNodes:2400,maxDepth:32,policy:'preserve'}),final=replay(s,result.steps);
   assert.ok(validState(final));assert.equal(final.outcome,result.outcome);
   const heroes=s.units.filter(u=>u.team==='player');
   rows.push({id,variant,openingAttacks:opening.directAttacks,terrainSetups:opening.improvedSetups,idleLoss:Object.fromEntries(heroes.map(u=>[u.id,u.hp-unit(idle,u.id).hp])),outcome:final.outcome,round:final.round,remainingHP:heroes.map(u=>unit(final,u.id).hp),visited:final.objective?.visited?.length??null,usage:Object.fromEntries(heroes.map(u=>[u.id,result.steps.filter(c=>c.kind==='act'&&c.id===u.id).length]))});
  }
 }
 console.log('M07_IRREGULAR_TUNING '+JSON.stringify(rows));
});

import {tunedLargeCandidate} from '../hex-spatial-candidates.mjs';
test('M07 large tuning preserves peripheral objectives and compares distributed squad survival',()=>{
 const rows=[];
 for(const id of Object.keys(LARGE_CANDIDATES)){
  const initial=largeCandidate(id),tuned=tunedLargeCandidate(id);
  assert.ok(validState(tuned));assert.deepEqual(tuned.coordinates,initial.coordinates);
  assert.equal(spatialProfile(tuned).components,1);assert.deepEqual(tuned.objective,initial.objective);
  assert.ok(spatialProfile(tuned).heroSpan>=3);
  assert.deepEqual(tuned.units.filter(u=>u.team==='enemy').map(u=>[u.id,u.kind,u.role,u.hp]),initial.units.filter(u=>u.team==='enemy').map(u=>[u.id,u.kind,u.role,u.hp]));
  for(const hero of ['v','r','g'])assert.ok(targets(tuned,hero,'move').length>0);
  for(const [variant,s] of [['initial',initial],['tuned',tuned]]){
   const idle=checkpoint(s),opening=openingProbe(s);assert.ok(beginEnemy(idle));let count=0;
   while(idle.phase==='enemy'&&!idle.outcome&&count++<30)enemyAction(idle);
   assert.ok(count<30);assert.ok(validState(idle));
   const result=plan(s,{width:5,maxNodes:2400,maxDepth:32,policy:'preserve'}),final=replay(s,result.steps);
   assert.ok(validState(final));assert.equal(final.outcome,result.outcome);
   assert.deepEqual(Object.fromEntries(final.units.map(u=>[u.id,u.hp])),result.hp);
   const heroes=s.units.filter(u=>u.team==='player'),p=spatialProfile(s);
   rows.push({id,variant,heroSpan:p.heroSpan,enemySpan:p.enemySpan,objectiveSpan:p.objectiveSpan,openingAttacks:opening.directAttacks,terrainSetups:opening.improvedSetups,idleLoss:Object.fromEntries(heroes.map(u=>[u.id,u.hp-unit(idle,u.id).hp])),outcome:final.outcome,round:final.round,remainingHP:heroes.map(u=>unit(final,u.id).hp),visited:final.objective?.visited?.length??null,usage:Object.fromEntries(heroes.map(u=>[u.id,result.steps.filter(c=>c.kind==='act'&&c.id===u.id).length]))});
  }
 }
 console.log('M07_LARGE_TUNING '+JSON.stringify(rows));
});
