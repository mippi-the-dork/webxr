// FF2: shared static clearance data and conservative size-class connections.
import {getRoadSurfaceGrid} from './road-surface-grid.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';
import {sweepRoadBoundary} from './road-sweep.mjs';
const cache=new WeakMap();
// Capped clearance is enough for the largest requested footprint. Quantize
// downward so the stored value never grants more clearance than geometry.
export function createRoadClearanceMap(road,grid,{maxClearance=12,precision=.01}={}){
 if(!Number.isFinite(maxClearance)||maxClearance<=0||!Number.isFinite(precision)||precision<=0||maxClearance/precision>65535)throw Error('Invalid clearance map settings');
 const values=new Uint16Array(grid.count),cap=Math.floor(maxClearance/precision);
 if(!cap)throw Error('Clearance cap below precision');
 for(let i=0;i<grid.count;i++){
  if(!grid.isOpen(i))continue;
  const p=grid.center(i);
  const nearby=road.boundaryIndex.query(p.x-maxClearance,p.z-maxClearance,p.x+maxClearance,p.z+maxClearance);
  let best=maxClearance*maxClearance;
  for(const s of nearby){
   const dx=s.b.x-s.a.x,dz=s.b.z-s.a.z,l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((p.x-s.a.x)*dx+(p.z-s.a.z)*dz)/l)):0;
   const x=p.x-s.a.x-t*dx,z=p.z-s.a.z-t*dz;best=Math.min(best,x*x+z*z);
  }
  values[i]=Math.min(cap,Math.floor(Math.sqrt(best)/precision));
 }
 const valid=i=>Number.isInteger(i)&&i>=0&&i<grid.count;
 const clearance=i=>valid(i)?values[i]*precision:0;
 const classes=new Map();
 function forRadius(radius){
  if(!Number.isFinite(radius)||radius<=0||radius>cap*precision)throw Error('Invalid clearance radius');
  if(classes.has(radius))return classes.get(radius);
  const links=new Uint8Array(grid.count);
  const open=i=>grid.isOpen(i)&&clearance(i)>=radius;
  let openCount=0,edgeCount=0;
  for(let i=0;i<grid.count;i++){
   if(!open(i))continue;openCount++;
   const a=grid.center(i);
   for(const d of [0,1,4,5]){
    const j=grid.neighbor(i,d);if(j<0||!open(j))continue;
    const [dx,dz]=grid.directions[d];
    if(dx&&dz&&(!open(grid.index(i%grid.width+dx,Math.floor(i/grid.width)))||!open(grid.index(i%grid.width,Math.floor(i/grid.width)+dz))))continue;
    const b=grid.center(j);
    // Exact swept test, not only endpoint clearance. Fast interior certificate
    // avoids expensive contour checks for most cells.
    if(!road.clearInteriorMotion?.(a,b,radius)&&sweepRoadBoundary(road.boundary,a,b,radius,road.boundaryIndex))continue;
    const opposite=d<4?(d+2)%4:4+(d-4+2)%4;
    links[i]|=1<<d;links[j]|=1<<opposite;edgeCount++;
   }
  }
  const result=Object.freeze({grid,radius,openCount,edgeCount,clearance,isOpen:open,neighbor:(i,d)=>valid(i)&&Number.isInteger(d)&&d>=0&&d<8&&(links[i]&(1<<d))?grid.neighbor(i,d):-1,linkMask:i=>valid(i)?links[i]:0,bytes:links.byteLength});
  classes.set(radius,result);return result;
 }
 return Object.freeze({grid,maxClearance:cap*precision,precision,clearance,forRadius,bytes:values.byteLength});
}
// Group actual roster footprints by sorted quantiles, always rounding UP to
// the largest footprint in each group. Unknown/custom sizes never undershoot.
export function createVehicleClearanceCategories(vehicles,{count=3,quantum=.25}={}){
 if(!Array.isArray(vehicles)||!vehicles.length||!Number.isInteger(count)||count<1||!Number.isFinite(quantum)||quantum<=0)throw Error('Invalid clearance categories');
 const sizes=vehicles.map(vehicleClearance).sort((a,b)=>a-b);
 if(!sizes.every(v=>Number.isFinite(v)&&v>0))throw Error('Invalid vehicle footprint');
 const radii=Object.freeze([...new Set(Array.from({length:Math.min(count,sizes.length)},(_,i)=>Math.ceil(sizes[Math.ceil((i+1)*sizes.length/Math.min(count,sizes.length))-1]/quantum)*quantum))]);
 return Object.freeze({radii,radiusFor(vehicle){const r=vehicleClearance(vehicle);if(!Number.isFinite(r)||r<=0)throw Error('Invalid vehicle footprint');return radii.find(v=>v>=r)??Math.ceil(r/quantum)*quantum}});
}
export function getRoadClearanceMap(road,{cellSize=2,maxClearance=12,precision=.01}={}){
 const grid=getRoadSurfaceGrid(road,{cellSize});let maps=cache.get(grid);
 if(!maps){maps=new Map();cache.set(grid,maps)}
 const key=maxClearance+':'+precision;
 if(!maps.has(key))maps.set(key,createRoadClearanceMap(road,grid,{maxClearance,precision}));
 return maps.get(key);
}
