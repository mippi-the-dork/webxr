import test from 'node:test';
import assert from 'node:assert/strict';
import {mobilePlayArea} from '../mobile-framing.mjs';
const r=(left,right,top,bottom)=>({left,right,top,bottom,width:right-left,height:bottom-top});
test('portrait selects clear column when order ticket occupies most height',()=>{
 const a=mobilePlayArea(390,800,{top:r(0,390,0,510),bottom:r(0,390,550,800),order:r(0,170,80,510),stats:r(220,390,80,190),header:r(0,390,0,70)},8,8);
 assert.ok(a.left>=178&&a.top>=198&&a.bottom<=542);assert.ok(!a.obstructed);
});
test('small valid areas are never enlarged behind HUD',()=>{
 const a=mobilePlayArea(320,600,{top:r(0,320,0,400),bottom:r(0,320,435,600)},8,8);
 assert.equal(a.h,19);assert.equal(a.top,408);assert.equal(a.bottom,427);
});
test('landscape corridor uses board dimensions and stays within viewport',()=>{
 const a=mobilePlayArea(900,400,{top:r(0,900,0,230),bottom:r(0,900,320,400),order:r(0,190,50,230),stats:r(710,900,50,220),header:r(0,900,0,45)},12,8);
 assert.ok(a.left>=198&&a.right<=702&&a.top>=53&&a.bottom<=312);
});
test('overlapping HUD produces finite explicit fallback',()=>{
 const a=mobilePlayArea(320,500,{top:r(0,320,0,450),bottom:r(0,320,400,500)},8,8);assert.ok(a.obstructed&&a.w>0&&a.h>0);
});