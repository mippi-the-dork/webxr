import test from 'node:test';
import assert from 'node:assert/strict';
import {cameraFitDistance,cameraDistanceLimits,cameraDirection} from '../camera-framing.mjs';
test('fit includes projected height and width without mutating source bounds',()=>{
 const points=[{x:-8,y:4,z:2},{x:8,y:0,z:-2}],target={x:0,y:0,z:0},dir={x:0,y:0,z:1},right={x:1,y:0,z:0},up={x:0,y:1,z:0};
 const before=JSON.stringify(points),d=cameraFitDistance(points,target,dir,right,up,.2,.15);
 assert.ok(d>42);assert.equal(JSON.stringify(points),before);
 assert.ok(cameraFitDistance(points,target,dir,right,up,.1,.15)>d);
});
test('zoom range contains fitted camera at small and large board sizes',()=>{
 for(const [d,w,h] of [[5,4,4],[30,12,8],[180,80,30]]){const q=cameraDistanceLimits(d,w,h);assert.ok(q.min<d&&q.max>d);}
 assert.ok(cameraDirection(false,true).y>.58);assert.ok(cameraDirection(true,false).y>cameraDirection(false,false).y);
});