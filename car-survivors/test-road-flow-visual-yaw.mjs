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
