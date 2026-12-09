import test from 'node:test';
import assert from 'node:assert/strict';
import {createRecorder,boardSummary,analyzeRecording} from '../playtest.mjs';
import {fresh} from '../sim.mjs';
test('Recorder is opt-in and stops without discarding observations',()=>{const r=createRecorder();assert.equal(r.record('action'),false);r.start();assert.equal(r.record('preview'),true);r.stop();assert.equal(r.record('action'),false);assert.equal(r.report().events.length,1);});
test('Recorder bounds capture and explicitly reports dropped observations',()=>{const r=createRecorder(2);r.start();r.record('preview');r.record('action');assert.equal(r.record('undo'),true);assert.equal(r.report().dropped,1);assert.deepEqual(r.report().events.map(e=>e.type),['action','undo']);assert.equal(r.record('preview'),false);assert.equal(r.report().dropped,2);});
test('Recorded payloads and exported reports cannot mutate original observations',()=>{const r=createRecorder(),data={hp:[1,2]};r.start();r.record('action',{},data);data.hp[0]=99;const a=r.report();a.events[0].data.hp[0]=8;assert.deepEqual(r.report().events[0].data.hp,[1,2]);});
test('Clear stops capture and resets sequence and overflow',()=>{const r=createRecorder(1);r.start();r.record('action');r.record('undo');r.clear();assert.deepEqual(r.report(),{version:1,active:false,limit:1,dropped:0,events:[]});r.start();r.record('session-start');assert.equal(r.report().events[0].sequence,1);});
test('Board summaries preserve independent tactical state without mutating simulation',()=>{const s=fresh(),before=JSON.stringify(s),a=boardSummary(s);assert.equal(JSON.stringify(s),before);assert.equal(a.tiles.length,49);assert.equal(a.units.length,s.units.length);a.units[0].hp=0;a.tiles[0][0]=99;assert.equal(JSON.stringify(s),before);});

test('Session analysis separates observed sequences from committed actions and reports incomplete capture',()=>{
 const r=createRecorder();r.start();const c={scenario:'expedition',node:'ridge',stage:0,seed:1};
 r.record('encounter-open',c);r.record('preview',c,{hero:'g',action:'raise'});r.record('action',c,{hero:'g',action:'raise'});r.record('select',c,{from:'g',to:'r'});r.record('action',c,{hero:'r',action:'shoot'});r.record('invalid',c);r.record('end-phase',c,{board:{units:[{id:'v',hp:12,ap:2},{id:'r',hp:8,ap:1},{id:'g',hp:0,ap:2}]}});r.record('outcome',c,{outcome:'victory'});r.record('reward',c,{offers:['edge','skip'],choice:'edge'});
 const a=analyzeRecording(r.report());assert.equal(a.totals.actions,2);assert.equal(a.totals.terrainThenAttack,1);assert.equal(a.totals.unusedAP,3);assert.equal(a.totals.invalid,1);assert.equal(a.totals.victories,1);assert.equal(a.rewardChoices[0].choice,'edge');assert.deepEqual(a.heroActions,{g:1,r:1});assert.equal(a.partial,false);
});
test('Undo and phase boundaries prevent false cross-phase terrain sequences',()=>{
 const r=createRecorder();r.start();r.record('action',{node:'ridge'},{hero:'g',action:'raise'});r.record('end-phase',{node:'ridge'});r.record('action',{node:'ridge'},{hero:'r',action:'shoot'});r.record('action',{node:'ridge'},{hero:'g',action:'lower'});r.record('undo',{node:'ridge'});r.record('action',{node:'ridge'},{hero:'v',action:'strike'});assert.equal(analyzeRecording(r.report()).totals.terrainThenAttack,0);
});
