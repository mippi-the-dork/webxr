import assert from 'node:assert/strict';
import {create,step} from './sim.mjs';
import {rulesFor} from './stages.mjs';
import {makeAuthoredEnvironment} from './road-environment.mjs';
import {hazardDefinitions,tickHazards,hazardDefs} from './stage-hazards.mjs';
import {obstacleDefinitions,resolveRoadMotion} from './road-obstacles.mjs';
import {tickProps,tickPickups} from './pickups.mjs';
const rows=[];
for(const stage of ['dead-end','scrap-city','terminal','gridlock','training','final']){
 const s=create(123,null,{},rulesFor(stage),{authoredRoad:true,manualEncounters:true,environment:true}),road=s.roadSession.road;
 const layout=makeAuthoredEnvironment(road,s.startPoint);
 assert.deepEqual(layout,makeAuthoredEnvironment(road,s.startPoint));
 assert.equal(s.hazards.length,hazardDefinitions(stage).length);
 assert.equal(s.roadObstacles.length,obstacleDefinitions(stage).filter(o=>o.kind==='pothole').length);
 assert.ok(s.props.length>=40&&s.props.length<=80);
 for(const h of s.hazards)assert.ok(road.contains(h,h.radius));
 for(const o of s.roadObstacles)assert.ok(o.kind==='pothole'&&road.contains(o,o.radius));
 for(const p of s.props)assert.ok(road.contains(p,1));
 const h=s.hazards.find(h=>h.kind==='oil'||h.kind==='debris'||h.kind==='boost');if(h){Object.assign(s.p,{x:h.x,z:h.z});s.nitro=0;s.invuln=100;
 const speed=tickHazards(s,.1);if(hazardDefs[h.kind].slow)assert.equal(speed,hazardDefs[h.kind].slow);else assert.ok(s.nitro>0)}else assert.equal(stage,'dead-end');
 const o=s.roadObstacles[0];Object.assign(s.p,{x:o.x,z:o.z,velocity:12});
 resolveRoadMotion(s,s.p,{x:o.x,z:o.z},1/60,true);assert.ok(s.p.potholeTimer>0&&s.p.velocity<12);
 const prop=s.props[0];prop.hp=0;tickProps(s,1/60);assert.ok(s.pickups.some(q=>q.x===prop.x&&q.z===prop.z));
 Object.assign(s.p,{x:prop.x,z:prop.z});tickPickups(s,1/60);assert.ok(s.pickupsCollected>0);
 rows.push({stage,hazards:s.hazards.length,potholes:s.roadObstacles.length,props:s.props.length});
}
console.log('FF15.4 authored traversable environment '+JSON.stringify(rows));

// Source definitions carry gameplay attributes only; coordinates belong to authored placement.
import {propDefinitions} from './pickups.mjs';
for(const stage of ['dead-end','scrap-city','terminal','gridlock','training','final']){
 const s=create(123,null,{},rulesFor(stage),{manualEncounters:true,environment:true});
 const seed=s.seed,road=s.roadSession.road;
 const groups=[[hazardDefinitions(stage),s.hazards],[obstacleDefinitions(stage),s.roadObstacles],[propDefinitions(),s.props]];
 for(const [definitions,placed] of groups){
  assert.ok(definitions.every(d=>!('x' in d)&&!('z' in d)&&!('a' in d)&&!('lane' in d)));
  for(const item of placed){const def=definitions.find(d=>d.id===item.id);assert.ok(def);for(const [key,value] of Object.entries(def))assert.equal(item[key],value,stage+' '+key)}
 }
 assert.deepEqual(makeAuthoredEnvironment(road,s.startPoint),makeAuthoredEnvironment(road,s.startPoint));
 assert.equal(s.seed,seed);
}
console.log('Position-independent environment definitions and placed attributes passed');
