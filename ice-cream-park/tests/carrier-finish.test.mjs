import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.js';
import {carrierFinishRole,applyCarrierFinish} from '../carrier-finish.mjs';
test('carrier roles preserve authored distinctions',()=>{
 for(const type of ['standard','express','cluster','preloaded']){
  assert.equal(carrierFinishRole('cone/'+type,'Waffle cone'),'waffle');
  assert.equal(carrierFinishRole('cone/'+type,'Rim band'),'rim');
 }
 for(const type of ['mango','apple','blueberry','blackberry','strawberry','tangerine'])assert.equal(carrierFinishRole('scoop/'+type,type),'scoop');
 assert.equal(carrierFinishRole('scoop/cherry','Cherry stem'),'stem');
 assert.equal(carrierFinishRole('scoop/cherry','Cherry'),'cherry');
 assert.equal(carrierFinishRole('cart/mango','Waffle cone'),null);
});
test('carrier finish preserves color and authored texture and normal maps',()=>{
 const map=new T.Texture(),normalMap=new T.Texture();
 const m=new T.MeshStandardMaterial({color:0xe5a342,map});
 const color=m.color.getHex();applyCarrierFinish(m,'waffle');
 assert.equal(m.color.getHex(),color);assert.equal(m.map,map);assert.equal(m.bumpMap,map);assert.equal(m.bumpScale,.018);
 const n=new T.MeshStandardMaterial({map,normalMap});applyCarrierFinish(n,'scoop');assert.equal(n.normalMap,normalMap);assert.equal(n.bumpMap,null);
 const rim=new T.MeshStandardMaterial({color:0x53bb91});applyCarrierFinish(rim,'rim');assert.equal(rim.color.getHex(),0x53bb91);assert.equal(rim.bumpMap,null);
 for(const v of [m,n,rim,map,normalMap])v.dispose();
});