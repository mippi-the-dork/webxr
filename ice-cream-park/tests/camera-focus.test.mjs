import test from 'node:test';
import assert from 'node:assert/strict';
import {FlatCamera} from '../camera-gestures.mjs';
test('flat focus and relative zoom survive layout and renderer changes',()=>{
 const a={k:40,x:180,y:150,width:10,height:8,frame:{cx:200,cy:150,w:400,h:300}},b={k:25,x:90,y:135,width:10,height:8,frame:{cx:100,cy:135,w:200,h:270}};
 const camera=new FlatCamera();camera.restore(a,{x:2,z:-1,zoom:1.8});const focus=camera.focus(a);assert.ok(Math.abs(focus.x-2)<1e-9);assert.ok(Math.abs(focus.z+1)<1e-9);
 camera.reset();camera.restore(b,focus);const restored=camera.focus(b);for(const k of ['x','z','zoom'])assert.ok(Math.abs(restored[k]-focus[k])<1e-9);
});
test('restoring malformed focus cannot corrupt camera',()=>{
 const a={k:30,x:100,y:100,width:8,height:8,frame:{cx:100,cy:100,w:200,h:200}},camera=new FlatCamera();
 camera.restore(a,{x:NaN,z:0,zoom:2});assert.equal(camera.zoom,1);assert.equal(camera.panX,0);
 camera.restore(a,{x:0,z:0,zoom:100});assert.equal(camera.zoom,5);
});