import test from 'node:test';
import assert from 'node:assert/strict';
import {lessonState,LESSONS} from '../hex-training.mjs';
import {act,unit,validState,targets} from '../hex-combat.mjs';
const at=(s,q,r)=>s.coordinates.findIndex(c=>c[0]===q&&c[1]===r);
test('all hex lessons are valid independent fixtures',()=>{for(const l of LESSONS){const s=lessonState(l.id);assert.ok(validState(s));assert.equal(s.encounter,l.id);assert.equal(s.stats.actions,0);}});
test('move and strike teaches a nonfrontal approach in two AP',()=>{const s=lessonState('lesson-strike');assert.ok(act(s,'v','move',at(s,0,-1)).ok);assert.ok(act(s,'v','strike',unit(s,'b').pos).ok);assert.equal(s.outcome,'victory');assert.equal(unit(s,'v').ap,0);});
test('downhill shove bypasses armor and deals lethal fall damage',()=>{const s=lessonState('lesson-shove');assert.ok(act(s,'v','shove',unit(s,'b').pos).ok);assert.equal(s.outcome,'victory');assert.ok(s.stats.fallDamage>0);});
test('raising Ranger opens blocked firing lane for two shots',()=>{const s=lessonState('lesson-height'),p=unit(s,'m').pos;assert.ok(!targets(s,'r','shoot').includes(p));assert.ok(act(s,'g','raise',unit(s,'r').pos).ok);assert.ok(targets(s,'r','shoot').includes(p));assert.ok(act(s,'r','shoot',p).ok);assert.ok(act(s,'r','shoot',p).ok);assert.equal(s.outcome,'victory');});
