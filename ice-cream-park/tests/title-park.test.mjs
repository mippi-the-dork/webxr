import test from 'node:test';
import assert from 'node:assert/strict';
import {createTitlePark,advanceTitlePark} from '../title-park.mjs';
import {fresh} from '../sim.mjs';
test('title demo runs independently and serves cones',()=>{
 const campaign=fresh(),before=structuredClone(campaign);let g=createTitlePark(),first=g,processed=new Set(),exits=0,loops=0;
 assert.equal(g.machines.filter(Boolean).length,7);
 for(let i=0;i<1800;i++){const next=advanceTitlePark(g,.1);if(next!==g)loops++;g=next;for(const e of g.events){if(e.kind==='process'&&e.changed)processed.add(e.type);if(e.kind==='exit')exits++;}}
 assert.ok(first.machines.some(m=>m?.fixed));assert.ok(first.machines.filter(m=>m?.level===2).length>=2);assert.notEqual(g,first);assert.ok(loops>0);assert.ok(exits>0);for(const type of ['mango','apple','blueberry','strawberry','tangerine','reclaim','cherry'])assert.ok(processed.has(type),type);
 assert.deepEqual(campaign,before);
});
