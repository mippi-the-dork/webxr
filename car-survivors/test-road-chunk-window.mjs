import assert from 'node:assert/strict';
import {roadRuntimeCache} from './road-runtime.mjs';
import {getRoadSurfaceGrid} from './road-surface-grid.mjs';
import {createRoadChunkWindow,roadCameraGroundBounds} from './road-chunk-window.mjs';
import {createRoadCamera,roadCameraWorld} from './road-camera.mjs';
import {roadSpawnView} from './road-spawn.mjs';
const results=[];
for(const id of ['scrap-city','terminal','gridlock','training','final']){
 const road=roadRuntimeCache.get(id),g=getRoadSurfaceGrid(road),nodes=road.map.graph.nodes;
 let samples=0,min=Infinity,max=0,sum=0,reuses=0;
 for(const mode of ['2d','3d'])for(const [width,height] of [[1280,720],[720,1280],[1920,720]])for(const fraction of [0,.25,.5,.75]){
  const p=nodes[Math.floor((nodes.length-1)*fraction)],cam=createRoadCamera(p,{angle:fraction*Math.PI*2-Math.PI/2,distance:33}),view=roadSpawnView(cam,width,height,mode);
  const manager=createRoadChunkWindow(g),win=manager.update(view,p),b=roadCameraGroundBounds(view);
  assert.ok(win.contains(g.cellAt(p)));assert.equal(manager.update(view,p),win);reuses++;
  assert.ok(win.count<=g.count&&win.count<=65536);
  for(let i=0;i<win.count;i+=17){const j=win.globalIndex(i);assert.ok(win.contains(j));assert.equal(win.localIndex(j),i)}
  assert.equal(win.globalIndex(-1),-1);assert.equal(win.localIndex(-1),-1);
  // Every static cell within the requested gameplay region must be covered.
  for(let i=0;i<g.count;i+=11){
   const c=g.center(i);
   if(c.x>=Math.min(b.x0-40,p.x-100)&&c.x<=Math.max(b.x1+40,p.x+100)&&c.z>=Math.min(b.z0-40,p.z-100)&&c.z<=Math.max(b.z1+40,p.z+100))assert.ok(win.contains(i),id+' missing required cell');
  }
  samples++;sum+=win.count;min=Math.min(min,win.count);max=Math.max(max,win.count);
  manager.reset();assert.equal(manager.current(),null);
 }
 results.push({id,fullCells:g.count,samples,minCells:min,maxCells:max,meanCells:Math.round(sum/samples),meanReduction:1-sum/samples/g.count,reuses});
}
// Ground projection verified independently using perspective ray geometry.
const view=roadSpawnView(createRoadCamera({x:10,z:-20},{angle:.37,distance:33}),1280,720,'3d'),b=roadCameraGroundBounds(view),tan=Math.tan(Math.PI/8);
for(const y of [-1,1])for(const x of [-1,1]){
 const vertical=(-1+y*tan)/Math.SQRT2,forward=(1+y*tan)/Math.SQRT2,t=-view.distance/vertical;
 const p=roadCameraWorld(view,t*x*tan*view.width/view.height,-view.distance+t*forward);
 assert.ok(p.x>=b.x0-1e-8&&p.x<=b.x1+1e-8&&p.z>=b.z0-1e-8&&p.z<=b.z1+1e-8);
}
const g=getRoadSurfaceGrid(roadRuntimeCache.get('training')),p=g.center(Math.floor(g.count/2)),manager=createRoadChunkWindow(g,{maxActiveCells:1});
assert.throws(()=>manager.update(roadSpawnView(createRoadCamera(p),1280,720,'2d'),p),/budget/);
assert.equal(manager.current(),null);
console.log('FF3 camera-relative chunk windows '+JSON.stringify(results));
