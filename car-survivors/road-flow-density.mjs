// FF10: soft, bounded crowd cost. A snapshot is shared by every clearance
// layer in a generation; occupancy never closes an otherwise valid cell.
import {vehicleClearance} from './vehicle-drive.mjs';
export function createFlowDensitySnapshot(grid,window,enemies,player,{strength=.25,spread=4,saturation=3,terminalRadius=8}={}){
 if(![strength,spread,saturation,terminalRadius].every(Number.isFinite)||strength<0||strength>1||spread<=0||saturation<=0||terminalRadius<0)throw Error('Invalid flow density settings');
 const values=new Float32Array(window.count),step=grid.cellSize;
 let agents=0,occupied=0,peak=0;
 if(strength>0)for(const e of enemies){
  if(!(e.hp>0)||e.entry||!Number.isFinite(e.x)||!Number.isFinite(e.z))continue;
  const radius=vehicleClearance(e),reach=spread+radius;
  if(!Number.isFinite(reach))continue;
  const x0=Math.max(window.x0,Math.floor((e.x-reach)/step)-grid.minX),x1=Math.min(window.x1-1,Math.floor((e.x+reach)/step)-grid.minX);
  const z0=Math.max(window.z0,Math.floor((e.z-reach)/step)-grid.minZ),z1=Math.min(window.z1-1,Math.floor((e.z+reach)/step)-grid.minZ);
  if(x0>x1||z0>z1)continue;
  agents++;
  for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
   const cell=grid.index(x,z);if(!grid.isOpen(cell))continue;
   const p=grid.center(cell),d=Math.hypot(p.x-e.x,p.z-e.z);
   if(d>=reach)continue;
   const i=window.localIndex(cell);
   values[i]+=Math.max(0,1-d/reach)*Math.max(.5,radius);
  }
 }
 for(let i=0;i<values.length;i++){
  const v=values[i];if(!v)continue;
  const p=grid.center(window.globalIndex(i)),d=Math.hypot(p.x-player.x,p.z-player.z);
  // Never discourage closing the last few meters toward the player.
  const fade=Math.max(0,Math.min(1,(d-terminalRadius)/spread));
  values[i]=Math.min(1,v/saturation)*fade;
  if(values[i]>0){occupied++;peak=Math.max(peak,values[i])}
 }
 return Object.freeze({agents,occupied,peak,bytes:values.byteLength,cost(cell){const i=window.localIndex(cell);return i<0?1:1+strength*values[i]}});
}
