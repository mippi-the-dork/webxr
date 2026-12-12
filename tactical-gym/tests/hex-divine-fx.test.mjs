import test from 'node:test';import assert from 'node:assert/strict';
import {divineFX,divineParticle,divineLight,divineSoundPlan} from '../hex-divine-fx.mjs';
import {SOUNDS} from '../audio.mjs';
test('six bounded divine effects and valid synthesized sound layers',()=>{
 const modes=new Set();
 for(const a of ['worldhammer','secondwind','starfall','gravitywell','genesis','rebirth']){
  const p=divineFX(a);modes.add(p.mode);assert.ok(p.count<=12);
  for(let i=0;i<p.count;i++)for(const t of [0,.25,.5,.75,1]){
   const q=divineParticle(a,i,p.count,t);assert.ok([q.x,q.y,q.z,q.scale,q.rotation].every(Number.isFinite));assert.ok(q.scale>=0&&q.scale<=1);assert.equal(q.visible,t>0&&t<1);
  }
  assert.equal(divineLight(a,0),0);assert.ok(divineLight(a,.5)<=.32);assert.ok(divineLight(a,1)<1e-9);
  const layers=divineSoundPlan(a,.4);assert.equal(layers.length,2);assert.ok(layers[0].at<.4&&layers[1].at>.4);assert.ok(layers.every(l=>SOUNDS[l.id]));
 }
 assert.equal(modes.size,6);assert.equal(divineFX('strike'),null);assert.deepEqual(divineSoundPlan('strike',.4),[]);
});
