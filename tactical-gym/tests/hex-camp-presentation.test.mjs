import test from 'node:test';
import assert from 'node:assert/strict';
import {newExpedition,campOptions,campPreview,chooseCamp,settleBattle,chooseReward,routeOptions,enterNode} from '../hex-expedition.mjs';
import {unit} from '../hex-combat.mjs';
import {campGroups,campCardData} from '../hex-camp-presentation.mjs';
import {campScene} from '../hex-camp-art.mjs';
test('camp presentation matches the legal transaction and never mutates the expedition',()=>{
 const kinds=new Set();
 for(let seed=1;seed<=12;seed++){
  const r=newExpedition(seed);
  for(let stage=0;stage<11;stage++){
   unit(r.battle,'r').hp=0;r.battle.outcome='victory';settleBattle(r);chooseReward(r,'skip');
   const before=JSON.stringify(r),options=campOptions(r),groups=campGroups(r);
   assert.deepEqual(groups.flatMap(g=>g.options.map(x=>x.id)).sort(),options.map(x=>x.id).sort());
   for(const g of groups){assert.match(campScene(g.art),/^<svg /);for(const data of g.options){kinds.add(data.kind);const next=campPreview(r,data.id),copy=structuredClone(r);assert.ok(chooseCamp(copy,data.id));assert.deepEqual(copy.hp,next.hp);assert.deepEqual(copy.modifiers,next.modifiers);assert.equal(copy.salvage,next.salvage);assert.deepEqual(data.gained,next.modifiers.filter(x=>!r.modifiers.includes(x)));assert.deepEqual(data.lost,r.modifiers.filter(x=>!next.modifiers.includes(x)));assert.deepEqual(data.health.map(x=>x.id),Object.keys(r.hp).filter(x=>r.hp[x]!==next.hp[x]));assert.equal(data.salvage.after,next.salvage);}}
   assert.equal(JSON.stringify(r),before);assert.equal(campCardData(r,'invalid'),null);
   if(options.length)chooseCamp(r,options.find(x=>x.id==='rescue-r')?.id??'leave');
   assert.ok(enterNode(r,routeOptions(r)[0]));
  }
 }
 assert.ok(kinds.has('rescue'));assert.ok(kinds.has('leave'));assert.ok(kinds.has('buy'));assert.ok(kinds.has('vault'));
});
