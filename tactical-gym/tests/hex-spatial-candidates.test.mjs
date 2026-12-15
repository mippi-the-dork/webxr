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
