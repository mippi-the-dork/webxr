import assert from 'node:assert/strict';
import {flowTrafficPolicy} from './road-flow-traffic-policy.mjs';
import {createRoadTraffic} from './road-traffic.mjs';
import {roadRuntimeCache} from './road-runtime.mjs';
import {createRoadCamera} from './road-camera.mjs';
import {roadSpawnView} from './road-spawn.mjs';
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
