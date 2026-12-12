import test from 'node:test';
import assert from 'node:assert/strict';
import {stackTransition,scoopPose,carrierPose} from '../cone-motion.mjs';
const neutral={lift:0,x:1,y:1,z:1};
test('only actual append/removal changes animate, not initial or dirty replacement',()=>{
 assert.equal(stackTransition(null,['mango']).kind,'initial');
 assert.equal(stackTransition(['mango'],['dirty:mango']).kind,'none');
 assert.deepEqual(stackTransition(['mango'],['mango','apple']),{kind:'add',index:1});
 assert.deepEqual(stackTransition(['mango','apple'],['mango']),{kind:'remove',index:0});
});
test('new scoop stays above its settled location and existing scoops stay fixed',()=>{
 const change=stackTransition(['mango'],['mango','apple']);
 for(let i=0;i<=30;i++){const age=i/100;assert.deepEqual(scoopPose(change,0,age),neutral);const p=scoopPose(change,1,age);assert.ok(p.lift>=0&&p.lift<=.17);assert.ok(p.y>=.95&&p.x<=1.075);}
 assert.deepEqual(scoopPose(change,1,.30),neutral);
 assert.deepEqual(scoopPose(change,1,.1,{reduced:true}),neutral);
 assert.deepEqual(scoopPose(change,1,.23,{cherry:true}),neutral);
});
test('carrier motion starts and ends at the same tile height',()=>{
 assert.deepEqual(carrierPose(0),neutral);assert.ok(Math.abs(carrierPose(1).lift)<1e-10);
 assert.ok(carrierPose(.5).lift>0);assert.deepEqual(carrierPose(.5,{delivery:true}),neutral);assert.deepEqual(carrierPose(.5,{reduced:true}),neutral);
});
test('production trigger and landing retain the planted interval in both carrier variants',()=>{
 for(const ghost of [false,true])for(const f of [0,.03,.06,.95,.97,1])assert.equal(carrierPose(f,{ghost}).lift,0);
 for(const ghost of [false,true])assert.equal(carrierPose(.5,{ghost}).lift,.20);
});
