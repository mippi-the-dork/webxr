import test from 'node:test';
import assert from 'node:assert/strict';
import {MISSIONS,mission,fresh,unit,key,alive,act,copy,previewAction,targets,beginEnemy,enemyAction,endRound,validSave,objectiveStatus,undoMove,CLASSES} from '../sim.mjs';
const eliminate=s=>s.units.filter(u=>u.team==='enemy').forEach(u=>u.hp=0);
const complete=s=>endRound(s);
test('mission validation and legacy checkpoint compatibility',()=>{
 for(const name of Object.keys(MISSIONS)){const s=mission(name);assert.ok(validSave(s));assert.equal(objectiveStatus(s).name,MISSIONS[name].name);assert.ok(s.objective.zone.every(p=>!s.tiles[p].wall));}
 const s=mission('escort');s.objective.escort='missing';assert.equal(validSave(s),false);assert.ok(validSave(fresh()));
});
test('gate breach loses immediately even with the entire squad alive',()=>{
 const s=mission('defend'),gate=s.objective.zone[0];unit(s,'b').pos=key(3,5);unit(s,'v').pos=key(2,5);unit(s,'g').pos=key(0,6);
 assert.ok(beginEnemy(s));assert.equal(enemyAction(s).action,'move');assert.equal(unit(s,'b').pos,gate);assert.equal(s.outcome,'defeat');assert.equal(s.resultReason,'Gate breached');assert.equal(alive(s).filter(u=>u.team==='player').length,3);
});
test('defend and survive require three complete enemy phases even with no enemies',()=>{
 for(const kind of ['defend','survive']){const s=mission(kind);eliminate(s);assert.ok(act(s,'v','move',targets(s,'v','move')[0]).ok);assert.equal(s.outcome,null);complete(s);assert.equal(s.outcome,null);complete(s);assert.equal(s.outcome,null);complete(s);assert.equal(s.outcome,'victory');assert.match(objectiveStatus(s).progress,/3\/3/);assert.equal(beginEnemy(s),false);}
});
test('capture counts only enemy-phase completion and interrupted control resets the streak',()=>{
 const s=mission('capture');eliminate(s);unit(s,'v').pos=s.objective.zone[0];assert.equal(s.objective.held,0);complete(s);assert.equal(s.objective.held,1);unit(s,'v').pos=key(2,4);complete(s);assert.equal(s.objective.held,0);unit(s,'v').pos=s.objective.zone[1];complete(s);assert.equal(s.objective.held,1);complete(s);assert.equal(s.outcome,'victory');assert.equal(s.objective.held,2);
});
test('capture remains contested with both teams present, even after player phase',()=>{
 const s=mission('capture');unit(s,'v').pos=s.objective.zone[0];unit(s,'b').pos=s.objective.zone[1];unit(s,'m').hp=0;assert.match(objectiveStatus(s).progress,/Contested/);assert.ok(beginEnemy(s));unit(s,'b').ap=0;enemyAction(s);assert.equal(s.objective.held,0);assert.equal(s.outcome,null);
});
test('capture deadline and escort deadline are distinct failure states',()=>{
 for(const kind of ['capture','escort']){const s=mission(kind);eliminate(s);for(let i=0;i<s.objective.limit;i++)complete(s);assert.equal(s.outcome,'defeat');assert.equal(s.resultReason,'Objective deadline expired');}
});
test('escort arrival is immediate, previews are pure, and finishing move cannot undo',()=>{
 const s=mission('escort');eliminate(s);const goal=s.objective.zone[0];unit(s,'g').pos=key(5,2);
 const before=copy(s);const p=previewAction(s,'g','move',goal);assert.match(p.summary,/Courier reached the exit/);assert.deepEqual(s,before);assert.ok(act(s,'g','move',goal).ok);assert.equal(s.outcome,'victory');assert.equal(undoMove(s),false);
});
test('only courier arrival wins escort, and courier death loses regardless of remaining squad',()=>{
 const s=mission('escort'),goal=s.objective.zone[0];unit(s,'r').pos=key(5,2);assert.ok(act(s,'r','move',goal).ok);assert.equal(s.outcome,null);unit(s,'g').hp=3;unit(s,'b').pos=key(3,6);assert.ok(beginEnemy(s));enemyAction(s);assert.equal(s.outcome,'defeat');assert.equal(s.resultReason,'Courier defeated');
});
test('objective movement undo restores position without incrementing hold',()=>{
 const s=mission('capture'),before=copy(s);assert.ok(act(s,'v','move',s.objective.zone[0]).ok);assert.equal(s.objective.held,0);assert.ok(undoMove(s));assert.deepEqual(s,before);
});
const routes={
 defend:[['r','reposition',45],['end'],['v','shove',31],['v','shove',39],['r','shoot',46],['r','shoot',46],['end'],['g','move',45],['v','shove',39],['v','strike',31],['end']],
 capture:[['v','move',24],['v','shove',25],['r','shoot',26],['r','shoot',26],['end'],['v','shove',25],['r','shoot',26],['r','shoot',18],['end'],['v','shove',25],['end'],['end']],
 escort:[['g','lower',24],['g','move',25],['v','move',32],['r','move',24],['end'],['r','reposition',39],['g','move',10],['g','move',12]],
 survive:[['r','shoot',18],['r','shoot',18],['v','move',26],['end'],['r','shoot',25],['r','shoot',25],['v','shove',25],['v','shove',19],['end'],['r','shoot',25],['end']]
};
for(const [name,route] of Object.entries(routes))test(name+' has a deterministic full winning sequence',()=>{
 const s=mission(name);
 for(const [id,a,p] of route){assert.equal(s.outcome,null);assert.ok(id==='end'?complete(s):act(s,id,a,p).ok,JSON.stringify([id,a,p]));assert.ok(validSave(s));}
 assert.equal(s.outcome,'victory');assert.ok(s.round<=s.objective.limit);
 if(name==='escort')assert.equal(s.stats.terrain,1);
});
test('randomized objective commands preserve invariants and finish by the deadline',()=>{
 let seed=32;const rand=n=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)%n;
 for(const name of Object.keys(MISSIONS))for(let i=0;i<20;i++){
  const s=mission(name);
  while(!s.outcome){
   for(let a=0;a<6&&!s.outcome;a++){const us=alive(s).filter(u=>u.team==='player'&&u.ap>0);if(!us.length)break;const u=us[rand(us.length)],as=CLASSES[u.kind].actions.filter(a=>targets(s,u.id,a).length);if(!as.length)continue;const action=as[rand(as.length)],ps=targets(s,u.id,action);const p=ps[rand(ps.length)],snap=copy(s);assert.ok(previewAction(s,u.id,action,p).ok);assert.deepEqual(s,snap);assert.ok(act(s,u.id,action,p).ok);assert.ok(validSave(s));}
   if(!s.outcome)complete(s);assert.ok(validSave(s));assert.ok(s.round<=s.objective.limit);
  }
 }
});
