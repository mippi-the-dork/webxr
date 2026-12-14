import test from 'node:test';
import assert from 'node:assert/strict';
import {usableSoundtrackDuration} from '../soundtrack-duration.mjs';
test('soundtrack duration preserves authored loop boundary while accepting bounded decoder padding',()=>{
 for(const expected of [128,64,32]){
  for(const delta of [-.0005,0,.025,.05,.1])assert.equal(usableSoundtrackDuration(expected+delta,expected),true,String([expected,delta]));
  for(const delta of [-.002,-.1,.101,.5,1])assert.equal(usableSoundtrackDuration(expected+delta,expected),false,String([expected,delta]));
 }
 for(const [actual,expected] of [[NaN,128],[Infinity,128],[128,Infinity],[0,0],[-1,-1],['128',128]])assert.equal(usableSoundtrackDuration(actual,expected),false);
});
