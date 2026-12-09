import test from 'node:test';
import assert from 'node:assert/strict';
import {LAB_MAPS,LAB_BUILDS,labConfig,labState,labSummary} from '../lab.mjs';
import {fresh,key,unit,copy,act,previewAction,beginEnemy,enemyAction,guardActive,validSave,unitName,reason,targets,unitActions} from '../sim.mjs';
import {newExpedition,validExpedition} from '../expedition.mjs';
const hp=(s,id)=>unit(s,id).hp;
const at=(s,id)=>unit(s,id).pos;
test('lab comparison holds maps, enemies, health and turn order constant across loadouts',()=>{
 for(const map of Object.keys(LAB_MAPS)){
  const base=labState(map,'base');
  for(const build of Object.keys(LAB_BUILDS)){
   const s=labState(map,build);assert.ok(validSave(s));assert.deepEqual(labConfig(s.encounter),{map,build});assert.deepEqual(s.modifiers,LAB_BUILDS[build].mods);
   assert.deepEqual({...s,encounter:base.encounter,modifiers:[]},base);
   assert.ok(labSummary(s));
  }
 }
 assert.equal(labConfig('ridge-crossing'),null);assert.throws(()=>labState('ridge','unknown'));
});
test('Fault Line and Aftershock combine to damage a third enemy on the same AP budget',()=>{
 const outcomes={};
 for(const [name,mods] of Object.entries({base:[],aftershock:['aftershock'],fault:['fault'],combined:['fault','aftershock']})){
  const s=labState('ridge','base');s.modifiers=mods;
  assert.ok(act(s,'g','lower',key(3,3)).ok);const before=copy(s);
  const p=previewAction(s,'v','shove',at(s,'b'));assert.deepEqual(s,before);
  assert.ok(act(s,'v','shove',at(s,'b')).ok);assert.equal(s.stats.actions,2);
  outcomes[name]=p.damage;
  if(name==='combined'){assert.equal(hp(s,'m'),4);assert.equal(hp(s,'b2'),4);assert.equal(hp(s,'b'),3);assert.equal(s.tiles[key(3,2)].h,1);}
 }
 assert.deepEqual(outcomes,{base:3,aftershock:5,fault:3,combined:7});
});
test('Protected firing line makes an aligned shot and guards against the Skirmisher reply',()=>{
 const base=labState('lane','base'),build=labState('lane','formation');
 for(const s of [base,build]){
  const t=at(s,'b');assert.ok(act(s,'r','shoot',t).ok);
  assert.equal(hp(s,'b'),0);assert.equal(hp(s,'m'),s===build?3:5);
  if(s===build){assert.ok(act(s,'v','guard',at(s,'r')).ok);assert.ok(guardActive(s,'r'));}
  beginEnemy(s);unit(s,'b').ap=0;
  assert.equal(enemyAction(s).action,'shoot');
  assert.equal(hp(s,'r'),s===build?7:5);
 }
});
test('Sentinel holds its current tile and attacks when adjacent; displacement changes its post',()=>{
 const s=labState('lane','base'),b=unit(s,'b');beginEnemy(s);const before=b.pos;
 assert.equal(enemyAction(s).action,'wait');assert.equal(b.pos,before);assert.equal(b.ap,0);
 const t=labState('lane','base');unit(t,'v').pos=key(2,3);const p=at(t,'b');assert.ok(act(t,'v','shove',p).ok);
 assert.equal(at(t,'b'),key(4,3));beginEnemy(t);assert.equal(enemyAction(t).action,'wait');assert.equal(at(t,'b'),key(4,3));
 const u=labState('lane','base');unit(u,'v').pos=key(2,3);beginEnemy(u);assert.equal(enemyAction(u).action,'strike');
});
test('Skirmisher makes a legal retreat to a firing lane when pressured and falls back to attacking if trapped',()=>{
 const s=labState('lane','base');unit(s,'v').pos=key(4,3);beginEnemy(s);unit(s,'b').ap=0;
 const moves=targets(s,'m','move');const before=copy(s),result=enemyAction(s);assert.equal(result.action,'move');assert.ok(moves.includes(at(s,'m')));assert.match(s.events.at(-1).message,/withdraws/);assert.equal(unit(s,'m').ap,1);
 const clone=copy(before);enemyAction(clone);assert.deepEqual(s,clone);
 assert.equal(enemyAction(s).action,'shoot');
 const t=labState('lane','base');unit(t,'v').pos=key(4,3);for(const i of [key(5,2),key(6,3),key(5,4)])t.tiles[i].wall=true;
 beginEnemy(t);unit(t,'b').ap=0;assert.equal(enemyAction(t).action,'shoot');
});
test('role metadata cannot change existing campaign or invalid unit kinds',()=>{
 const s=fresh();assert.equal(unitName(unit(s,'b')),'Bulwark');assert.equal(unit(s,'m').role,undefined);
 const t=labState('ridge','base');unit(t,'v').role='sentinel';assert.ok(!validSave(t));
 const r=newExpedition(4);unit(r.battle,'b').role='sentinel';assert.ok(!validExpedition(r));
});
test('all lab legal action previews match committed effects',()=>{
 for(const map of Object.keys(LAB_MAPS))for(const build of Object.keys(LAB_BUILDS)){
  const s=labState(map,build),before=copy(s);
  for(const u of s.units.filter(u=>u.team==='player'))for(const a of unitActions(s,u.id))for(const target of targets(s,u.id,a)){
   const p=previewAction(s,u.id,a,target),t=copy(s);t.events=[];assert.ok(act(t,u.id,a,target).ok);assert.deepEqual(p.impacts,t.events.filter(e=>e.type!=='action'));
  }
  assert.deepEqual(s,before);
 }
});
test('bounded planner discovers distinct openings and replays both intended builds to victory',async()=>{
 const {runLab}=await import('./lab-audit.mjs');
 for(const [map,build,expected] of [['ridge','control',['fault','aftershock']],['lane','formation',['ricochet','guard']]]){
  const control=runLab(map,'base'),r=runLab(map,build);
  assert.equal(r.outcome,'victory');assert.notEqual(r.opening,control.opening);assert.ok(r.hp>control.hp);
  for(const effect of expected)assert.ok(r[effect]>0,effect);
  const s=labState(map,build);for(const [id,a,t] of r.trace){
   if(id==='end'){beginEnemy(s);while(s.phase==='enemy'&&!s.outcome)enemyAction(s);}
   else assert.ok(act(s,id,a,t).ok);
  }
  assert.equal(s.outcome,'victory');assert.equal(s.units.filter(u=>u.team==='player').reduce((n,u)=>n+u.hp,0),r.hp);
 }
});
test('matched reward probe keeps the encounter branch identical',async()=>{
 const {matchedReward}=await import('./lab-audit.mjs');
 for(const branch of ['survive','branch']){
  const a=matchedReward(4,'recover',branch),b=matchedReward(4,'draft',branch);
  assert.equal(a.node,b.node);assert.equal(a.reward,'recover');assert.equal(b.reward,'aftershock');assert.notEqual(a.outcome,'timeout');assert.notEqual(b.outcome,'timeout');
 }
});
