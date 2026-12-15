import {trackPoint,trackCoords,constrain,normal,radiusAt,slope} from './track.mjs';
import {sound} from './audio-events.mjs';
export const ROAD_CAP=12,ROAD_PART_CAP=192;
const plans={'dead-end':['pothole','pothole','construction'],training:['pothole'],terminal:['pothole','construction','pothole','collapse'],'scrap-city':['construction','pothole','collapse','pothole'],gridlock:['collapse','construction','pothole','construction','pothole'],final:['collapse','pothole','construction','collapse','pothole','construction']};
export function makeRoadObstacles(stage){const plan=plans[stage]||plans['dead-end'];return plan.map((kind,i)=>{const a=(i+.55)*Math.PI*2/plan.length,lane=kind==='pothole'?94+(i%3)*6:i%2?109:91,radius=kind==='pothole'?1.6:kind==='collapse'?6:4.6;return {id:i,kind,a,lane,radius,...trackPoint(a,lane)}})}
// Collision is circular, with a continuous open lane on the opposite side.
export function roadBlocked(p,obstacles,margin=.7){return (obstacles||[]).find(o=>o.kind!=='pothole'&&Math.hypot(p.x-o.x,p.z-o.z)<o.radius+margin)}
export function resolveRoadMotion(s,p,previous,dt,player=false){const obstacles=s.roadObstacles||[];p.potholeTimer=Math.max(0,(p.potholeTimer||0)-dt);const hole=obstacles.find(o=>o.kind==='pothole'&&Math.hypot(p.x-o.x,p.z-o.z)<o.radius+.45);if(hole&&p.lastPothole!==hole.id){p.lastPothole=hole.id;p.potholeTimer=.65;p.velocity*=.22;if(player){s.metrics.potholeHits=(s.metrics.potholeHits||0)+1;sound(s,'pothole',p.x,p.z)}}else if(!hole)p.lastPothole=null;const blocked=s.roadSession?null:roadBlocked(p,obstacles);if(blocked){const dx=p.x-blocked.x,dz=p.z-blocked.z,l=Math.hypot(dx,dz);const fallback=normal(blocked.a),nx=l>.001?dx/l:fallback.x,nz=l>.001?dz/l:fallback.z;const q=constrain(blocked.x+nx*(blocked.radius+.75),blocked.z+nz*(blocked.radius+.75),.75);if(!roadBlocked(q,obstacles))Object.assign(p,q);else Object.assign(p,previous);if(player&&p.velocity>3){s.metrics.roadCollisions=(s.metrics.roadCollisions||0)+1;sound(s,'ram-blocked',p.x,p.z,{severity:Math.min(1,p.velocity/22),road:true})}p.velocity*=.18}if(player&&p.potholeTimer>0)s.hazardNotice='POTHOLE · TRACTION RECOVERING'}
export function roadSpeed(p){return p.potholeTimer>0?.35+.65*(1-p.potholeTimer/.65):1}
// Commit to a passing lane and travel direction until the whole obstacle is behind us.
// Track-relative distances account for the varying radius and slope of the circuit.
const angleDelta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const arcScale=a=>Math.hypot(radiusAt(a),slope(a));
export function avoidRoadObstacle(e,target,obstacles){
 const q=trackCoords(e.x,e.z),scale=arcScale(q.a),list=obstacles||[];
 if(e.roadBypass){
  const b=e.roadBypass,o=list.find(v=>v.id===b.id&&v.kind!=='pothole');
  if(o){
   const progress=angleDelta(q.a,o.a)*arcScale(o.a)*b.dir;
   if(progress<b.clearance&&progress> -65){
    return {...target,a:q.a+b.dir*.035,r:b.lane};
   }
  }
  e.roadBypass=null;
 }
 const travel=angleDelta(target.a,q.a)*scale;
 let chosen=null,nearest=Infinity;
 for(const o of list){
  if(o.kind==='pothole')continue;
  const along=angleDelta(o.a,q.a)*scale,dist=Math.abs(along),dir=Math.sign(travel)||Math.sign(along)||1;
  const near=Math.hypot(e.x-o.x,e.z-o.z)<o.radius+3;
  if(!near&&(along*dir<0||dist>Math.abs(travel)+o.radius||dist>o.radius+18))continue;
  const t=Math.min(1,dist/Math.max(1,Math.abs(travel))),predicted=q.r+(target.r-q.r)*t;
  if(!near&&Math.min(Math.abs(q.r-o.lane),Math.abs(predicted-o.lane),Math.abs(target.r-o.lane))>o.radius+4)continue;
  if(dist<nearest){nearest=dist;chosen={o,dir}}
 }
 if(!chosen)return target;
 const {o,dir}=chosen,lane=o.lane<100?112:88;
 e.roadBypass={id:o.id,dir,lane,clearance:o.radius+5};
 return {...target,a:q.a+dir*.035,r:lane};
}
const roadPartCache=new WeakMap();
export function roadParts(o){if(roadPartCache.has(o))return roadPartCache.get(o);const parts=[],add=(x,z,y,w,h,l,color)=>parts.push({x,z,y,w,h,l,color});if(o.kind==='pothole'){add(o.x,o.z,.024,3.2,.035,2.3,0x141219);roadPartCache.set(o,parts);return parts}const n=normal(o.a),tx=-n.z,tz=n.x;add(o.x,o.z,.035,o.radius*1.8,.05,o.radius*1.8,o.kind==='collapse'?0x17141b:0x50443d);for(let j=0;j<8;j++){const a=j*Math.PI/4,x=o.x+Math.cos(a)*o.radius*.84,z=o.z+Math.sin(a)*o.radius*.84;add(x,z,.32,.64,.64,.64,j%2?0xd2a465:0x493a32);if(o.kind==='construction')add(x,z,.74,.75,.18,.75,0xd6ad6d)}roadPartCache.set(o,parts);return parts}
