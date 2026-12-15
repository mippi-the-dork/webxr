import test from 'node:test';
import assert from 'node:assert/strict';
import {lessonState,LESSONS} from '../hex-training.mjs';
import {act,unit,validState,targets,endRound} from '../hex-combat.mjs';
const at=(s,q,r)=>s.coordinates.findIndex(c=>c[0]===q&&c[1]===r);
test('all hex lessons are valid independent fixtures',()=>{for(const l of LESSONS){const s=lessonState(l.id);assert.ok(validState(s));assert.equal(s.encounter,l.id);assert.equal(s.stats.actions,0);}});
test('move and strike teaches a nonfrontal approach in two AP',()=>{const s=lessonState('lesson-strike');assert.ok(act(s,'v','move',at(s,0,-1)).ok);assert.ok(act(s,'v','strike',unit(s,'b').pos).ok);assert.equal(s.outcome,'victory');assert.equal(unit(s,'v').ap,0);});
test('downhill shove bypasses armor and deals lethal fall damage',()=>{const s=lessonState('lesson-shove');assert.ok(act(s,'v','shove',unit(s,'b').pos).ok);assert.equal(s.outcome,'victory');assert.ok(s.stats.fallDamage>0);});
test('raising Ranger opens blocked firing lane for two shots',()=>{const s=lessonState('lesson-height'),p=unit(s,'m').pos;assert.ok(!targets(s,'r','shoot').includes(p));assert.ok(act(s,'g','raise',unit(s,'r').pos).ok);assert.ok(targets(s,'r','shoot').includes(p));assert.ok(act(s,'r','shoot',p).ok);assert.ok(act(s,'r','shoot',p).ok);assert.equal(s.outcome,'victory');});

test('reserve lesson carries unused AP through real enemy phase',()=>{const s=lessonState('lesson-reserve');assert.ok(endRound(s));assert.equal(unit(s,'r').ap,3);});
test('rear attack bypasses frontal shield',()=>{const s=lessonState('lesson-facing');assert.ok(act(s,'v','strike',unit(s,'b').pos).ok);assert.equal(s.outcome,'victory');});
test('guard lesson uses actual guardian ability',()=>{const s=lessonState('lesson-guard');assert.ok(act(s,'v','guard',unit(s,'r').pos).ok);assert.ok(s.guard);});
test('earthworks objective wins without defeating enemies',()=>{const s=lessonState('lesson-earthworks');for(const p of s.objective.zone)assert.ok(act(s,'g','raise',p).ok);assert.equal(s.outcome,'victory');assert.ok(unit(s,'b').hp>0);});
test('exit objective wins without fighting',()=>{const s=lessonState('lesson-extract');assert.ok(act(s,'g','move',s.objective.zone[0]).ok);assert.equal(s.outcome,'victory');});
test('lancer attacks two hexes away',()=>{const s=lessonState('lesson-lunge');assert.ok(!targets(s,'v','strike').includes(unit(s,'m').pos));assert.ok(act(s,'v','lunge',unit(s,'m').pos).ok);assert.equal(s.outcome,'victory');});
test('flare opens rear to Vanguard',()=>{const s=lessonState('lesson-combined');assert.ok(act(s,'r','flare',unit(s,'b').pos).ok);assert.ok(act(s,'v','strike',unit(s,'b').pos).ok);assert.equal(s.outcome,'victory');});

test('terrain-assisted melee lesson enables a previously unavailable Strike',()=>{const s=lessonState('lesson-melee-access'),p=unit(s,'m').pos;assert.ok(!targets(s,'v','strike').includes(p));assert.ok(act(s,'g','raise',unit(s,'v').pos).ok);assert.ok(act(s,'v','strike',p).ok);assert.equal(s.outcome,'victory');});
test('displacement lesson teaches a lethal baseline cooperative shot',()=>{const s=lessonState('lesson-shove-shot'),m=unit(s,'m');assert.ok(act(s,'v','shove',m.pos).ok);assert.ok(s.combo.m.pushed);assert.ok(act(s,'r','shoot',m.pos).ok);assert.equal(s.outcome,'victory');});
