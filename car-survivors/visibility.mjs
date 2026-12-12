import {radiusAt,trackPoint} from './track.mjs';
import {localPoint} from './controls.mjs';
// Matches the current renderers: 2D orthographic screen mapping or 45-degree perspective, camera 33 units inward and up.
// Recompute from the simulation's current angle, not the preceding rendered frame.
export function viewFor(p,view={}){const angle=view.angle??Math.atan2(p.z,p.x),mid=view.mid??radiusAt(angle),width=Math.max(1,view.width||1280),height=Math.max(1,view.height||720);const distance=view.distance??33;return {angle,mid,width,height,distance,mode:view.mode||'3d',scale:Math.min(width/78,height/51)*33/distance}}
export function visible(v,x,z,padding=0){const [u,d]=localPoint(x,z,v.angle,v.mid);if(v.mode==='2d')return Math.abs(u)*v.scale<=v.width/2+padding&&Math.abs(d)*v.scale<=v.height/2+padding;
// Conservative projected bounding box for a vehicle, including tall mounts.
const tan=Math.tan(Math.PI/8),aspect=v.width/v.height;for(const y of [0,2,5]){const depth=(2*v.distance+d-y)/Math.SQRT2;if(depth<=.1)continue;const up=(d+y)/Math.SQRT2;const px=u/(depth*tan*aspect)*v.width/2,py=up/(depth*tan)*v.height/2;if(Math.abs(px)<=v.width/2+padding&&Math.abs(py)<=v.height/2+padding)return true}return false}
export function spawnPosition(s,side,random,view=viewFor(s.p,s.view)){const a=Math.atan2(s.p.z,s.p.x); // Bounded search from nearest edge outward; never fall back to a visible point.
const lane=86+random()*28,phase=random()*.05;for(let i=0;i<60;i++){const delta=.18+phase+i*.045;if(delta>=Math.PI)break;for(const r of [lane,100,86,114]){const p=trackPoint(a+side*delta,r);if(!visible(view,p.x,p.z,48)&&Math.hypot(p.x-s.p.x,p.z-s.p.z)>18)return p}}return null}
export function distant(p,e,view){const delta=Math.atan2(Math.sin(Math.atan2(e.z,e.x)-Math.atan2(p.z,p.x)),Math.cos(Math.atan2(e.z,e.x)-view.angle));return Math.abs(delta)>1.0&&!visible(view,e.x,e.z,100)&&Math.hypot(e.x-p.x,e.z-p.z)>65}
