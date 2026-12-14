import assert from 'node:assert/strict';
import {vehicles} from './profile.mjs';
import {roadRuntimeCache} from './road-runtime.mjs';
import {vehicleClearance,driveOnRoad} from './vehicle-drive.mjs';
import {boost,VEHICLE_SCALE} from './driving.mjs';
import {sweepRoadBoundary,resolveSweptRoadDisplacement} from './road-sweep.mjs';
import {surfaceContains} from './road-surface.mjs';
import {nearestRoadBoundary} from './road-boundary.mjs';
const ids=['scrap-city','terminal','gridlock','training','final'],results=[];
let seed=192837;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
for(const id of ids){
 const road=roadRuntimeCache.get(id),b=road.bounds,nodes=road.map.graph.nodes,queries=[];
 for(let i=0;i<300;i++){
  const p=nodes[Math.floor(rand()*nodes.length)],a=rand()*Math.PI*2,d=i%5===0?180:rand()*3;
  queries.push({p,q:{x:p.x+Math.cos(a)*d,z:p.z+Math.sin(a)*d},r:.1+rand()*3});
 }
 let t=performance.now();const baseline=queries.map(({p,q,r})=>sweepRoadBoundary(road.boundary,p,q,r));const linearMs=performance.now()-t;
 t=performance.now();const indexed=queries.map(({p,q,r})=>sweepRoadBoundary(road.boundary,p,q,r,road.boundaryIndex));const indexedMs=performance.now()-t;
 assert.deepEqual(indexed,baseline,id);
 const reference={...road,clearInteriorMotion:undefined};let certified=0;
 for(const {p,q,r} of queries){const fast=resolveSweptRoadDisplacement(road,p,q,{margin:r}),slow=resolveSweptRoadDisplacement(reference,p,q,{margin:r});assert.equal(fast.blocked,slow.blocked,id);assert.equal(fast.invalidStart,slow.invalidStart,id);assert.equal(fast.contacts,slow.contacts,id);assert.ok(Math.hypot(fast.point.x-slow.point.x,fast.point.z-slow.point.z)<1e-8,id);assert.equal(fast.retention,slow.retention,id);certified+=Number(road.clearInteriorMotion(p,q,r))}
 assert.ok(certified>0,id);
 let candidates=0;for(const {p,q,r} of queries)candidates+=road.boundaryIndex.query(Math.min(p.x,q.x)-r,Math.min(p.z,q.z)-r,Math.max(p.x,q.x)+r,Math.max(p.z,q.z)+r).length;
 for(let i=0;i<300;i++){const p={x:b.x0+rand()*(b.x1-b.x0),z:b.z0+rand()*(b.z1-b.z0)},m=rand()*4;assert.equal(road.contains(p,m),surfaceContains(road.surface,p)&&nearestRoadBoundary(road.boundary,p).distance>=m,id)}
 let frames=0,contacts=0,boostFrames=0,distance=0;t=performance.now();
 for(const v of vehicles){
  const size=v.size*VEHICLE_SCALE,margin=vehicleClearance({chassisId:v.id,size}),n=nodes.find(n=>road.contains(n,margin+1));assert.ok(n,id+'/'+v.id);
  const p={x:n.x,z:n.z,yaw:0,velocity:0,size,chassisId:v.id},s={p,nitro:100,nitroDelay:0,stats:{nitroCapacity:100}};
  for(let i=0;i<240;i++){const a=Math.floor(i/60)*Math.PI/2+Math.PI/8,input={x:Math.cos(a),y:Math.sin(a),boost:i%120<60},x=p.x,z=p.z;const speed=12*(1+(v.bonus?.speed||0))*boost(s,input,1/60),q=driveOnRoad(p,input,1/60,speed,road);assert.ok(!q.invalidStart&&road.contains(p,margin),id+'/'+v.id+'/'+i);assert.ok(Number.isFinite(p.velocity)&&s.nitro>=0&&s.nitro<=100);frames++;contacts+=Number(q.blocked);boostFrames+=Number(s.boosting);distance+=Math.hypot(p.x-x,p.z-z)}
 }
 results.push({id,vehicles:vehicles.length,frames,contacts,boostFrames,distance:Math.round(distance),driveMs:Math.round(performance.now()-t),linearMs:+linearMs.toFixed(2),indexedMs:+indexedMs.toFixed(2),meanCandidates:+(candidates/queries.length).toFixed(1),segments:road.boundary.segments.length,certified});
}
console.log('Road performance and full roster stress '+JSON.stringify(results));
