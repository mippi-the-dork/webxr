import assert from 'node:assert/strict';
import {flowTrafficPolicy} from './road-flow-traffic-policy.mjs';
import {createRoadTraffic} from './road-traffic.mjs';
import {roadRuntimeCache} from './road-runtime.mjs';
import {createRoadCamera,roadCameraWorld} from './road-camera.mjs';
import {roadSpawnView,roadSpawnVisible,recycleRoadEnemies} from './road-spawn.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';
import {enemyTypes} from './director.mjs';
import {VEHICLE_SCALE} from './driving.mjs';
const road=roadRuntimeCache.get('gridlock'),nodes=road.map.graph.nodes;
const player=nodes.reduce((a,b)=>a.x+a.z<b.x+b.z?a:b),cam=createRoadCamera(player),view=roadSpawnView(cam,1280,720,'2d');
const spec={kind:'boss',size:enemyTypes.boss.size*VEHICLE_SCALE,hp:10,speed:4.5,mass:1};
assert.equal(flowTrafficPolicy(view,player,{...spec,...player}).strength,1);
const far=nodes.filter(n=>road.contains(n,vehicleClearance(spec)+2)).sort((a,b)=>Math.hypot(b.x-player.x,b.z-player.z)-Math.hypot(a.x-player.x,a.z-player.z))[0];
assert.ok(far);assert.equal(flowTrafficPolicy(view,player,{...spec,...far}).strength,.12);
const rows=[];
for(const adaptive of [false,true]){
 const enemies=[{...spec,x:far.x-.1,z:far.z},{...spec,x:far.x+.1,z:far.z}];
 const starts=enemies.map(e=>({...e})),traffic=createRoadTraffic(road,{spacing:1.05,correctionSpeed:8,deepOverlapBoost:1});
 const q=traffic.separate(enemies,1/30,adaptive?{policyFor:e=>flowTrafficPolicy(view,player,e)}:undefined);
 const correction=enemies.reduce((sum,e,i)=>sum+Math.hypot(e.x-starts[i].x,e.z-starts[i].z),0);
 assert.ok(correction>0);for(const e of enemies)assert.ok(road.contains(e,vehicleClearance(e)));
 rows.push({adaptive,correction,overlaps:q.overlaps});
}
assert.ok(rows[1].correction<rows[0].correction*.5);
console.log('Flow offscreen traffic policy '+JSON.stringify(rows));

// Near-plane regression: behind-camera traffic must not remain full-strength.
const view3=roadSpawnView(cam,1280,720,'3d');
const behind=roadCameraWorld(cam,0,-150),crossing=roadCameraWorld(cam,0,-2*cam.distance);
assert.equal(roadSpawnVisible(view3,behind,3,160),false);
assert.equal(roadSpawnVisible(view3,crossing,3,160),true);
assert.equal(flowTrafficPolicy(view3,player,{...spec,...behind}).strength,.12);
// Failed spawn searches must count against a separate work budget.
const group=Array.from({length:20},()=>({...spec,...far,kind:'truck'}));
const result=recycleRoadEnemies(road,[],view,player,group,0,{marginFor:vehicleClearance,budget:4,attemptBudget:8});
assert.equal(result.attempted,8);assert.equal(result.unavailable,8);assert.equal(result.deferred,12);assert.equal(result.moved,0);
console.log('Flow offscreen visibility and recycle work budget '+JSON.stringify(result));

// Matched original policy over camera angles, viewport sizes and near-plane crossings.
let parity=0;
for(const mode of ['2d','3d'])for(const angle of [0,.7,2.1,-1.4])for(const [width,height] of [[1280,720],[390,844]]){
 const v={...roadSpawnView(cam,width,height,mode),angle};
 for(let x=-180;x<=180;x+=9)for(let z=-180;z<=180;z+=9){
  const e={...spec,x:player.x+x,z:player.z+z},m=vehicleClearance(e),d=Math.hypot(x,z);
  const expected=d<=30||roadSpawnVisible(v,e,m,48)?1:d<=55||roadSpawnVisible(v,e,m,160)?.45:.12;
  assert.equal(flowTrafficPolicy(v,player,e).strength,expected);parity++;
 }
}
console.log('P2.4 traffic visibility parity '+parity);
