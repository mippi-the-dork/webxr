import test from 'node:test';
import assert from 'node:assert/strict';
import {forecastPhase,combatCues,LESSONS,lessonState} from '../presentation.mjs';
import {fresh,fixture,mission,copy,unit,key,act,beginEnemy,enemyAction,endRound,validSave} from '../sim.mjs';
import {labState} from '../lab.mjs';
test('conditional enemy forecast matches actual phase, preserves live state, including objectives and roles',()=>{
 for(const s of [fresh(),fixture('ledge'),fixture('build-stance'),mission('defend'),mission('escort'),mission('capture'),mission('survive'),labState('lane','formation')]){
  const before=copy(s),p=forecastPhase(s);assert.deepEqual(s,before);
  const t=copy(s);t.events=[];beginEnemy(t);const steps=[];
  while(t.phase==='enemy'&&!t.outcome){const r=enemyAction(t);if(r)steps.push([r.id,r.action]);}
  assert.deepEqual(p.steps.map(x=>[x.id,x.action]),steps);
  const dmg=s.units.filter(u=>u.team==='player'&&u.hp>unit(t,u.id).hp).map(u=>[u.id,u.hp-unit(t,u.id).hp]);
  assert.deepEqual(p.damage.map(d=>[d.id,d.amount]),dmg);assert.equal(p.outcome,t.outcome);
 }
 const s=fresh();beginEnemy(s);assert.equal(forecastPhase(s),null);
});
test('forecast responds to guard and positioning without consuming AP',()=>{
 const s=fixture('build-stance');const before=forecastPhase(s);assert.ok(act(s,'v','guard',unit(s,'r').pos).ok);
 const after=forecastPhase(s);assert.ok(after.damage.reduce((n,d)=>n+d.amount,0)<before.damage.reduce((n,d)=>n+d.amount,0));assert.equal(unit(s,'v').ap,1);
});
test('combat cues report shove, fall, changed height and damage at landing position',()=>{
 const s=fixture('ledge'),before=copy(s);s.events=[];act(s,'v','shove',unit(s,'b').pos);
 const p=combatCues(before,s,s.events);assert.equal(p.moves[0].id,'b');assert.equal(p.moves[0].to,key(4,4));assert.equal(p.moves[0].pushed,true);assert.equal(p.hits[0].amount,3);assert.deepEqual(before,fixture('ledge'));
 const t=fixture('ridge'),old=copy(t);t.events=[];act(t,'g','raise',unit(t,'r').pos);const c=combatCues(old,t,t.events);assert.equal(c.terrain.length,1);assert.equal(c.moves[0].id,'r');
});
test('projectile cue survives lethal hit and points to original target',()=>{
 const s=fixture('ridge');act(s,'g','raise',unit(s,'r').pos);act(s,'r','shoot',unit(s,'m').pos);const before=copy(s);s.events=[];act(s,'r','shoot',unit(s,'m').pos);
 const p=combatCues(before,s,s.events);assert.equal(p.shot.to,unit(before,'m').pos);assert.ok(p.hits[0].fallen);assert.equal(p.hits[0].amount,3);
});
test('all training lessons have short legal victory sequences and independent starting states',()=>{
 const traces=[[['v','move',key(2,4)],['v','strike',key(3,4)]],[['v','shove',key(3,4)]],[['g','raise',key(1,4)],['r','shoot',key(4,4)],['r','shoot',key(4,4)]]];
 for(const [i,l] of LESSONS.entries()){const s=lessonState(l.id);assert.ok(validSave(s));for(const step of traces[i])assert.ok(act(s,...step).ok);assert.equal(s.outcome,'victory');assert.equal(lessonState(l.id).outcome,null);}
});
