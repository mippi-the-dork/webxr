// Shared authored-stage camera frame. Fixed orientation keeps input predictable.
import {directionFromFrame,directionToFrame,targetIntent} from './vehicle-drive.mjs';
export const AUTHORED_CAMERA_ANGLE=-Math.PI/2;
export function createRoadCamera(p,{angle=AUTHORED_CAMERA_ANGLE,distance=29}={}){
 return {x:p.x,z:p.z,angle,distance};
}
export function updateRoadCamera(camera,p,dt,{distance=29,followRate=8,zoomRate=3,lookAhead=.2,maxLead=5}={}){
 const t=Math.max(0,dt),lead=Math.min(maxLead,Math.max(0,p.velocity||0)*lookAhead),yaw=p.yaw||0;
 const a=1-Math.exp(-followRate*t),b=1-Math.exp(-zoomRate*t);
 camera.x+=(p.x+Math.sin(yaw)*lead-camera.x)*a;
 camera.z+=(p.z+Math.cos(yaw)*lead-camera.z)*a;
 camera.distance+=(distance-camera.distance)*b;
 return camera;
}
export function roadCameraLocal(camera,x,z){
 const q=directionToFrame(x-camera.x,z-camera.z,camera.angle);return [q.x,q.y];
}
export function roadCameraWorld(camera,u,v){
 const q=directionFromFrame(u,v,camera.angle);return {x:camera.x+q.x,z:camera.z+q.z};
}
export function roadCameraScreen(camera,p,width,height,scale){
 const [u,v]=roadCameraLocal(camera,p.x,p.z);return [width/2+u*scale,height/2-v*scale];
}
export function roadCameraPick(camera,x,y,width,height,scale){
 return roadCameraWorld(camera,(x-width/2)/scale,(height/2-y)/scale);
}
export function roadCameraPose(camera){
  const d=camera.distance,a=camera.angle,h=camera.height??d;
  return {position:{x:camera.x-Math.cos(a)*d,y:h,z:camera.z-Math.sin(a)*d},target:{x:camera.x,y:0,z:camera.z}};
}
export function roadCameraIntent(camera,p,target){return targetIntent(p,target,camera.angle)}

// Experimental third-person follow camera: orbits behind and above the vehicle,
// rotating with its yaw like a traditional racing-game chase cam.
export function createFollowCamera(p,{distance=13,height=8,lookAhead=.22,followRate=10,maxLead=7}={}){
  const yaw=p.yaw||0;
  const lead=Math.max(0,p.velocity||0)*lookAhead;
  return {
    x:p.x,z:p.z,
    angle:Math.PI/2-yaw,
    distance,height,
    lookAhead,followRate,maxLead,
    _lead:lead,
  };
}
export function updateFollowCamera(camera,p,dt){
  const t=Math.max(0,dt);
  const yaw=p.yaw||0;
  const lead=Math.min(camera.maxLead,Math.max(0,p.velocity||0)*camera.lookAhead);
  const targetAngle=Math.PI/2-yaw;
  const a=1-Math.exp(-camera.followRate*t);
  // Smoothly rotate camera angle to stay behind the vehicle
  let diff=targetAngle-camera.angle;
  while(diff>Math.PI)diff-=Math.PI*2;
  while(diff<-Math.PI)diff+=Math.PI*2;
  camera.angle+=diff*a;
  // Smoothly track the vehicle position with a little lead
  camera.x+=(p.x-camera.x)*a;
  camera.z+=(p.z-camera.z)*a;
  camera._lead=lead;
  return camera;
}
