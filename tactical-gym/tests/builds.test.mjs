import test from 'node:test';
import assert from 'node:assert/strict';
import {buildFixture,BUILD_FIXTURES,fresh,unit,key,act,reason,previewAction,copy,validSave,unitActions,guardActive,beginEnemy,enemyAction,endRound,orient,targets} from '../sim.mjs';
const hp=(s,id)=>unit(s,id).hp;
const p=(s,id)=>unit(s,id).pos;
const execute=(s,id,a,t)=>{
 const before=copy(s),preview=previewAction(s,id,a,t);assert.ok(preview.ok,preview.error);assert.deepEqual(s,before);
 s.events=[];assert.ok(act(s,id,a,t).ok);assert.deepEqual(preview.impacts,s.events.filter(e=>e.type!=='action'));return preview;
};
test('all behavior fixtures are valid and previews exactly match every legal action',()=>{
 for(const n of Object.keys(BUILD_FIXTURES)){
  const s=buildFixture(n);assert.ok(validSave(s));
  for(const u of s.units.filter(u=>u.hp&&u.team==='player'))for(const a of unitActions(s,u.id))for(const t of targets(s,u.id,a))execute(copy(s),u.id,a,t);
 }
});
test('Aftershock affects adjacent enemies at landing height, even after lethal fall, not allies',()=>{
 const s=buildFixture('aftershock');unit(s,'b').hp=3;
 const prev=execute(s,'v','shove',p(s,'b'));assert.equal(hp(s,'b'),0);assert.equal(hp(s,'m'),4);assert.equal(hp(s,'b2'),9);assert.equal(hp(s,'r'),8);assert.match(prev.summary,/Aftershock/);
});
test('Aftershock does not trigger on collision or level displacement',()=>{
 for(const block of ['wall','level']){
  const s=buildFixture('aftershock'),t=s.tiles[key(3,3)];if(block==='wall')t.wall=true;else t.h=1;
  const prev=execute(s,'v','shove',p(s,'b'));assert.equal(hp(s,'m'),6);assert.doesNotMatch(prev.summary,/Aftershock/);
 }
});
test('Ricochet passes through the first target even when lethal, respects shields',()=>{
 const s=buildFixture('ricochet');unit(s,'b').hp=1;
 const prev=execute(s,'r','shoot',p(s,'b'));assert.equal(hp(s,'b'),0);assert.equal(hp(s,'m'),4);assert.equal(prev.targetDamage,1);assert.match(prev.summary,/Ricochet/);
 const t=buildFixture('ricochet');Object.assign(unit(t,'b2'),{hp:9,pos:key(4,3),face:3});execute(t,'r','shoot',p(t,'b'));assert.equal(hp(t,'b2'),9);assert.equal(hp(t,'m'),6);
});
test('Ricochet stops on ally, terrain, or unaligned target',()=>{
 for(const block of ['ally','wall','height','unaligned']){
  const s=buildFixture('ricochet');if(block==='ally')unit(s,'g').pos=key(4,3);if(block==='wall')s.tiles[key(4,3)].wall=true;if(block==='height')s.tiles[key(4,3)].h=2;if(block==='unaligned')unit(s,'m').pos=key(5,2);
  const prev=execute(s,'r','shoot',p(s,'b'));assert.equal(hp(s,'m'),6);assert.doesNotMatch(prev.summary,/Ricochet/);
 }
});
test('Fault Line lowers and raises both tiles, carrying their occupants',()=>{
 const s=buildFixture('fault'),a=key(2,3),b=key(2,2);unit(s,'r').pos=b;
 const prev=execute(s,'g','lower',a);assert.equal(s.tiles[a].h,1);assert.equal(s.tiles[b].h,1);assert.equal(p(s,'r'),b);assert.equal(s.stats.terrain,2);assert.match(prev.summary,/Fault Line/);
 execute(s,'g','raise',a);assert.equal(s.tiles[a].h,2);assert.equal(s.tiles[b].h,2);assert.equal(s.stats.terrain,4);
});
test('Fault Line does not invalidate a primary action when extension is blocked, at limit or off board',()=>{
 for(const block of ['wall','fixed','limit','edge']){
  const s=buildFixture('fault');let a=key(2,3),b=key(2,2);
  if(block==='wall')s.tiles[b].wall=true;if(block==='fixed')s.tiles[b].immutable=true;if(block==='limit')s.tiles[b].h=0;
  if(block==='edge'){unit(s,'g').pos=key(0,1);a=key(0,0);s.tiles[a].h=1;}
  const prev=execute(s,'g','lower',a);assert.equal(s.stats.terrain,1);assert.doesNotMatch(prev.summary,/Fault Line/);
 }
});
test('Fault Line self-cast extends in caster facing direction',()=>{
 const s=buildFixture('fault');orient(s,'g',1);const a=p(s,'g'),b=key(3,4);execute(s,'g','raise',a);assert.equal(s.tiles[a].h,1);assert.equal(s.tiles[b].h,1);
});
test('Guard is unlocked only for Vanguard and consumes on first direct enemy hit',()=>{
 const s=buildFixture('stance');assert.ok(!unitActions(fresh(),'v').includes('guard'));assert.ok(unitActions(s,'v').includes('guard'));assert.ok(!unitActions(s,'b').includes('guard'));assert.equal(reason(s,'v','guard',p(s,'b')),'Out of range');
 execute(s,'v','guard',p(s,'r'));assert.ok(guardActive(s,'r'));assert.equal(unit(s,'v').ap,1);assert.ok(validSave(JSON.parse(JSON.stringify(s))));
 beginEnemy(s);assert.ok(act(s,'b','strike',p(s,'r')).ok);assert.equal(hp(s,'r'),7);assert.equal(s.guard,null);
 assert.ok(act(s,'b','strike',p(s,'r')).ok);assert.equal(hp(s,'r'),4);
});
test('Guard expires next phase and suspends while separated; friendly shove is not mitigated',()=>{
 const s=buildFixture('stance');execute(s,'v','guard',p(s,'r'));execute(s,'r','move',key(4,4));assert.equal(guardActive(s,'r'),false);
 assert.ok(endRound(s));assert.equal(s.guard,null);
 const t=buildFixture('stance');act(t,'v','guard',p(t,'r'));act(t,'v','shove',p(t,'r'));assert.equal(hp(t,'r'),7);assert.equal(t.guard,'r');assert.equal(guardActive(t,'r'),false);
});
test('Guard expires unspent and invalid guard checkpoints are rejected',()=>{
 const s=buildFixture('stance');act(s,'v','guard',p(s,'r'));assert.ok(!validSave({...s,modifiers:[]}));assert.ok(!validSave({...s,guard:'b'}));assert.ok(!validSave({...s,modifiers:{}}));
 beginEnemy(s);for(const u of s.units.filter(u=>u.team==='enemy'))u.ap=0;enemyAction(s);assert.equal(s.phase,'player');assert.equal(s.guard,null);
});
