import test from 'node:test';
import assert from 'node:assert/strict';
import {createRecorder,boardSummary} from '../playtest.mjs';
import {fresh} from '../sim.mjs';
test('Recorder is opt-in and stops without discarding observations',()=>{const r=createRecorder();assert.equal(r.record('action'),false);r.start();assert.equal(r.record('preview'),true);r.stop();assert.equal(r.record('action'),false);assert.equal(r.report().events.length,1);});
test('Recorder bounds capture and explicitly reports dropped observations',()=>{const r=createRecorder(2);r.start();r.record('preview');r.record('action');assert.equal(r.record('undo'),false);assert.equal(r.report().dropped,1);assert.deepEqual(r.report().events.map(e=>e.type),['preview','action']);});
test('Recorded payloads and exported reports cannot mutate original observations',()=>{const r=createRecorder(),data={hp:[1,2]};r.start();r.record('action',{},data);data.hp[0]=99;const a=r.report();a.events[0].data.hp[0]=8;assert.deepEqual(r.report().events[0].data.hp,[1,2]);});
test('Clear stops capture and resets sequence and overflow',()=>{const r=createRecorder(1);r.start();r.record('action');r.record('undo');r.clear();assert.deepEqual(r.report(),{version:1,active:false,limit:1,dropped:0,events:[]});r.start();r.record('session-start');assert.equal(r.report().events[0].sequence,1);});
test('Board summaries preserve independent tactical state without mutating simulation',()=>{const s=fresh(),before=JSON.stringify(s),a=boardSummary(s);assert.equal(JSON.stringify(s),before);assert.equal(a.tiles.length,49);assert.equal(a.units.length,s.units.length);a.units[0].hp=0;a.tiles[0][0]=99;assert.equal(JSON.stringify(s),before);});
