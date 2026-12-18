// Pure presentation telemetry. Never modifies physics, damage, or gameplay RNG.
import {emitFX} from './combat-vfx.mjs';
import {impactFragments} from './pyro.mjs';
import {sound} from './audio-events.mjs';
const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x));
export const IMPACT_KICK_CAP=.48;
export function impactSeverity(speed,mass=1,other=1){
 // Relative reduced mass approximates how much momentum the impacting bodies exchange.
 const reduced=2*mass*other/Math.max(.01,mass+other);
 return clamp(Math.max(0,speed)*Math.sqrt(reduced)/22);
}
export function collisionPoint(p,e){
 const dx=e.x-p.x,dz=e.z-p.z,d=Math.hypot(dx,dz),a=p.size||.72,b=e.size||.72,f=a/(a+b);
 return {x:p.x+dx*f,z:p.z+dz*f,nx:d>.001?dx/d:Math.sin(p.yaw||0),nz:d>.001?dz/d:Math.cos(p.yaw||0)};
}
// A short chassis suspension reaction reads as transferred momentum without
// modifying hitboxes, navigation yaw or velocity.
export function poseImpact(entity,nx,nz,strength){
 if(!entity)return;
 const yaw=entity.yaw||0,f=nx*Math.sin(yaw)+nz*Math.cos(yaw),side=nx*Math.cos(yaw)-nz*Math.sin(yaw);
 entity.impactPose={pitch:clamp(f*strength*.19,-.19,.19),roll:clamp(-side*strength*.19,-.19,.19)};
}
export function tickImpactPose(entity,dt){
 const q=entity.impactPose;if(!q)return;
 const fade=Math.exp(-13*dt);q.pitch*=fade;q.roll*=fade;
 if(Math.abs(q.pitch)+Math.abs(q.roll)<.002)delete entity.impactPose;
}
export function impactFeedback(s,kind,point,severity,{armor=false,target=null}={}){
 severity=clamp(severity);
 const rules=kind==='ram'?{color:armor?0xb5d9ef:0xffcc78,kick:.9}:kind==='road'?{color:0xffb36a,kick:1}:kind==='pothole'?{color:0xc8aa8e,kick:.75}:{color:0xffa581,kick:.7};
 const angle=Math.atan2(point.nz,point.nx),r=.65+severity*1.55;
 emitFX(s,armor?'impact-armor':kind==='ram'?'impact-ram':kind==='road'?'impact-road':kind==='pothole'?'impact-pothole':'impact-contact',point.x,point.z,{shape:'impact',angle,radius:r,life:.13+.15*severity,width:.09+.07*severity,priority:2,y:.45});
 impactFragments(s,point.x,point.z,angle,severity,rules.color);
 const kick=s.impactKick??={x:0,z:0,remaining:0,total:0,strength:0};
 const strength=severity*rules.kick;
 poseImpact(s.p,-point.nx,-point.nz,strength);
 poseImpact(target,point.nx,point.nz,severity*(armor?.5:1));
 // A burst of contacts cannot accumulate an unbounded camera displacement.
 if(kick.remaining<=0||strength>=kick.strength*.7){
  kick.x=-point.nx*strength*IMPACT_KICK_CAP;kick.z=-point.nz*strength*IMPACT_KICK_CAP;
  kick.remaining=kick.total=.14+.09*severity;kick.strength=strength;
 }
 if(kind==='ram')sound(s,armor?'ram-blocked':'ram',point.x,point.z,{severity});
 else if(kind==='road')sound(s,'ram-blocked',point.x,point.z,{severity,road:true});
 else if(kind==='pothole')sound(s,'pothole',point.x,point.z,{severity});
 else sound(s,'ram-blocked',point.x,point.z,{severity});
}
export function tickImpactFeedback(s,dt){
 s.roadImpactCooldown=Math.max(0,(s.roadImpactCooldown||0)-dt);
 if(s.impactKick)s.impactKick.remaining=Math.max(0,s.impactKick.remaining-dt);
}
export function roadImpact(s,contact){
 if(!contact?.blocked||contact.invalidStart||!contact.normal||s.roadImpactCooldown>0)return false;
 const lost=contact.impactSpeed*(1-contact.retention);
 if(!(lost>=2.5))return false;
 const p=s.p,n=contact.normal,margin=contact.margin||.7;
 s.roadImpactCooldown=.23;
 impactFeedback(s,'road',{x:p.x-n.x*margin,z:p.z-n.z*margin,nx:-n.x,nz:-n.z},impactSeverity(lost,p.mass||1,2.5));
 return true;
}
export function presentationCamera(camera,s,enabled=true){
 const q=s.impactKick;if(!enabled||!q||q.remaining<=0||q.total<=0)return camera;
 const t=clamp(q.remaining/q.total),factor=t*t*Math.cos((1-t)*Math.PI*1.4);
 return {...camera,x:camera.x+q.x*factor,z:camera.z+q.z*factor};
}
