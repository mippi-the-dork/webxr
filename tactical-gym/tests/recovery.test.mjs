import test from 'node:test';
import assert from 'node:assert/strict';
import {newExpedition,settleBattle,chooseReward,enterNode,routeOptions,validExpedition,checkpoint,recoveryPreview} from '../expedition.mjs';
import {unit} from '../sim.mjs';
const restore=r=>JSON.parse(JSON.stringify(checkpoint(r)));
const check=r=>assert.ok(validExpedition(restore(r)),r.stage+' '+r.status);
function finish(r,hp){for(const [id,n] of Object.entries(hp))unit(r.battle,id).hp=n;r.battle.outcome='victory';assert.ok(settleBattle(r));check(r);}
function next(r,reward='skip'){assert.ok(chooseReward(r,reward));check(r);assert.ok(enterNode(r,routeOptions(r)[0]));check(r);}
test('catalog 10 automatic recovery stacks with selected recovery, never resurrects mid-act',()=>{const r=newExpedition(42,10);finish(r,{v:2,r:3,g:0});assert.deepEqual(recoveryPreview(r),{v:5,r:6,g:0});assert.deepEqual(recoveryPreview(r,'recover'),{v:10,r:8,g:0});assert.ok(chooseReward(r,'recover'));assert.deepEqual(r.hp,{v:10,r:8,g:0});assert.equal(chooseReward(r,'recover'),false);check(r);});
test('act reassembly restores survivors and revives casualties once, after reward',()=>{const r=newExpedition(42,10);for(let i=0;i<3;i++){finish(r,{v:12,r:8,g:9});next(r);}finish(r,{v:1,r:0,g:0});assert.deepEqual(recoveryPreview(r),{v:12,r:4,g:5});assert.ok(chooseReward(r,'skip'));assert.deepEqual(r.hp,{v:12,r:4,g:5});check(r);const bad=restore(r);bad.hp.g=9;assert.equal(validExpedition(bad),false);assert.ok(enterNode(r,routeOptions(r)[0]));check(r);assert.equal(unit(r.battle,'g').hp,5);});
test('boss victory with only a support hero can continue after reassembly',()=>{const r=newExpedition(42,10);for(let i=0;i<3;i++){finish(r,{v:12,r:8,g:9});next(r);}finish(r,{v:0,r:0,g:2});assert.equal(r.status,'reward');next(r);assert.deepEqual(r.hp,{v:6,r:4,g:9});});
test('legacy catalog does not receive automatic recovery',()=>{const r=newExpedition(42,9);finish(r,{v:2,r:3,g:0});assert.deepEqual(recoveryPreview(r),{v:2,r:3,g:0});next(r);assert.deepEqual(r.hp,{v:2,r:3,g:0});});
test('defeat cannot trigger reassembly',()=>{const r=newExpedition(42,10);for(let i=0;i<3;i++){finish(r,{v:12,r:8,g:9});next(r);}for(const id of ['v','r','g'])unit(r.battle,id).hp=0;r.battle.outcome='defeat';assert.ok(settleBattle(r));assert.equal(r.status,'defeat');assert.equal(chooseReward(r,'recover'),false);check(r);});
test('final victory does not revive casualties or add transition healing',()=>{const r=newExpedition(42,10);for(let i=0;i<11;i++){finish(r,{v:12,r:8,g:9});next(r);}finish(r,{v:2,r:0,g:0});assert.deepEqual(recoveryPreview(r),{v:2,r:0,g:0});assert.ok(chooseReward(r,'skip'));assert.equal(r.status,'victory');check(r);});
