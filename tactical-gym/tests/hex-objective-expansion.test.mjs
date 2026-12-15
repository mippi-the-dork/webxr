import test from 'node:test';import assert from 'node:assert/strict';import {encounterState,objectiveInfo} from '../hex-encounters.mjs';import {act,unit,targets,validState,endRound,beginEnemy,enemyAction} from '../hex-combat.mjs';
test('terrain objectives resolve through actual legal terrain actions',()=>{for(const [node,action] of [['foundation','lower'],['earthenwall','raise']]){const s=encounterState(node,null,[],5);assert.ok(validState(s));for(const p of s.objective.zone){assert.ok(targets(s,'g',action).includes(p));assert.ok(act(s,'g',action,p).ok);}assert.equal(s.outcome,'victory');}});
test('new objectives are valid and expose progress',()=>{for(const id of ['lostcourier','waystones','riftbridge','riftfoundation']){const s=encounterState(id);assert.ok(validState(s));assert.ok(objectiveInfo(s).progress);}});

test('modern terrain objectives require additional legal manipulation',()=>{for(const [node,action] of [['foundation','lower'],['earthenwall','raise']]){const s=encounterState(node,null,['tempo-g'],6);assert.ok(validState(s));let count=0;for(const p of s.objective.zone){while(action==='lower'?s.tiles[p].h>s.objective.height:s.tiles[p].h<s.objective.height){assert.ok(targets(s,'g',action).includes(p));assert.ok(act(s,'g',action,p).ok);count++;if(count<3)assert.equal(s.outcome,null);}}assert.equal(count,3);assert.equal(s.outcome,'victory');}});


// S05-D4: isolate objective predicates on current authored layouts.
// Controlled placements and spent enemy AP are fixture setup, not a proposed
// solution or evidence that the full encounter is easy.
function objectiveFixture(id){return encounterState(id,null,[],10);}
function phaseWithoutAttacks(s){assert.ok(beginEnemy(s));for(const u of s.units)if(u.team==='enemy')u.ap=0;enemyAction(s);}
function relocate(s,u,p){const other=s.units.find(w=>w.hp>0&&w.id!==u.id&&w.pos===p);if(other){const free=s.tiles.findIndex((t,i)=>!t.wall&&!s.objective.zone.includes(i)&&!s.units.some(w=>w.hp>0&&w.pos===i));assert.ok(free>=0);other.pos=free;}u.pos=p;}
function trigger(s){const v=unit(s,'v');const p=targets(s,'v','move')[0];assert.notEqual(p,undefined);assert.ok(act(s,'v','move',p).ok);}
test('patrol preserves visits after departure and requires every marked site',()=>{
 const s=objectiveFixture('waystones'),v=unit(s,'v');
 for(const [i,p] of s.objective.zone.entries()){
  relocate(s,v,p);assert.ok(validState(s));phaseWithoutAttacks(s);
  assert.ok(s.objective.visited.includes(p));
  if(i<s.objective.zone.length-1)assert.equal(s.outcome,null);
 }
 assert.equal(s.outcome,'victory');
 assert.ok(s.units.some(u=>u.team==='enemy'&&u.hp>0));
});
test('dominion requires simultaneous occupation and two consecutive phases',()=>{
 const s=objectiveFixture('dualward'),v=unit(s,'v'),r=unit(s,'r'),[a,b]=s.objective.zone;
 relocate(s,v,a);phaseWithoutAttacks(s);assert.equal(s.objective.held,0);
 relocate(s,r,b);phaseWithoutAttacks(s);assert.equal(s.objective.held,1);assert.equal(s.outcome,null);
 phaseWithoutAttacks(s);assert.equal(s.outcome,'victory');
 assert.ok(s.units.some(u=>u.team==='enemy'&&u.hp>0));
});
test('extraction requires every surviving hero, not every original hero',()=>{
 const s=objectiveFixture('extraction'),[a,b,c]=s.objective.zone;
 relocate(s,unit(s,'r'),a);relocate(s,unit(s,'g'),b);
 const v=unit(s,'v');trigger(s);assert.equal(s.outcome,null);
 v.hp=0;v.ap=0;
 // Move a survivor within the extraction zone to evaluate completion.
 const r=unit(s,'r');assert.ok(targets(s,'r','reposition').includes(c));assert.ok(act(s,'r','reposition',c).ok);
 assert.equal(s.outcome,'victory');assert.ok(s.units.some(u=>u.team==='enemy'&&u.hp>0));
});
test('rescue requires both living courier arrival and enemy elimination',()=>{
 const s=objectiveFixture('lostcourier'),g=unit(s,'g'),exit=s.objective.zone[0];
 relocate(s,g,exit);trigger(s);assert.equal(s.outcome,null);
 for(const u of s.units)if(u.team==='enemy'){u.hp=0;u.ap=0;}
 trigger(s);assert.equal(s.outcome,'victory');
 const failed=objectiveFixture('lostcourier');unit(failed,'g').hp=0;trigger(failed);assert.equal(failed.outcome,'defeat');
});
test('priority target elimination completes the objective with other enemies alive',()=>{
 const s=objectiveFixture('headhunter'),foe=unit(s,s.objective.target);
 const v=unit(s,'v');
 // Use a legal adjacent attack position selected by the engine.
 let found=false;
 for(let i=0;i<s.tiles.length;i++){if(s.tiles[i].wall||s.units.some(u=>u.id!==v.id&&u.hp>0&&u.pos===i))continue;v.pos=i;if(targets(s,'v','strike').includes(foe.pos)){found=true;break;}}
 assert.ok(found);foe.hp=1;assert.ok(act(s,'v','strike',foe.pos).ok);assert.equal(s.outcome,'victory');assert.ok(s.units.some(u=>u.team==='enemy'&&u.hp>0));
});
