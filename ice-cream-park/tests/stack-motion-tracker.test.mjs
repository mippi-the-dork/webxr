import test from 'node:test';
import assert from 'node:assert/strict';
import {StackMotionTracker,scoopPose} from '../cone-motion.mjs';
test('flat carrier transitions respond only to real stack changes',()=>{
 const t=new StackMotionTracker();let q=t.observe(1,['mango'],2);assert.equal(q.transition.kind,'initial');
 q=t.observe(1,['mango','apple'],3);assert.deepEqual(q.transition,{kind:'add',index:1});
 assert.equal(scoopPose(q.transition,0,0).lift,0);assert.ok(scoopPose(q.transition,1,0).lift>0);
 assert.equal(t.observe(1,['mango','apple'],4),q);assert.equal(scoopPose(q.transition,1,1).lift,0);
 q=t.observe(1,['mango'],5);assert.equal(q.transition.kind,'remove');
 q=t.observe(1,['dirty:mango'],6);assert.equal(q.transition.kind,'none');
 t.retain([]);assert.equal(t.observe(1,['apple'],7).transition.kind,'initial');
 t.clear();assert.equal(t.entries.size,0);
});