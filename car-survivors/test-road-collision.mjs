import assert from 'node:assert/strict';
import {resolveRoadDisplacement} from './road-collision.mjs';
import {driveOnRoad,directionFromFrame,directionToFrame,targetIntent} from './vehicle-drive.mjs';
import {roadRuntimeCache} from './road-runtime.mjs';
const strip={contains(p,m){return p.x>=m&&p.x<=36-m&&p.z>=-100+m&&p.z<=100-m},nearestBoundary(p){return p.x<18?{normal:{x:1,z:0}}:{normal:{x:-1,z:0}}}};
let q=resolveRoadDisplacement(strip,{x:18,z:0},{x:20,z:10});
assert.equal(q.blocked,false);assert.ok(Math.abs(q.point.x-20)<1e-7&&Math.abs(q.point.z-10)<1e-7);
q=resolveRoadDisplacement(strip,{x:34,z:0},{x:40,z:0});assert.ok(q.blocked);assert.ok(strip.contains(q.point,.7));assert.ok(Math.abs(q.point.x-35.3)<1e-4);assert.ok(Math.abs(q.retention-.25)<1e-7);
q=resolveRoadDisplacement(strip,{x:34,z:0},{x:38,z:10});assert.ok(q.blocked);assert.ok(q.point.z>9.99);assert.ok(q.retention>.25&&q.retention<1);
assert.ok(resolveRoadDisplacement(strip,{x:40,z:0},{x:18,z:0}).invalidStart);
for(const a of [0,1,-Math.PI/2,Math.PI]){const d=directionFromFrame(.3,-.8,a),f=directionToFrame(d.x,d.z,a);assert.ok(Math.abs(f.x-.3)<1e-9&&Math.abs(f.y+.8)<1e-9)}
assert.deepEqual(targetIntent({x:0,z:0},{x:0,z:0},0),{x:0,y:0});
for(const id of ['dead-end','scrap-city','terminal','gridlock','training','final']){
 const road=roadRuntimeCache.get(id),n=road.map.graph.nodes[0],p={x:n.x,z:n.z,yaw:0,velocity:0,chassisId:'outlaw'};
 for(let i=0;i<60;i++){driveOnRoad(p,{x:1,y:0},1/60,12,road);assert.ok(road.contains(p,.7),id)}
 const edge=road.nearestBoundary(n),out={x:edge.point.x-edge.normal.x*3,z:edge.point.z-edge.normal.z*3};
 const hit=resolveRoadDisplacement(road,n,out);assert.ok(hit.blocked,id);assert.ok(road.contains(hit.point,.7),id);
}
console.log('Road collision, impact retention, curb sliding and authored vehicle containment passed');
