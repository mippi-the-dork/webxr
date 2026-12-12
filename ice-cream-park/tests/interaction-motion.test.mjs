import test from 'node:test';
import assert from 'node:assert/strict';
import {cueStyles,cueSample,interactionCue,scoopBurstSample} from '../presentation.mjs';
test('interaction glyphs remain readable, bounded and never descend into the recipe',()=>{
 for(const [kind,style] of Object.entries(cueStyles)){
  for(let i=0;i<=100;i++){
   const age=style.life*i/100,q=cueSample(kind,age);
   assert.ok(q.size>=.39&&q.size<=.51,kind);
   assert.ok(q.rise>=0&&q.rise<=.25,kind);
   assert.ok(q.alpha>=0&&q.alpha<=1,kind);
   const r=cueSample(kind,age,true);assert.equal(r.rise,0);assert.equal(r.size,.44);assert.equal(r.alpha,q.alpha);
  }
  assert.ok(cueSample(kind,style.life/2).size>.4,kind);assert.equal(cueSample(kind,0).alpha,1);assert.equal(cueSample(kind,style.life).alpha,0);
 }
 assert.ok(cueSample('add:mango',.2).rise>cueSample('clash',.2).rise);
 assert.equal(interactionCue({kind:'process',type:'mango',changed:true,conflict:true}),null);
 assert.equal(interactionCue({kind:'process',type:'reclaim',changed:true}),'removed');
});
test('success ring remains within a tile and fades monotonically',()=>{
 let last=1;for(let i=0;i<=100;i++){const p=scoopBurstSample(.32*i/100);assert.ok(p.opacity<=last+1e-9);assert.ok(p.scale*.20<=.49+1e-9);last=p.opacity;}
 assert.equal(scoopBurstSample(.32).opacity,0);assert.equal(scoopBurstSample(.1,true).scale,scoopBurstSample(.2,true).scale);
});