import test from 'node:test';import assert from 'node:assert/strict';
import {battlefieldPalette,environmentPalette,blendColor} from '../hex-battlefield-art.mjs';
const ids=['ridge','ford','orchard','quarry','warden'];
test('environment palettes preserve terrain texture and edge semantics',()=>{
 for(const id of ids)for(const surface of ['grass','mud','water'])for(const wall of [false,true])for(let h=-2;h<=2;h++){
  const tile={surface,wall,h},base=battlefieldPalette(tile,3),theme=battlefieldPalette(tile,3,id);
  assert.equal(theme.texture,base.texture);assert.equal(theme.edge,base.edge);
  assert.deepEqual(theme,battlefieldPalette(tile,3,id));
  for(const key of ['cap','side','edge'])assert.ok(Number.isInteger(theme[key])&&theme[key]>=0&&theme[key]<=0xffffff);
 }
});
test('five themes retain distinct grass colors and elevation values',()=>{
 assert.equal(new Set(ids.map(id=>battlefieldPalette({surface:'grass',h:0,wall:false},0,id).cap)).size,5);
 for(const id of ids){
  assert.equal(new Set([-2,-1,0,1,2].map(h=>battlefieldPalette({surface:'grass',h,wall:false},0,id).cap)).size,5);
  assert.ok(environmentPalette(id).key>0);
 }
 assert.equal(blendColor(0,0xffffff,.5),0x808080);
});
