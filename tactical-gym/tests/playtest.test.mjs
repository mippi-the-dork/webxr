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

test('Recorder measures elapsed capture time without counting stopped intervals',()=>{
 let now=100;const r=createRecorder(10,()=>now);r.start();now=150;r.record('action');r.stop();now=1000;r.start();now=1025;r.record('action');assert.deepEqual(r.report().events.map(e=>e.elapsedMs),[50,75]);r.clear();now=2000;r.start();r.record('action');assert.equal(r.report().events[0].elapsedMs,0);
});
test('Resumed expedition encounters merge without merging separate practice attempts',()=>{
 const r=createRecorder();r.start();const c={scenario:'expedition',node:'ridge',seed:17,stage:0,attempt:1};
 r.record('encounter-open',c);r.record('action',c,{hero:'v',action:'strike'});r.record('reset',c);
 const p={scenario:'main',node:'ridge',attempt:2};r.record('action',p,{hero:'r',action:'shoot'});r.record('outcome',p,{outcome:'victory'});
 const resumed={...c,attempt:3};r.record('encounter-open',resumed);r.record('action',resumed,{hero:'g',action:'raise'});r.record('outcome',resumed,{outcome:'victory'});
 const a=analyzeRecording(r.report());assert.equal(a.encounters.length,2);assert.equal(a.encounters[0].actions,2);assert.equal(a.encounters[1].actions,1);assert.equal(a.totals.victories,2);
});
