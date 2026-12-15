// FF3: world-aligned chunk windows over the immutable static surface grid.
// Keep the player, gameplay camera footprint and offscreen approach buffer
// inside the active window; never use the debug overview camera here.
import {roadCameraWorld} from './road-camera.mjs';
export function roadCameraGroundBounds(view){
 if(!view||![view.x,view.z,view.angle,view.distance,view.width,view.height].every(Number.isFinite)||view.distance<=0||view.width<=0||view.height<=0||!['2d','3d'].includes(view.mode))throw Error('Invalid navigation camera');
 const points=[];
 if(view.mode==='2d'){
  if(!Number.isFinite(view.scale)||view.scale<=0)throw Error('Invalid camera scale');
  for(const u of [-view.width/2/view.scale,view.width/2/view.scale])for(const v of [-view.height/2/view.scale,view.height/2/view.scale])points.push(roadCameraWorld(view,u,v));
 }else{
  // 45 degree vertical FOV, camera at height=distance looking down 45 degrees.
  // Intersect the four corner rays with the ground. All rays point downward.
  const tan=Math.tan(Math.PI/8),aspect=view.width/view.height,d=view.distance;
  for(const y of [-tan,tan]){
   const v=2*d*y/(1-y),depth=(2*d+v)/Math.SQRT2;
   for(const x of [-tan*aspect,tan*aspect])points.push(roadCameraWorld(view,x*depth,v));
  }
 }
 return {x0:Math.min(...points.map(p=>p.x)),x1:Math.max(...points.map(p=>p.x)),z0:Math.min(...points.map(p=>p.z)),z1:Math.max(...points.map(p=>p.z))};
}
export function createRoadChunkWindow(grid,{chunkCells=16,buffer=40,minRadius=100,maxActiveCells=65536,hysteresis=8,fullMap=false}={}){
 if(!grid||!Number.isInteger(chunkCells)||chunkCells<1||!Number.isInteger(maxActiveCells)||maxActiveCells<1||![buffer,minRadius,hysteresis].every(v=>Number.isFinite(v)&&v>=0))throw Error('Invalid chunk window settings');
 const size=grid.cellSize,columns=Math.ceil(grid.width/chunkCells),rows=Math.ceil(grid.depth/chunkCells);
 let current=null,revision=0;
 const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
 function update(view,player){
  if(!player||![player.x,player.z].every(Number.isFinite))throw Error('Invalid navigation player');
  const b=roadCameraGroundBounds(view),required={
   x0:Math.min(b.x0-buffer,player.x-minRadius),x1:Math.max(b.x1+buffer,player.x+minRadius),
   z0:Math.min(b.z0-buffer,player.z-minRadius),z1:Math.max(b.z1+buffer,player.z+minRadius)
  };
  function rect(pad){
   return {
    cx0:clamp(Math.floor(((required.x0-pad)/size-grid.minX)/chunkCells),0,columns-1),
    cx1:clamp(Math.floor(((required.x1+pad)/size-grid.minX)/chunkCells),0,columns-1),
    cz0:clamp(Math.floor(((required.z0-pad)/size-grid.minZ)/chunkCells),0,rows-1),
    cz1:clamp(Math.floor(((required.z1+pad)/size-grid.minZ)/chunkCells),0,rows-1)
   };
  }
  const whole={cx0:0,cx1:columns-1,cz0:0,cz1:rows-1};
  const inner=fullMap?whole:rect(0),outer=fullMap?whole:rect(hysteresis);
  const covers=(a,b)=>a.cx0<=b.cx0&&a.cx1>=b.cx1&&a.cz0<=b.cz0&&a.cz1>=b.cz1;
  // Retain the previous window while it covers the required region, but
  // release obsolete chunks rather than growing without bound.
  if(current&&covers(current,inner)&&covers(outer,current))return current;
  function dimensions(r){
   const x0=r.cx0*chunkCells,z0=r.cz0*chunkCells,x1=Math.min(grid.width,(r.cx1+1)*chunkCells),z1=Math.min(grid.depth,(r.cz1+1)*chunkCells);
   return {x0,z0,x1,z1,width:x1-x0,depth:z1-z0,count:(x1-x0)*(z1-z0)};
  }
  let r=outer,d=dimensions(r);
  if(d.count>maxActiveCells){r=inner;d=dimensions(r)}
  // No silent truncation of the requested visible region. Caller can select
  // a coarser resolution or the reference navigation if the budget is exceeded.
  if(d.count>maxActiveCells)throw Error('Active navigation window exceeds cell budget');
  if(current&&current.cx0===r.cx0&&current.cx1===r.cx1&&current.cz0===r.cz0&&current.cz1===r.cz1)return current;
  const contains=i=>Number.isInteger(i)&&i>=0&&i<grid.count&&i%grid.width>=d.x0&&i%grid.width<d.x1&&Math.floor(i/grid.width)>=d.z0&&Math.floor(i/grid.width)<d.z1;
  const localIndex=i=>contains(i)?(Math.floor(i/grid.width)-d.z0)*d.width+i%grid.width-d.x0:-1;
  const globalIndex=i=>Number.isInteger(i)&&i>=0&&i<d.count?grid.index(d.x0+i%d.width,d.z0+Math.floor(i/d.width)):-1;
  current=Object.freeze({...r,...d,revision:++revision,chunkCount:(r.cx1-r.cx0+1)*(r.cz1-r.cz0+1),contains,localIndex,globalIndex});
  return current;
 }
 return Object.freeze({grid,chunkCells,chunkSize:chunkCells*size,update,current:()=>current,reset(){current=null}});
}
