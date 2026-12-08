import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../ice-cream-park/vendor/three.module.js';
import {BrowserARView} from '../shared/ar/browser-view.mjs';
import {graphicsState} from '../shared/ar/graphics.mjs';
test('lost graphics prevents stale AR rays even after context restoration; a new session can recover',()=>{
 const canvas=new EventTarget();Object.assign(canvas,{clientWidth:300,clientHeight:600});
 let lost=false,samples=0,stops=0;
 const renderer={getContext:()=>({isContextLost:()=>lost}),setSize(){}},provider={stop(){stops++;},sample(){samples++;return {tracking:'tracking',cameraMatrix:new T.Matrix4().toArray(),projection:new T.PerspectiveCamera(55,1,.01,100).projectionMatrix.toArray(),videoSize:[300,600]};}};
 const view=new BrowserARView({THREE:T,canvas,renderer,provider});assert.ok(view.sample().ray);assert.equal(samples,1);
 lost=true;const e=new Event('webglcontextlost',{cancelable:true});canvas.dispatchEvent(e);assert.ok(e.defaultPrevented);assert.equal(view.sample().ray,null);assert.equal(samples,1);assert.equal(stops,1);
 lost=false;canvas.dispatchEvent(new Event('webglcontextrestored'));assert.equal(graphicsState(renderer,canvas).lost,false);assert.equal(view.sample().tracking,'restart required');assert.equal(stops,1);
 assert.ok(new BrowserARView({THREE:T,canvas,renderer,provider}).sample().ray);
});
