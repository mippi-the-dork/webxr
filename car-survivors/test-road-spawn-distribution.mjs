import assert from 'node:assert/strict';
import {createRoadSpawnCandidates,roadSpawnPosition,roadSpawnView,roadSpawnVisible} from './road-spawn.mjs';
import {roadRuntimeCache} from './road-runtime.mjs';
import {referenceSpawnPosition} from './test-spawn-reference.mjs';
import {createRoadCamera} from './road-camera.mjs';
const straight={map:{graph:{nodes:[{x:0,z:0},{x:120,z:0}],edges:[{a:0,b:1}],width:36}}};
const points=createRoadSpawnCandidates(straight);
assert.equal(points.length,100);assert.deepEqual(points,createRoadSpawnCandidates(straight));
assert.equal(createRoadSpawnCandidates(straight,{layout:'regular'}).length,60);
const lanes=[0,0,0,0,0];
for(const p of points){const lane=Math.round(p.z/(36*.18))+2;assert.ok(lane>=0&&lane<5);lanes[lane]++;assert.ok(Math.abs(p.z)<18)}
assert.deepEqual(lanes,[20,20,20,20,20]);
for(let i=0;i<points.length;i+=5)assert.equal(new Set(points.slice(i,i+5).map(p=>p.x)).size,5);
for(const id of ['dead-end','scrap-city','terminal','gridlock','training','final']){
 const road=roadRuntimeCache.get(id),player=road.map.graph.nodes[0],view=roadSpawnView(createRoadCamera(player),1280,720,'2d'),candidates=createRoadSpawnCandidates(road);
 let seed=123;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const occupied=[];
 for(let i=0;i<32;i++){const margin=i%3===0?3.25:1.5,p=roadSpawnPosition(road,candidates,view,player,margin,{random,occupied});assert.ok(p,id+' spawn '+i);assert.ok(road.contains(p,margin)&&!roadSpawnVisible(view,p,margin,48));assert.ok(occupied.every(q=>Math.hypot(q.x-p.x,q.z-p.z)>margin+q.margin));occupied.push({...p,margin})}
}
console.log('Five-lane staggered spawn distribution passed');

 // Every viewport must reject visible spawn locations, including tall vehicles in 3D.
for(const id of ['dead-end','scrap-city','terminal','gridlock','training','final']){
 const road=roadRuntimeCache.get(id),player=road.map.graph.nodes[0],camera=createRoadCamera(player),candidates=createRoadSpawnCandidates(road);
 for(const mode of ['2d','3d'])for(const [width,height] of [[1280,720],[390,844]]){
  const view=roadSpawnView(camera,width,height,mode),occupied=[];
  let seed=321;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  for(let i=0;i<12;i++){
   const margin=i%3===0?3.25:1.5,p=roadSpawnPosition(road,candidates,view,player,margin,{random,occupied});
   assert.ok(p,id+' '+mode+' '+width+' spawn '+i);
   assert.ok(road.contains(p,margin)&&!roadSpawnVisible(view,p,margin,48),id+' safe placement');
   assert.ok(occupied.every(q=>Math.hypot(q.x-p.x,q.z-p.z)>margin+q.margin),id+' clearance');
   occupied.push({...p,margin});
  }
 }
}
console.log('FF15.7c all-map desktop/mobile 2D/3D spawn safety passed');

{
 const base=roadRuntimeCache.get('dead-end'),player=base.map.graph.nodes[0],view=roadSpawnView(createRoadCamera(player),1280,720,'2d'),points=createRoadSpawnCandidates(base);
 let calls=0;const road=Object.freeze({...base,contains(p,m){calls++;return base.contains(p,m)}});
 const first=roadSpawnPosition(road,points,view,player,1.5,{random:()=>.5}),cold=calls;assert.ok(first&&cold>0);
 calls=0;assert.deepEqual(roadSpawnPosition(road,points,view,player,1.5,{random:()=>.5}),first);assert.equal(calls,0);
 calls=0;roadSpawnPosition(road,points,view,player,3.25,{random:()=>.5});assert.ok(calls>0,'distinct clearance must be evaluated');
 const changed=points.find(p=>Math.hypot(p.x-player.x,p.z-player.z)>=18&&Math.hypot(p.x-player.x,p.z-player.z)<=150&&!roadSpawnVisible(view,p,1.5,48));
 assert.ok(changed);changed.x+=.001;calls=0;roadSpawnPosition(road,points,view,player,1.5,{random:()=>.5});assert.ok(calls>0,'changed candidate must be evaluated');
 const other=Object.freeze({...road,contains:()=>false});assert.equal(roadSpawnPosition(other,points,view,player,1.5,{random:()=>.5}),null,'road identity isolates clearance caches');
 console.log('P2.1a static candidate clearance cache reuse and isolation passed; cold checks '+cold);
}

{
 const road=roadRuntimeCache.get('dead-end'),player={...road.map.graph.nodes[0]},camera=createRoadCamera(player),baseView=roadSpawnView(camera,1280,720,'2d'),points=createRoadSpawnCandidates(road,{immutable:true});
 assert.ok(Object.isFrozen(points)&&points.every(Object.isFrozen));
 let reads=0;const view=new Proxy(baseView,{get(target,key){if(key==='angle')reads++;return target[key]}});
 const run=(options={},v=view,p=player,r=road,pts=points,m=1.5)=>{
  const actual=roadSpawnPosition(r,pts,v,p,m,{random:()=>.5,...options});
  const examined=reads;reads=0;
  assert.deepEqual(actual,referenceSpawnPosition(r,pts,v,p,m,{random:()=>.5,...options}));reads=0;
  return {actual,examined};
 };
 const cold=run();assert.ok(cold.actual&&cold.examined>10);
 const hot=run();assert.ok(hot.examined<cold.examined/10,'same view reuses eligibility and ordering');
 const blocked=run({occupied:[{...hot.actual,margin:1.5}]});assert.notDeepEqual(blocked.actual,hot.actual,'occupancy remains live');assert.ok(blocked.examined<cold.examined/10);
 for(const opts of [{padding:70},{maxDistance:92},{minDistance:30}]){
  assert.ok(run(opts).examined>10,'query bounds invalidate');assert.ok(run(opts).examined<cold.examined/10);
 }
 assert.ok(run({},view,player,road,points,3.25).examined>10,'margin invalidates');
 player.x+=1;assert.ok(run().examined>10,'player movement invalidates');
 for(const [key,value] of [['x',baseView.x+1],['z',baseView.z+1],['angle',baseView.angle+.1],['distance',baseView.distance+1],['width',390],['height',844],['mode','3d'],['scale',baseView.scale+1]]){
  baseView[key]=value;assert.ok(run().examined>10,'view '+key+' invalidates');
 }
 const other=Object.freeze({...road,contains:()=>false});assert.equal(run({},view,player,other).actual,null,'road identity invalidates');
 const mutable=createRoadSpawnCandidates(road);assert.ok(run({},view,player,road,mutable).examined>10);assert.ok(run({},view,player,road,mutable).examined>10,'mutable lists never reuse eligibility');
 console.log('P2.1b eligibility cache reuse and invalidation passed; angle reads '+cold.examined+' -> '+hot.examined);
}

{
 const road=roadRuntimeCache.get('dead-end'),player=road.map.graph.nodes[0],view=roadSpawnView(createRoadCamera(player),1280,720,'2d'),points=createRoadSpawnCandidates(road,{immutable:true});
 const occupied=Array.from({length:350},(_,i)=>({x:player.x+1000+i,z:player.z+1000,margin:2}));
 const original=Math.hypot;let calls=0;
 try{
  Math.hypot=(...args)=>{calls++;return original(...args)};
  roadSpawnPosition(road,points,view,player,1.5,{random:()=>.5,occupied:[]});
  calls=0;const actual=roadSpawnPosition(road,points,view,player,1.5,{random:()=>.5,occupied});const optimized=calls;
  calls=0;const expected=referenceSpawnPosition(road,points,view,player,1.5,{random:()=>.5,occupied});
  assert.deepEqual(actual,expected);assert.equal(optimized,0);
 }finally{Math.hypot=original}
 console.log('P2.1c distant occupancy probe rejection passed');
}
