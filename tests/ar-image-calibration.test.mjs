import test from 'node:test';
import assert from 'node:assert/strict';
import {configureImageIntrinsics} from '../shared/ar/image.mjs';
import {projectionFromIntrinsics} from '../shared/ar/math.mjs';
test('opt-in image calibration sets the solver pixel intrinsics and asymmetric GL projection before target setup',()=>{
 const controller={inputWidth:640,inputHeight:480},c={fx:550,fy:540,cx:334,cy:218};
 const p=configureImageIntrinsics(controller,c,640,480);
 assert.deepEqual(controller.projectionTransform,[[550,0,334],[0,540,218],[0,0,1]]);
 assert.deepEqual(p,projectionFromIntrinsics({...c,width:640,height:480}));
 assert.equal(controller.projectionMatrix,p);assert.ok(p[8]<0&&p[9]<0);
 controller.tracker={};assert.throws(()=>configureImageIntrinsics(controller,c,640,480),/before target/);
});
test('image calibration rejects invalid intrinsics and a wrong input size',()=>{
 const controller={inputWidth:640,inputHeight:480},c={fx:550,fy:540,cx:334,cy:218};
 for(const bad of [{...c,fx:NaN},{...c,fy:0},{...c,cx:-1},{...c,cy:481}])assert.throws(()=>configureImageIntrinsics(controller,bad,640,480),/Invalid/);
 assert.throws(()=>configureImageIntrinsics(controller,c,480,640),/Invalid/);
});
