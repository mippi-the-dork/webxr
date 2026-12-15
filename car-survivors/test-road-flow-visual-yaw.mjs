import assert from 'node:assert/strict';
import {smoothFlowVisualYaw} from './road-visual-yaw.mjs';
const dt=1/60,delta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
assert.equal(smoothFlowVisualYaw(undefined,1,dt,0),1);
assert.equal(smoothFlowVisualYaw(.7,-2,dt,.1),.7);
assert.equal(smoothFlowVisualYaw(.7,-2,0,5),.7);
let angle=0;
for(let i=0;i<60;i++){
 const next=smoothFlowVisualYaw(angle,Math.PI,dt,5);
 assert.ok(Math.abs(delta(next,angle))<=7*dt+1e-9);
 assert.ok(Math.abs(delta(Math.PI,next))<=Math.abs(delta(Math.PI,angle))+1e-9);
 angle=next;
}
assert.ok(Math.abs(delta(Math.PI,angle))<.01);
const wrapped=smoothFlowVisualYaw(Math.PI-.05,-Math.PI+.05,dt,5);
assert.ok(wrapped>Math.PI-.05&&Math.abs(delta(-Math.PI+.05,wrapped))<.1);
console.log('Flow visual yaw: bounded rotation, shortest arc, convergence and rest stability passed');

// Campaign visual orientation must remain consistent at any distance.
{
 const {tickEnemyVisualYaw,presentationYaw}=await import('./road-visual-yaw.mjs');
 const {headlightLayout}=await import('./lighting-layout.mjs');
 const {sampleMotion}=await import('./motion-fx.mjs');
 const e={kind:'car',x:100,z:100,size:.72,yaw:0,velocity:5};
 tickEnemyVisualYaw(e,1/60);e.yaw=Math.PI/2;
 const next=tickEnemyVisualYaw(e,1/60);
 assert.ok(next>0&&next<=7/60+1e-9);assert.equal(e.yaw,Math.PI/2);
 assert.equal(presentationYaw(e),next);
 const lamps=headlightLayout(e);assert.ok(lamps.length>0);for(const l of lamps){assert.equal(l.yaw,next);assert.ok(Math.abs(l.dx-Math.sin(next))<1e-9)}
 assert.equal(sampleMotion(e,1/60).yaw,next);
 e.velocity=0;e.yaw=-1;assert.equal(tickEnemyVisualYaw(e,1/60),next);
 e.entry={};assert.notEqual(tickEnemyVisualYaw(e,1/60),next);
 e.visualYaw=undefined;assert.equal(tickEnemyVisualYaw(e,1/60),e.yaw);
}
console.log('Campaign enemy presentation yaw consistency passed');
