import test from 'node:test';
import assert from 'node:assert/strict';
import {createAccomplishments} from '../mastery.mjs';
import {fresh,buildFixture,unit,key,copy,act} from '../sim.mjs';
function step(t,s,id,a,p){const before=copy(s);s.events=[];assert.ok(act(s,id,a,p).ok);const snapshot=copy(s);const result=t.action(before,s,id,a,p,s.events);assert.deepEqual(s,snapshot);return result;}
test('Oracle elevation counter is recognized once without altering the board',()=>{const s=buildFixture('oraclecounter'),t=createAccomplishments();assert.ok(step(t,s,'g','raise',unit(s,'r').pos).some(x=>x.id==='height'));assert.ok(t.list().some(x=>x.id==='height'));t.reset();assert.deepEqual(t.list(),[]);});
test('Solo terrain and attack do not count as allied cooperation',()=>{const s=buildFixture('stonecombo'),t=createAccomplishments();step(t,s,'g','raise',unit(s,'g').pos);step(t,s,'g','pebble',key(4,3));assert.ok(!t.list().some(x=>x.id==='combination'));});
test('A real elevation bonus created by another hero qualifies as cooperation',()=>{const s=buildFixture('oraclecounter'),t=createAccomplishments();s.modifiers=['highground'];const p=unit(s,'m').pos;s.tiles[p].h=1;s.tiles[unit(s,'r').pos].h=1;step(t,s,'g','raise',unit(s,'r').pos);step(t,s,'r','shoot',p);assert.ok(t.list().some(x=>x.id==='combination'));});
test('Objective recognition requires victory and all three surviving heroes',()=>{const t=createAccomplishments(),s=buildFixture('gatehold');assert.deepEqual(t.outcome(s),[]);s.outcome='victory';assert.equal(t.outcome(s)[0].id,'objective');assert.deepEqual(t.outcome(s),[]);t.reset();unit(s,'g').hp=0;assert.deepEqual(t.outcome(s),[]);});
test('Environmental recognition uses committed shove evidence, not unrelated damage',()=>{const t=createAccomplishments(),s=fresh(),p=unit(s,'b').pos;const a=copy(s);assert.deepEqual(t.action(s,a,'v','strike',p,[{type:'fall'}]),[]);assert.ok(t.action(s,a,'v','shove',p,[{type:'fall'}]).some(x=>x.id==='environment'));});
