import test from 'node:test';
import assert from 'node:assert/strict';
import {GROUND_SHADOW_Y,PAVER_SHADOW_Y,contactSurfaceY,localContactY} from '../contact-surfaces.mjs';
test('shadow uses visible paver surface and normal terrain elsewhere',()=>{
 const p=[{x:2,z:3}];assert.equal(contactSurfaceY(2,3,p),PAVER_SHADOW_Y);assert.equal(contactSurfaceY(2,3,[]),GROUND_SHADOW_Y);assert.equal(contactSurfaceY(2.49,3,p),GROUND_SHADOW_Y);
 assert.ok(PAVER_SHADOW_Y>.124);
 for(const scale of [.3,.84,1])assert.ok(Math.abs(localContactY(2,3,scale,p)*scale-PAVER_SHADOW_Y)<1e-9);
});