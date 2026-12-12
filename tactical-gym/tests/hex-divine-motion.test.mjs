import test from 'node:test';import assert from 'node:assert/strict';
import {divineProfile,divinePose,revivalPose,castProfile,castPose,castSites} from '../hex-casting.mjs';
import {impactProfile} from '../hex-feedback-timing.mjs';
const actions=['worldhammer','starfall','genesis','secondwind','gravitywell','rebirth'];
test('six distinct divine timelines preserve neutral body endpoints',()=>{
 const durations=new Set(),kinds=new Set();
 for(const action of actions){
  const p=divineProfile(action);durations.add(p.duration);kinds.add(castProfile(action).kind);
  assert.ok(p.impact>0&&p.impact<p.duration);
  assert.equal(impactProfile({action}).duration,p.duration);
  assert.equal(impactProfile({action}).impact,p.impact);
  const neutral={lift:0,lean:0,roll:0,scale:1,weapon:0};
  assert.deepEqual(divinePose(action,0),neutral);assert.deepEqual(divinePose(action,1),neutral);
  for(const t of [.1,.3,.5,.8])assert.ok(Object.values(divinePose(action,t,p.impact/p.duration)).every(Number.isFinite));
  assert.equal(castPose(p.duration,p.impact,p.duration,p.kind).visible,false);
 }
 assert.equal(durations.size,6);assert.equal(kinds.size,6);assert.equal(divinePose('strike',.5),null);
});
test('revival starts hidden and ends at normal scale and height',()=>{
 assert.equal(revivalPose(0,.4).visible,false);assert.equal(revivalPose(.4,.4).visible,true);
 assert.equal(revivalPose(1,.4).scale,1);assert.ok(Math.abs(revivalPose(1,.4).lift)<1e-9);
});
test('divine target sites include displaced enemies and refunded allies',()=>{
 assert.deepEqual(castSites({moves:[{to:3}],events:[{type:'refund',target:4}],target:5}),[3,4,5]);
 assert.equal(castSites({terrain:Array.from({length:10},(_,pos)=>({pos}))}).length,6);
});
