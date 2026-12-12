import test from 'node:test';
import assert from 'node:assert/strict';
import {standPose} from '../stand-motion.mjs';
const neutral={x:1,y:1,z:1,lift:0};
test('stand anticipation is confined to the final beat and release returns to neutral',()=>{
 assert.deepEqual(standPose({charge:.75}),neutral);
 const a=standPose({charge:.99});assert.ok(a.y<1&&a.x>1);
 const fire=standPose({flash:1});assert.ok(fire.y>1&&fire.x<1);
 assert.deepEqual(standPose({charge:0,flash:0,actionLife:0}),neutral);
 const recovery=standPose({actionLife:.09});assert.ok(recovery.y>1&&recovery.y<fire.y);
});
test('construction and upgrades settle exactly and do not lift the footprint',()=>{
 for(let i=0;i<=100;i++){const p=i/100,a=standPose({building:true,progress:p}),u=standPose({building:true,progress:p,upgrade:true});assert.ok(a.x>=.78&&a.x<=1);assert.equal(u.x,1);assert.equal(u.z,1);assert.equal(a.lift,0);assert.equal(u.lift,0);}
 assert.deepEqual(standPose({building:true,progress:1}),neutral);
 assert.deepEqual(standPose({building:true,progress:1,upgrade:true}),neutral);
 assert.deepEqual(standPose({building:true,progress:0,reduced:true}),neutral);
 assert.deepEqual(standPose({charge:1,flash:1,actionLife:.18,reduced:true}),neutral);
});