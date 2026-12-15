// FF1: immutable-by-interface, world-aligned static road surface samples.
// The authoritative road runtime, not the centerline graph, determines walkability.
import {sweepRoadBoundary} from './road-sweep.mjs';
const cache=new WeakMap();
export function createRoadSurfaceGrid(road,{cellSize=2,maxCells=1000000}={}){
 if(!road?.bounds||typeof road.contains!=='function'||!Number.isFinite(cellSize)||cellSize<=0||!Number.isInteger(maxCells)||maxCells<1)throw Error('Invalid surface grid settings');
 const {x0,x1,z0,z1}=road.bounds;
 if(![x0,x1,z0,z1].every(Number.isFinite)||x1<=x0||z1<=z0)throw Error('Invalid road bounds');
 const minX=Math.floor(x0/cellSize),minZ=Math.floor(z0/cellSize);
 const width=Math.ceil(x1/cellSize)-minX,depth=Math.ceil(z1/cellSize)-minZ,count=width*depth;
 if(!Number.isSafeInteger(count)||count>maxCells)throw Error('Surface grid exceeds cell budget');
 const open=new Uint8Array(count),links=new Uint8Array(count);
 // Stable bit order: E, S, W, N, SE, SW, NW, NE. Opposite links are symmetric.
 const directions=Object.freeze([[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[-1,-1],[1,-1]].map(Object.freeze));
 const valid=i=>Number.isInteger(i)&&i>=0&&i<count;
 function index(x,z){return Number.isInteger(x)&&Number.isInteger(z)&&x>=0&&x<width&&z>=0&&z<depth?z*width+x:-1}
 function center(i){return valid(i)?{x:(minX+i%width+.5)*cellSize,z:(minZ+Math.floor(i/width)+.5)*cellSize}:null}
 function cellAt(p){return p&&Number.isFinite(p.x)&&Number.isFinite(p.z)?index(Math.floor(p.x/cellSize)-minX,Math.floor(p.z/cellSize)-minZ):-1}
 let openCount=0,edgeCount=0;
 for(let i=0;i<count;i++)if(road.contains(center(i))){open[i]=1;openCount++}
 // A center sample alone cannot prove an edge is traversable. Certify the
 // segment against the actual contour, with a tiny positive sweep radius.
 const epsilon=Math.min(.001,cellSize*.001);
 function clear(a,b){return road.contains(a,epsilon)&&road.contains(b,epsilon)&&(road.clearInteriorMotion?.(a,b,epsilon)||!sweepRoadBoundary(road.boundary,a,b,epsilon,road.boundaryIndex))}
 for(let i=0;i<count;i++){
  if(!open[i])continue;
  const x=i%width,z=Math.floor(i/width),a=center(i);
  for(const d of [0,1,4,5]){
   const [dx,dz]=directions[d],j=index(x+dx,z+dz);
   if(j<0||!open[j])continue;
   if(dx&&dz&&(!open[index(x+dx,z)]||!open[index(x,z+dz)]))continue;
   if(!clear(a,center(j)))continue;
   const opposite=d<4?(d+2)%4:4+(d-4+2)%4;
   links[i]|=1<<d;links[j]|=1<<opposite;edgeCount++;
  }
 }
 function neighbor(i,d){if(!valid(i)||!Number.isInteger(d)||d<0||d>=8||!(links[i]&(1<<d)))return -1;const [dx,dz]=directions[d];return index(i%width+dx,Math.floor(i/width)+dz)}
 return Object.freeze({cellSize,minX,minZ,width,depth,count,openCount,edgeCount,directions,index,center,cellAt,isOpen:i=>valid(i)&&open[i]===1,neighbor,linkMask:i=>valid(i)?links[i]:0,bytes:open.byteLength+links.byteLength});
}
export function getRoadSurfaceGrid(road,options={}){
 const {cellSize=2,maxCells=1000000}=options;
 if(!Number.isInteger(maxCells)||maxCells<1)throw Error('Invalid surface grid budget');
 let grids=cache.get(road);if(!grids){grids=new Map();cache.set(road,grids)}
 let grid=grids.get(cellSize);
 if(grid){if(grid.count>maxCells)throw Error('Surface grid exceeds cell budget');return grid}
 grid=createRoadSurfaceGrid(road,{cellSize,maxCells});grids.set(cellSize,grid);return grid;
}
