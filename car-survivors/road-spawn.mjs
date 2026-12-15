// Camera-relative authored-road spawn candidates. No fallback to visible positions.
import {roadCameraLocal} from './road-camera.mjs';
export function roadSpawnView(camera,width,height,mode='3d'){
 width=Math.max(1,width);height=Math.max(1,height);
 return {...camera,width,height,mode,scale:Math.min(width/78,height/51)*33/camera.distance};
}
export function roadSpawnVisible(view,p,margin=0,padding=48){
 const [u,v]=roadCameraLocal(view,p.x,p.z);
 if(view.mode==='2d')return Math.abs(u)*view.scale<=view.width/2+padding+margin*view.scale&&Math.abs(v)*view.scale<=view.height/2+padding+margin*view.scale;
 // Conservative projection of the vehicle's enclosing box, including tall mounts.
 const tan=Math.tan(Math.PI/8),aspect=view.width/view.height;
 let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
 for(const x of [u-margin,u+margin])for(const z of [v-margin,v+margin])for(const y of [0,5]){
  const depth=(2*view.distance+z-y)/Math.SQRT2;
  if(depth<=.1)return true; // conservative near-plane rejection
  const px=x/(depth*tan*aspect)*view.width/2,py=(z+y)/Math.SQRT2/(depth*tan)*view.height/2;
  minX=Math.min(minX,px);maxX=Math.max(maxX,px);minY=Math.min(minY,py);maxY=Math.max(maxY,py);
 }
 return minX<=view.width/2+padding&&maxX>=-view.width/2-padding&&minY<=view.height/2+padding&&maxY>=-view.height/2-padding;
}
export function createRoadSpawnCandidates(road,{step=6}={}){
 if(!Number.isFinite(step)||step<=0)throw Error('Invalid spawn sample step');
 const {nodes,edges,width}=road.map.graph,points=[];
 for(const e of edges){
  const a=nodes[e.a],b=nodes[e.b],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
  if(!len)continue;
  const n=Math.max(1,Math.ceil(len/step));
  for(let i=0;i<n;i++)for(const lane of [-.28,0,.28]){
   const t=(i+.5)/n,offset=lane*width;
   points.push({x:a.x+dx*t-dz/len*offset,z:a.z+dz*t+dx/len*offset});
  }
 }
 return points;
}
export function roadSpawnPosition(road,points,view,player,margin,{random=Math.random,occupied=[],minDistance=18,maxDistance=150,padding=48}={}){
 const eligible=[];
 for(const p of points){
  const d=Math.hypot(p.x-player.x,p.z-player.z);
  if(d<minDistance||d>maxDistance||roadSpawnVisible(view,p,margin,padding)||!road.contains(p,margin))continue;
  eligible.push({p,d});
 }
 if(!eligible.length)return null;
 eligible.sort((a,b)=>a.d-b.d);
 // Select from the closest offscreen band, with modest distribution.
 const limit=eligible[0].d+24;
 const nearby=eligible.filter(q=>q.d<=limit);
 const start=Math.min(nearby.length-1,Math.floor(random()*nearby.length));
 for(let i=0;i<nearby.length;i++){
  const p=nearby[(start+i)%nearby.length].p;
  if(occupied.every(e=>Math.hypot(e.x-p.x,e.z-p.z)>margin+(e.margin??margin)))return {...p};
 }
 return null;
}
