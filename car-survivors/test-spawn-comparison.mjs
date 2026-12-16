import assert from 'node:assert/strict';
import {roadRuntimeCache} from './road-runtime.mjs';
import {createRoadCamera} from './road-camera.mjs';
import {createRoadSpawnCandidates,roadSpawnView,roadSpawnVisible,roadSpawnPosition} from './road-spawn.mjs';
import {referenceSpawnPosition} from './test-spawn-reference.mjs';
import {createTitleRoute} from './road-title-route.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';
import {enemyTypes} from './director.mjs';
import {VEHICLE_SCALE} from './driving.mjs';
// Matched seed and changing occupancy, identical input ordering and view state.
// The reference is frozen before optimization; never update it merely to make parity pass.
const stages=['dead-end','scrap-city','terminal','gridlock','training','final'];
const rng=seed=>({next:()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},state:()=>seed});
const kinds=['car','bike','truck','interceptor','elite','boss','warden','overlord'];
const margins=kinds.map(kind=>vehicleClearance({kind,size:enemyTypes[kind].size*VEHICLE_SCALE}));
const stats=a=>{a.sort((x,y)=>x-y);return {meanMs:+(a.reduce((n,v)=>n+v,0)/a.length).toFixed(4),p95Ms:+a[Math.ceil(a.length*.95)-1].toFixed(4),maxMs:+a.at(-1).toFixed(4)}};
const rows=[];
for(const stage of stages){
 const road=roadRuntimeCache.get(stage),points=createRoadSpawnCandidates(road,{immutable:true}),route=createTitleRoute(road);
 for(const mode of ['2d','3d'])for(const [width,height] of [[1280,720],[390,844]]){
  const times=[[],[]];let requests=0,successes=0,failures=0,relocations=0;
  for(const count of [0,200,350]){
   for(let batch=0;batch<4;batch++){
    const pose=route.pose(route.length*(batch+.5)/4),player={x:pose.x,z:pose.z},camera=createRoadCamera(player);
    camera.angle=pose.yaw+batch*.3;camera.distance=33+batch*4;
    const view=roadSpawnView(camera,width,height,mode),initial=[],seed=rng(913+batch);
    const shuffled=points.slice();for(let i=shuffled.length-1;i>0;i--){const j=Math.floor(seed.next()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]]}
    for(let i=0;i<count;i++){
     const margin=margins[i%margins.length],p=shuffled.find(p=>road.contains(p,margin)&&Math.hypot(p.x-player.x,p.z-player.z)>18&&initial.every(q=>Math.hypot(q.x-p.x,q.z-p.z)>margin+q.margin));
     assert.ok(p,stage+' fixture capacity '+i);initial.push({...p,margin});
    }
    const states=[initial.map(p=>({...p})),initial.map(p=>({...p}))],randoms=[rng(481+batch),rng(481+batch)];
    for(let i=0;i<16;i++){
     const relocate=count>0&&i%2===1,margin=margins[Math.floor(i/2)%margins.length],maxDistance=relocate?92:150;
     // Remove the relocating vehicle from its own occupancy list, just as the live service does.
     const index=relocate?Math.floor(i/2)%count:-1;
     const result=[];
     for(const side of (i%2?[1,0]:[0,1])){
      const occupied=index>=0?states[side].filter((_,j)=>j!==index):states[side];
      const m=index>=0?states[side][index].margin:margin;
      const t=performance.now(),p=(side===0?referenceSpawnPosition:roadSpawnPosition)(road,points,view,player,m,{random:randoms[side].next,occupied,maxDistance});times[side].push(performance.now()-t);result[side]=p;
      if(p){assert.ok(road.contains(p,m)&&!roadSpawnVisible(view,p,m,48));assert.ok(occupied.every(q=>Math.hypot(q.x-p.x,q.z-p.z)>m+q.margin));if(index>=0)states[side][index]={...p,margin:m};else states[side].push({...p,margin:m})}
     }
     assert.deepEqual(result[1],result[0],stage+' exact spawn parity');assert.equal(randoms[0].state(),randoms[1].state(),stage+' RNG parity');assert.deepEqual(states[0],states[1]);
     requests++;relocations+=Number(relocate);successes+=Number(!!result[0]);failures+=Number(!result[0]);
    }
   }
  }
  rows.push({stage,mode,width,height,requests,successes,failures,relocations,reference:stats(times[0]),production:stats(times[1])});
 }
}
assert.ok(rows.some(r=>r.successes>0));console.log('P1.4 matched spawn baseline '+JSON.stringify(rows));
