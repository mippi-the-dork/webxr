import assert from 'node:assert/strict';
import {newPark,sharedFragment,readShared} from '../creative-core.mjs';
import {coneSpec,fresh,start,step} from '../sim.mjs?v=20261207-4';
import {setUniformSpec,enableIndividualCones,setIndividualSpec,creatorSpec,coneTypes,setTypeSpec,assignConeType,moveConeSlot,entranceSchedule,repeatConePattern} from '../creator-orders.mjs';
import {readFileSync} from 'node:fs';
const park=newPark(),w=park.orders[0];w.count=6;w.required=6;w.gap=3;
setUniformSpec(w,{stack:['mango'],recipe:['mango']});enableIndividualCones(w);
assert.deepEqual(coneTypes(w).sequence,[0,0,0,0,0,0]);
setIndividualSpec(w,1,{stack:['blueberry'],recipe:['blueberry'],pace:2,phase:3});
assert.deepEqual(coneTypes(w).sequence,[0,1,0,0,0,0]);
repeatConePattern(w,2);assert.deepEqual(coneTypes(w).sequence,[0,1,0,1,0,1]);
setTypeSpec(w,1,{pace:.5,phase:4});assert.equal(creatorSpec(w,3).pace,.5);assert.equal(creatorSpec(w,5).phase,4);assert.equal(creatorSpec(w,0).pace,1);
setIndividualSpec(w,5,{pace:2});assert.deepEqual(coneTypes(w).sequence,[0,1,0,1,0,2]);
assignConeType(w,5,1);assert.deepEqual(coneTypes(w).sequence,[0,1,0,1,0,1]);
moveConeSlot(w,1,4);assert.deepEqual(coneTypes(w).sequence,[0,0,1,0,1,1]);
const expected=entranceSchedule(w);
const decoded=readShared(sharedFragment(park)).level;assert.deepEqual(coneTypes(decoded.orders[0]),coneTypes(w));
const game=fresh(0,decoded);assert.ok(start(game));const enters=[];
for(let i=0;i<500&&game.phase==='run';i++){step(game,1);enters.push(...game.events.filter(e=>e.kind==='enter'));}
assert.equal(game.phase,'won');assert.equal(enters.length,6);assert.deepEqual(enters.map(e=>e.pulse-enters[0].pulse),expected.map(e=>e.offset));assert.ok(game.results.every(r=>r.ok));
const before=JSON.stringify(w);moveConeSlot(w,6,0);assignConeType(w,0,999);repeatConePattern(w,0);assert.equal(JSON.stringify(w),before);
// Preserve compressed/repeating legacy inputs, including player-selected paths.
const legacy={...newPark().orders[0],count:6,inputs:[{route:'choice',stack:['mango']},{route:1,stack:['blueberry'],pace:2}]};
assert.deepEqual(coneTypes(legacy).sequence,[0,1,0,1,0,1]);setTypeSpec(legacy,2,{recipe:['mango','apple']});assert.equal(creatorSpec(legacy,4).route,'choice');assert.equal(creatorSpec(legacy,5).route,1);
const css=readFileSync(new URL('../style.css',import.meta.url),'utf8'),main=readFileSync(new URL('../main.mjs',import.meta.url),'utf8');
assert.match(css,/#dialog-body\{min-height:0;overflow-y:auto/);assert.match(css,/#closeHelp\{position:static/);assert.match(css,/\.level-select \.level-order-medals\{[^}]*gap:4px/);assert.match(main,/levelOrderMedals\(r,i>progressData.unlocked\)/);
console.log('Reusable types, single-cone overrides, assignment, reordering, repeating patterns, exact entrance scheduling, v1 compatibility and level selector layout contracts passed.');
