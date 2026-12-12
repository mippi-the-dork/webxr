import test from 'node:test';
import assert from 'node:assert/strict';
import {titleCameraPose,titleCameraFrame} from '../title-camera.mjs';
test('title orbit is bounded and reduced motion is stationary',()=>{
 for(let i=0;i<1000;i++){const p=titleCameraPose(i/10);assert.ok(p.angle>=.394&&p.angle<=.566);assert.ok(p.height>=17.84&&p.height<=18.96);assert.ok(p.margin>=1.12&&p.margin<=1.171);}
 assert.deepEqual(titleCameraPose(100,true),titleCameraPose(0,true));
});
test('orthographic title fit includes complete volume at every aspect',()=>{
 const b={minX:-9,maxX:12,minY:-4,maxY:8};
 for(const aspect of [.4,.75,1,1.7,3.5]){const p=titleCameraFrame(b,aspect);assert.ok(p.left<b.minX&&p.right>b.maxX&&p.bottom<b.minY&&p.top>b.maxY);assert.ok(Math.abs((p.right-p.left)/(p.top-p.bottom)-aspect)<1e-9);}
});