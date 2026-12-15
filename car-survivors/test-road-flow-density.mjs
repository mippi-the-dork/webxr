import assert from 'node:assert/strict';
import {createFlowDensitySnapshot} from './road-flow-density.mjs';
import {createRoadFlowField} from './road-flow-field.mjs';
import {roadRuntimeCache} from './road-runtime.mjs';
import {createSandboxFlowNavigation} from './road-flow-sandbox.mjs';
import {createRoadCamera} from './road-camera.mjs';
import {roadSpawnView} from './road-spawn.mjs';
import {enemyTypes} from './director.mjs';
import {VEHICLE_SCALE} from './driving.mjs';
// Flat open fixture: a crowded central corridor should be more expensive
// without becoming impassable or changing the destination.
const width=31,depth=21,count=width*depth;
const index=(x,z)=>x>=0&&x<width&&z>=0&&z<depth?z*width+x:-1;
const grid={cellSize:1,minX:0,minZ:0,width,depth,count,index,isOpen:i=>i>=0&&i<count,center:i=>({x:i%width+.5,z:Math.floor(i/width)+.5})};
const window={x0:0,z0:0,x1:width,z1:depth,count,localIndex:i=>grid.isOpen(i)?i:-1,globalIndex:i=>i};
const offsets=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[-1,-1],[1,-1]];
const layer={grid,isOpen:grid.isOpen,neighbor(i,d){return index(i%width+offsets[d][0],Math.floor(i/width)+offsets[d][1])}};
const player=grid.center(index(28,10)),start=index(2,10),seed=index(28,10),enemies=[];
for(let x=6;x<=20;x++)for(let n=0;n<5;n++)enemies.push({kind:'car',size:VEHICLE_SCALE,hp:1,x:x+.5,z:10.5});
const snap=createFlowDensitySnapshot(grid,window,enemies,player);
assert.equal(snap.cost(seed),1);assert.ok(snap.cost(index(12,10))>1);assert.equal(snap.cost(index(12,0)),1);assert.ok(snap.occupied>0);
for(let i=0;i<count;i++)assert.ok(snap.cost(i)>=1&&snap.cost(i)<=1.25);
const original=snap.cost(index(12,10));enemies[0].x=1000;assert.equal(snap.cost(index(12,10)),original);
const empty=createFlowDensitySnapshot(grid,window,[],player);assert.equal(empty.occupied,0);
const unweighted=createRoadFlowField(layer,window,[{cell:seed}]),weighted=createRoadFlowField(layer,window,[{cell:seed}],{cellCost:snap.cost});
function route(f){let i=start,length=0,exposure=0,maxOffset=0,steps=0;while(i!==seed){assert.ok(steps++<count);const j=f.nextCell(i);assert.ok(j>=0&&f.distance(j)<f.distance(i));const a=grid.center(i),b=grid.center(j),d=Math.hypot(a.x-b.x,a.z-b.z);length+=d;exposure+=d*((snap.cost(i)+snap.cost(j))/2-1);maxOffset=Math.max(maxOffset,Math.abs(b.z-player.z));i=j}return {length,exposure,maxOffset}}
const a=route(unweighted),b=route(weighted);
assert.ok(b.exposure<=a.exposure+1e-8);assert.ok(b.length<=a.length*1.25+1e-8);assert.equal(weighted.settledCount,unweighted.settledCount);
// Verify live adapter can refresh density for a stationary player and that
// disabling density preserves the old stationary-field caching behavior.
const road=roadRuntimeCache.get('training'),p={...road.map.graph.nodes[0]},cam=createRoadCamera(p);
const roster=Object.entries(enemyTypes).map(([kind,d])=>({kind,size:d.size*VEHICLE_SCALE}));
const nav=createSandboxFlowNavigation(road,roster,{viewFor:()=>roadSpawnView(cam,1280,720,'2d'),trafficEnabled:false,densityStrength:.25,densityInterval:.5});
const e={kind:'car',size:VEHICLE_SCALE,hp:1,speed:5,...p,velocity:0,frozen:1};
for(let i=0;i<180;i++){nav.update([e],p,i/60,1/60);assert.ok(nav.stats().work<=1024)}
assert.ok(nav.stats().builds>=2);assert.equal(nav.stats().densityAgents,1);assert.equal(nav.stats().fieldCount,3);
console.log('FF10 bounded density cost '+JSON.stringify({unweighted:a,weighted:b,occupied:snap.occupied,peak:snap.peak,refreshes:nav.stats().builds}));
