import assert from 'node:assert/strict';
import {roadRuntimeCache} from './road-runtime.mjs';
import {withSolidRoadObstacles,connectedObstacleRoad} from './road-solid-obstacles.mjs';
import {createRoadSpawnCandidates,roadSpawnView} from './road-spawn.mjs';
import {createRoadCamera} from './road-camera.mjs';
import {createRoadFlowNavigation} from './road-flow-sandbox.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';
import {enemyTypes} from './director.mjs';
import {VEHICLE_SCALE} from './driving.mjs';
import {sweepRoadBoundary} from './road-sweep.mjs';
const rows=[];
for(const id of ['gridlock','final']){
 const base=roadRuntimeCache.get(id),points=createRoadSpawnCandidates(base,{layout:'regular'}),start=base.map.graph.nodes[0];
 const center=points.find(p=>base.contains(p,8)&&Math.hypot(p.x-start.x,p.z-start.z)>50);
 assert.ok(center);
 const road=withSolidRoadObstacles(base,[{...center,kind:'construction',radius:3}]);
 assert.ok(connectedObstacleRoad(road,start));
 const roster=Object.entries(enemyTypes).map(([kind,d])=>({kind,size:d.size*VEHICLE_SCALE}));
 for(const kind of ['car','truck','boss']){
  const d=enemyTypes[kind],spec={kind,size:d.size*VEHICLE_SCALE,hp:d.hp,speed:d.speed,velocity:0,yaw:0},margin=vehicleClearance(spec);
  // Select opposite sides of the obstacle, where direct travel is obstructed.
  let pair=null;
  for(let i=0;i<16&&!pair;i++){
   const a=i*Math.PI/8,dx=Math.cos(a)*12,dz=Math.sin(a)*12;
   const from={x:center.x+dx,z:center.z+dz},to={x:center.x-dx,z:center.z-dz};
   if(road.contains(from,3.25)&&road.contains(to,3.25)&&sweepRoadBoundary(road.boundary,from,to,margin,road.boundaryIndex))pair={from,to};
  }
  assert.ok(pair,id+'/'+kind+' obstacle fixture');
  const player={...pair.to,velocity:0,yaw:0},e={...spec,...pair.from},cam=createRoadCamera(player);
  const nav=createRoadFlowNavigation(road,roster,{viewFor:()=>roadSpawnView(cam,1280,720,'2d'),trafficEnabled:false});
  let reached=false,waiting=0,travel=0,minGap=Infinity;const tail=[];
  for(let i=0;i<1800;i++){
   const x=e.x,z=e.z,q=nav.update([e],player,i/60,1/60);waiting+=q.waiting;travel+=Math.hypot(e.x-x,e.z-z);minGap=Math.min(minGap,Math.hypot(e.x-player.x,e.z-player.z));if(i%120===0){tail.push({i,x:e.x,z:e.z,local:q.local,direct:q.direct,waiting:q.waiting});if(tail.length>5)tail.shift()}
   assert.ok(road.contains(e,margin),id+'/'+kind+'/'+i);
   if(Math.hypot(e.x-player.x,e.z-player.z)<margin+1){reached=true;break}
  }
  assert.ok(reached,id+'/'+kind+' did not bypass obstacle '+JSON.stringify({center,pair,margin,travel,minGap,tail,stats:nav.stats()}));
  rows.push({id,kind,waiting,travel,minGap,activeCells:nav.stats().activeCells});
 }
 // A remote boss must have a reachable full-map field instead of a coarse route
 // that may intersect a solid obstacle.
 const player={...start,velocity:0,yaw:0},cam=createRoadCamera(player);
 const remote=base.map.graph.nodes.filter(n=>road.contains(n,3.25)).sort((a,b)=>Math.hypot(b.x-player.x,b.z-player.z)-Math.hypot(a.x-player.x,a.z-player.z))[0];
 const boss={...remote,kind:'boss',size:enemyTypes.boss.size*VEHICLE_SCALE,hp:22,speed:4.5,velocity:0,yaw:0};
 const nav=createRoadFlowNavigation(road,roster,{viewFor:()=>roadSpawnView(cam,1280,720,'2d'),trafficEnabled:false});
 for(let i=0;i<240;i++){nav.update([boss],player,i/60,1/60);assert.ok(road.contains(boss,vehicleClearance(boss)))}
 const f=nav.debug().fields.get(3.25);assert.ok(f&&Number.isFinite(f.distance(f.layer.grid.cellAt(remote))));
 assert.equal(nav.stats().activeCells,f.layer.grid.count);assert.ok(Math.hypot(boss.x-remote.x,boss.z-remote.z)>1);
}
console.log('FF15.4c solid obstacle pursuit '+JSON.stringify(rows));
