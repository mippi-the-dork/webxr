import test from 'node:test';
import assert from 'node:assert/strict';
import {createAccomplishments,encounterAccomplishments,ACCOMPLISHMENTS} from '../mastery.mjs';
import {battleFor,newExpedition} from '../expedition.mjs';
import {forecastPhase} from '../presentation.mjs';
import {fresh,buildFixture,unit,key,copy,act,fixture,alive,targets,previewAction,endRound} from '../sim.mjs';
function step(t,s,id,a,p){const before=copy(s);s.events=[];assert.ok(act(s,id,a,p).ok);const snapshot=copy(s);const result=t.action(before,s,id,a,p,s.events);assert.deepEqual(s,snapshot);return result;}
test('Oracle elevation counter is recognized once without altering the board',()=>{const s=buildFixture('oraclecounter'),t=createAccomplishments();assert.ok(step(t,s,'g','raise',unit(s,'r').pos).some(x=>x.id==='height'));assert.ok(t.list().some(x=>x.id==='height'));t.reset();assert.deepEqual(t.list(),[]);});
test('Solo terrain and attack do not count as allied cooperation',()=>{const s=buildFixture('stonecombo'),t=createAccomplishments();step(t,s,'g','raise',unit(s,'g').pos);step(t,s,'g','pebble',key(4,3));assert.ok(!t.list().some(x=>x.id==='combination'));});
test('A real elevation bonus created by another hero qualifies as cooperation',()=>{const s=buildFixture('oraclecounter'),t=createAccomplishments();s.modifiers=['highground'];const p=unit(s,'m').pos;s.tiles[p].h=1;s.tiles[unit(s,'r').pos].h=1;step(t,s,'g','raise',unit(s,'r').pos);step(t,s,'r','shoot',p);assert.ok(t.list().some(x=>x.id==='combination'));});
test('Objective recognition requires victory and all three surviving heroes',()=>{const t=createAccomplishments(),s=buildFixture('gatehold');assert.deepEqual(t.outcome(s),[]);s.outcome='victory';assert.equal(t.outcome(s)[0].id,'objective');assert.deepEqual(t.outcome(s),[]);t.reset();unit(s,'g').hp=0;assert.deepEqual(t.outcome(s),[]);});
test('Environmental recognition uses a real downhill shove',()=>{
 const t=createAccomplishments(),s=fixture('ledge'),p=unit(s,'b').pos;
 assert.ok(previewAction(s,'v','shove',p).impacts.some(e=>e.type==='fall'));
 assert.ok(step(t,s,'v','shove',p).some(x=>x.id==='environment'));
});
test('Gate Watch terrain can reduce actual deterministic forecast damage',()=>{
 const s=battleFor('defend',newExpedition(1,14).hp,[],14),t=createAccomplishments();
 const damage=s=>forecastPhase(s).damage.reduce((n,e)=>n+e.amount,0);
 const initial=damage(s);assert.ok(step(t,s,'g','raise',30).some(x=>x.id==='protection'));assert.ok(damage(s)<initial);
});
test('Irrelevant terrain changes and phase boundaries do not establish allied synergy',()=>{
 const s=buildFixture('oraclecounter'),t=createAccomplishments();s.modifiers=['highground'];const p=unit(s,'m').pos;s.tiles[p].h=1;s.tiles[unit(s,'r').pos].h=1;
 step(t,s,'g','raise',unit(s,'r').pos);t.boundary();step(t,s,'r','shoot',p);assert.ok(!t.list().some(x=>x.id==='combination'));
});
test('Displacing or eliminating an adjacent Warden supporter is recognized from actual board changes',()=>{
 const s=battleFor('warden',newExpedition(1,14).hp,[],14),t=createAccomplishments();
 const w=alive(s).find(u=>u.role==='warden'),other=alive(s).find(u=>u.team==='enemy'&&u.id!==w.id&&Math.abs(u.pos%7-w.pos%7)+Math.abs(Math.floor(u.pos/7)-Math.floor(w.pos/7))===1);
 assert.ok(other);const ranger=unit(s,'r');other.hp=1;
 const p=Array.from({length:49},(_,i)=>i).find(i=>!s.tiles[i].wall&&!alive(s).some(u=>u.pos===i)&&(()=>{const a=copy(s);unit(a,'r').pos=i;return previewAction(a,'r','shoot',other.pos).targetDamage>0})());
 assert.notEqual(p,undefined);ranger.pos=p;assert.ok(step(t,s,'r','shoot',other.pos).some(x=>x.id==='formation'));
});

test('Every first-act contract has valid optional accomplishment opportunities',()=>{
 for(const node of ['ridge','defend','capture','escort','survive','ford','watchtower','orchard','spillway','warden','oracle','titan']){
  const result=encounterAccomplishments(node);assert.ok(result.opportunities.length>=2,node);
  for(const e of result.opportunities)assert.equal(e.label,ACCOMPLISHMENTS[e.id]);
 }
});
test('Alternative evidence is retained and earned opportunities are not repeated',()=>{
 const earned=[{id:'formation',label:ACCOMPLISHMENTS.formation},{id:'objective',label:ACCOMPLISHMENTS.objective}];
 const before=copy(earned),result=encounterAccomplishments('warden',earned);
 assert.equal(result.observed.length,2);assert.equal(result.observed[0].relevant,true);assert.equal(result.observed[1].relevant,false);
 assert.ok(!result.opportunities.some(e=>e.id==='formation'));assert.deepEqual(earned,before);
 assert.deepEqual(encounterAccomplishments('unknown',earned).opportunities,[]);
});
