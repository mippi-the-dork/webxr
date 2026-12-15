import test from 'node:test';import assert from 'node:assert/strict';
import {routeIntelligence} from '../hex-route-intelligence.mjs';
import {encounterState} from '../hex-encounters.mjs';
const preview=(battle,boss=false)=>({battle,boss,salvage:3,rewardIntel:{kind:boss?'Boss':'Standard',notes:[]}});
test('M09 route intelligence reflects actual sparse geometry, elevations and deployments without mutation',()=>{
 const s=encounterState('threepaths',null,[],11),before=JSON.stringify(s),intel=routeIntelligence(preview(s));
 assert.equal(intel.tileCount,28);assert.ok(intel.tags.includes('Irregular terrain'));assert.equal(intel.map.tiles.length,s.coordinates.length);
 assert.deepEqual(intel.map.tiles.map(t=>[t.q,t.r]),s.coordinates);
 assert.equal(intel.map.tiles.filter(t=>t.objective).length,3);
 assert.equal(intel.map.tiles.some(t=>t.q===0&&t.r===0),false);
 assert.deepEqual(intel.map.tiles.map(t=>t.h),s.tiles.map(t=>t.h));
 for(const u of intel.map.units){const actual=s.units.find(x=>x.id===u.id);assert.deepEqual([u.q,u.r],s.coordinates[actual.pos]);}
 assert.equal(JSON.stringify(s),before);
});
test('M09 concealed route intelligence is independent of battlefield geometry and enemy composition',()=>{
 const a=preview(encounterState('brokenwell',null,[],11),true),b=preview(encounterState('stonealley',null,[],11),true);
 assert.deepEqual(routeIntelligence(a),routeIntelligence(b));assert.equal(routeIntelligence(a).map,null);
 assert.deepEqual(routeIntelligence({...a,boss:false},{mystery:true}),routeIntelligence({...b,boss:false},{mystery:true}));
 assert.equal(routeIntelligence({...a,boss:false}).concealed,false);
});
