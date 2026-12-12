import test from 'node:test';
import assert from 'node:assert/strict';
import {parkARScale,parkARFootprint,placementStatus} from '../ar-presentation.mjs';
test('preview matches original surface and image placement scale',()=>{
 for(const [w,h] of [[4,4],[8,12],[24,5]]){const board={width:w,height:h,minX:-2,maxX:w-3,minZ:1,maxZ:h};
  const s=parkARScale(w,h);assert.equal(s,Math.min(.088,.98/w));
  const f=parkARFootprint(board,.15);assert.equal(f.scale,.15*1.5/Math.max(w,h));assert.equal(f.width,(w+.12)*f.scale);assert.equal(f.height,(h+.12)*f.scale);assert.equal(f.x,(board.minX+board.maxX)*.5*f.scale);
 }
});
test('placement prompt is only ready when footprint is available',()=>{
 assert.match(placementStatus(true),/TAP TO PLACE/);assert.doesNotMatch(placementStatus(false),/TAP TO PLACE/);assert.match(placementStatus(false,true),/PRINTED IMAGE/);
});