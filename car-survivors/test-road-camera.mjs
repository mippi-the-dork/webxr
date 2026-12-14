import assert from 'node:assert/strict';
import {createRoadCamera,updateRoadCamera,roadCameraLocal,roadCameraWorld,roadCameraScreen,roadCameraPick,roadCameraPose,roadCameraIntent,AUTHORED_CAMERA_ANGLE} from './road-camera.mjs';
import {directionFromFrame} from './vehicle-drive.mjs';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,JSON.stringify({a,b}));
for(const angle of [AUTHORED_CAMERA_ANGLE,0,1.2,Math.PI]){
 const c=createRoadCamera({x:31,z:-47},{angle}),p={x:46,z:-28};
 const [u,v]=roadCameraLocal(c,p.x,p.z),world=roadCameraWorld(c,u,v);
 near(world.x,p.x);near(world.z,p.z);
 for(const [width,height,scale] of [[1280,720,12],[390,844,5],[1920,1080,20]]){
  const [x,y]=roadCameraScreen(c,p,width,height,scale),q=roadCameraPick(c,x,y,width,height,scale);
  near(q.x,p.x);near(q.z,p.z);
  const up=roadCameraWorld(c,0,5),right=roadCameraWorld(c,5,0);
  const [ux,uy]=roadCameraScreen(c,up,width,height,scale),[rx,ry]=roadCameraScreen(c,right,width,height,scale);
  near(ux,width/2);near(uy,height/2-5*scale);near(rx,width/2+5*scale);near(ry,height/2);
  const intent=roadCameraIntent(c,{x:c.x,z:c.z},up);near(intent.x,0);near(intent.y,1);
 }
 const pose=roadCameraPose(c),forward=directionFromFrame(0,1,angle);
 near(pose.position.y,c.distance);near(pose.target.x-pose.position.x,forward.x*c.distance);near(pose.target.z-pose.position.z,forward.z*c.distance);
}
const p={x:0,z:0,yaw:Math.PI/2,velocity:100},c=createRoadCamera(p);
updateRoadCamera(c,p,1,{distance:40});assert.ok(c.x>4.9&&c.x<=5);near(c.z,0);assert.ok(c.distance>29&&c.distance<40);near(c.angle,AUTHORED_CAMERA_ANGLE);
const a=createRoadCamera(p),b=createRoadCamera(p);
updateRoadCamera(a,p,1,{distance:40});for(let i=0;i<60;i++)updateRoadCamera(b,p,1/60,{distance:40});near(a.x,b.x);near(a.z,b.z);near(a.distance,b.distance);
const stopped={x:0,z:0,yaw:0,velocity:0};updateRoadCamera(c,stopped,2);assert.ok(Math.abs(c.x)<.001);
console.log('Authored camera projection, input orientation, pose and smoothing fixtures passed');
