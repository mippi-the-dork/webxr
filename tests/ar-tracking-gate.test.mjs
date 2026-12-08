import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../ice-cream-park/vendor/three.module.js';
import {TrackingGate,rigidMatrix} from '../shared/ar/tracking-gate.mjs';
const m=new T.Matrix4().toArray(),tracked={tracking:'tracking',cameraMatrix:m,placementMatrix:m};
test('provider-neutral gate prevents interactions until recovered anchor confirmed',()=>{
 for(const id of ['native','tinyvio','mindar','marker']){
  const g=new TrackingGate();assert.ok(g.update({...tracked,id},false).placementMatrix);
  assert.ok(g.update(tracked,true).canInteract);
  assert.equal(g.update({tracking:'searching'},true).visible,false);assert.equal(g.confirm(),false);
  assert.equal(g.update(tracked,true).needsConfirmation,true);assert.equal(g.update(tracked,true).ray,null);
  assert.equal(g.confirm(),true);assert.equal(g.update(tracked,true).canInteract,true);
  g.interrupt();assert.equal(g.confirm(),false);assert.equal(g.update(tracked,true).needsConfirmation,true);
  assert.ok(g.update(tracked,false).placementMatrix);
 }
});
test('silent provider recovery and invalid transformations fail closed',()=>{
 const g=new TrackingGate();g.update(tracked,true);assert.equal(g.update({...tracked,marker:{recoveries:1}},true).needsConfirmation,true);
 assert.equal(g.update({...tracked,tracking:'restart required'},true).tracking,'restart required');
 const reflected=new T.Matrix4().makeScale(-1,1,1).toArray(),scaled=new T.Matrix4().makeScale(2,1,1).toArray(),nan=[...m];nan[0]=NaN;
 for(const a of [null,[],reflected,scaled,nan]){assert.equal(rigidMatrix(a),false);assert.equal(g.update({...tracked,cameraMatrix:a},false).placementMatrix,null);}
 assert.equal(g.update({...tracked,placementMatrix:new T.Matrix4().makeRotationX(Math.PI/2).toArray()},false).placementMatrix,null);
});
