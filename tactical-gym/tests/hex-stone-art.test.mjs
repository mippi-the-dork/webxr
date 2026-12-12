import {test} from 'node:test';
import assert from 'node:assert/strict';
import {MODIFIERS} from '../hex-combat.mjs';
import {stoneDesign,stoneArtwork} from '../hex-stone-art.mjs';
test('every catalog stone has stable distinct valid artwork',()=>{
 const seen=new Set();
 for(const [id,m] of Object.entries(MODIFIERS)){
  const d=stoneDesign(id,m),svg=stoneArtwork(id,m);
  assert.deepEqual(d,stoneDesign(id,m));assert.equal(svg,stoneArtwork(id,m));
  assert.match(svg,/^<svg .*viewBox="0 0 54 59"/);assert.match(svg,/<\/svg>$/);
  assert.ok(!svg.includes('undefined'),id);assert.ok(!seen.has(svg),'Duplicate art: '+id);seen.add(svg);
  assert.equal(d.curse,Boolean(m.curse));assert.equal(d.job,Boolean(m.job));assert.equal(d.ability,Boolean(m.ability));
  assert.equal(d.rank,({common:1,uncommon:2,rare:3,epic:4,legendary:5,god:6})[m.rarity??'common']??1);
 }
});
test('representative mechanical families are readable and independent of rarity',()=>{
 assert.equal(stoneDesign('edge',MODIFIERS.edge).family,'blade');
 assert.equal(stoneDesign('guardian',MODIFIERS.guardian).family,'shield');
 assert.equal(stoneDesign('ricochet',MODIFIERS.ricochet).family,'bow');
 assert.equal(stoneDesign('liferune',MODIFIERS.liferune).family,'heal');
});
