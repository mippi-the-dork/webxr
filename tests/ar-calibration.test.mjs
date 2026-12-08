import {CalibratedViroSession} from '../shared/ar/surface.mjs';
import assert from 'node:assert/strict';
import {calibrateCamera,checkCalibrationView,gridPoints,makeCalibrationProfile,matchCalibration} from '../shared/ar/calibration.mjs';
const w=1280,h=960,c={fx:910,fy:898,cx:633,cy:487};
const rotations=[[-.48,-.36],[.50,.32],[-.10,.52],[.42,-.44],[-.55,.13],[.18,-.55],[.40,.47],[-.34,-.47],[.1,.28],[-.37,.22]];
function views({intr=c,noise=0,distortion=0,flat=false,aspect=1}={}){
 let seed=12;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32-.5);
 return rotations.map(([ax,ay],i)=>{
  if(flat)ax=ay=0;const cx=Math.cos(ax),sx=Math.sin(ax),cy=Math.cos(ay),sy=Math.sin(ay),z=4.6+(i%3)*.3,tx=[-1.2,1.2,.0][i%3],ty=[-.6,.7,0,.6][i%4];
  return gridPoints.map(([x,y])=>{x*=aspect;const X=cy*x+sy*sx*y+tx,Y=cx*y+ty,Z=-sy*x+cy*sx*y+z;let u=X/Z,v=Y/Z;const k=1+distortion*(u*u+v*v);return [intr.fx*u*k+intr.cx+noise*rand(),intr.fy*v*k+intr.cy+noise*rand()];});
 });
}
const result=calibrateCamera(views(),w,h);
assert.equal(result.accepted,true,JSON.stringify(result));for(const k of ['fx','fy','cx','cy'])assert.ok(Math.abs(result.intrinsics[k]-c[k])<1e-5);
const noisy=calibrateCamera(views({noise:2}),w,h);
assert.equal(noisy.accepted,true,JSON.stringify(noisy));for(const k of ['fx','fy','cx','cy'])assert.ok(Math.abs(noisy.intrinsics[k]-c[k])<15,JSON.stringify(noisy));
assert.throws(()=>calibrateCamera(views({flat:true}),w,h));
assert.throws(()=>calibrateCamera(views().slice(0,5),w,h));
assert.throws(()=>checkCalibrationView(views()[0].reverse().map((p,i,a)=>i===3?a[0]:p),w,h));
const rejected=opts=>{try{return !calibrateCamera(views(opts),w,h).accepted;}catch{return true;}};
assert.ok(rejected({distortion:.35}),'strong distortion must not pass pinhole model');
assert.ok(rejected({aspect:1.3}),'non-square target must not pass plausible intrinsics');
const identity={deviceId:'local-camera-fixture',width:w,height:h,angle:0,zoom:1,facing:'environment'};
const profile=makeCalibrationProfile(noisy,identity);
assert.deepEqual(matchCalibration(profile,identity),noisy.intrinsics);
for(const [k,v] of Object.entries({deviceId:'other',width:640,height:720,angle:90,zoom:2,facing:'user'}))assert.equal(matchCalibration(profile,{...identity,[k]:v}),null);
assert.equal(matchCalibration({...profile,quality:{...profile.quality,checks:{}}},identity),null);
assert.throws(()=>makeCalibrationProfile({...noisy,accepted:false},identity));
const session=new CalibratedViroSession({},profile);
session.video={videoWidth:w,videoHeight:h,srcObject:{getVideoTracks:()=>[{getSettings:()=>({deviceId:identity.deviceId,zoom:identity.zoom,facingMode:identity.facing})}]}};
const half=session.resolveIntrinsics(w/2,h/2,{width:w,height:h});
for(const k of ['fx','fy','cx','cy'])assert.ok(Math.abs(half[k]-profile.intrinsics[k]/2)<1e-9);
assert.equal(session.calibrationSource,'local profile');
session.video.videoWidth=w-1;
assert.equal(session.resolveIntrinsics(w/2,h/2,{width:w,height:h}).fx,.707*w/2);
assert.equal(session.calibrationSource,'profile mismatch');
console.log('Exact and noisy calibration, degeneracy, distortion, target shape and camera-identity rejection passed.',JSON.stringify(noisy.metrics));
