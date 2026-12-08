import assert from 'node:assert/strict';
import * as T from '../ice-cream-park/vendor/three.module.js';
import {coverProjection,BrowserARView} from '../shared/ar/browser-view.mjs';
import {projectionFromIntrinsics,containRect,groundIntersection} from '../shared/ar/math.mjs';
import {targetCameraMatrix} from '../shared/ar/image.mjs';
import {cameraFromDeviceQuat,deviceGyro} from '../shared/ar/vendor/viro/dist/arSession.js';
import {ARDiagnostics,capabilityReport} from '../shared/ar/diagnostics.mjs';
import {trajectoryMetrics,validateRecording,replayRecording} from '../shared/ar/replay.mjs';
import {loadEngine,syntheticRecording} from '../tools/ar-replay.mjs';
const near=(a,b,t=1e-7)=>assert.ok(Math.abs(a-b)<t,`${a} != ${b}`);
let seed=123;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
let cases=0;
// Independent pinhole pixel-space projection vs Three.js NDC and inverse ray.
for(let i=0;i<2500;i++){
 const sw=320+Math.floor(rand()*1600),sh=240+Math.floor(rand()*1200),w=250+rand()*1600,h=250+rand()*1300,fx=sw*(.5+rand()),fy=sh*(.5+rand()),cx=sw*(.35+.3*rand()),cy=sh*(.35+.3*rand());
 const p=projectionFromIntrinsics({fx,fy,cx,cy,width:sw,height:sh}),crop=coverProjection(p,[sw,sh],w,h),matrix=new T.Matrix4().fromArray(crop);
 const z=.1+rand()*8,x=(rand()-.5)*z,y=(rand()-.5)*z;
 const ndc=new T.Vector3(x,y,-z).applyMatrix4(matrix),s=Math.max(w/sw,h/sh);
 near((ndc.x+1)*w/2,(fx*x/z+cx)*s+(w-sw*s)/2);
 near((1-ndc.y)*h/2,(-fy*y/z+cy)*s+(h-sh*s)/2);
 const c=new T.PerspectiveCamera();c.projectionMatrix.copy(matrix);c.projectionMatrixInverse.copy(matrix).invert();
 const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(ndc.x,ndc.y),c);near(ray.ray.direction.dot(new T.Vector3(x,y,-z).normalize()),1);
 const rect=containRect(w,h,sw,sh);near(rect.width/rect.height,sw/sh);assert.ok(rect.width<=w+1e-7&&rect.height<=h+1e-7);
 cases++;
}
// Pixel pose to metric target camera, including non-centered translation and rotation.
for(let i=0;i<500;i++){
 const width=100+rand()*1000,height=100+rand()*1000,meters=.05+rand()*.9;
 const q=new T.Quaternion().setFromEuler(new T.Euler((rand()-.5)*2,(rand()-.5)*2,(rand()-.5)*2));
 const t=new T.Vector3(rand()*100,rand()*100,-100-rand()*200);
 const world=new T.Matrix4().compose(t,q,new T.Vector3(1,1,1)),cam=new T.Matrix4().fromArray(targetCameraMatrix(T,world.toArray(),width,height,meters));
 const expected=new T.Vector3(width/2,height/2,0).applyMatrix4(world).multiplyScalar(meters/width),actual=new T.Vector3().applyMatrix4(cam.clone().invert());near(expected.distanceTo(actual),0);
 cases++;
}
for(const a of [0,90,180,-90])near(Math.hypot(...cameraFromDeviceQuat(a)),1);
assert.deepEqual(deviceGyro({alpha:1,beta:2,gamma:3},true),[1,2,3]);assert.deepEqual(deviceGyro({alpha:1,beta:2,gamma:3},false),[2,3,1]);
assert.equal(groundIntersection({origin:[0,1,0],direction:[0,1,0]}),null);
const d=new ARDiagnostics({provider:'fixture',now:0,capabilities:capabilityReport({})});
d.frame({tracking:'searching'},10);d.frame({tracking:'tracking'},20);d.frame({tracking:'searching'},30);d.frame({tracking:'tracking'},40);
for(let i=0;i<10000;i++)d.frame({tracking:'tracking'},50+i*16);
const report=d.snapshot(160050);assert.equal(report.losses,1);assert.equal(report.recoveries,1);assert.equal(report.firstTrackingMs,20);assert.equal(d.intervals.length,600);near(report.renderFps,62.5);assert.equal(report.frameP95Ms,16);
for(let i=0;i<500;i++)d.event('event',i,i);assert.equal(d.transitions.length,100);
const truth=x=>({position:[x,0,0],quaternion:[0,0,0,1]});
const rows=[0,1,2].map(x=>({confidence:3,position:[x,0,0],quaternion:[0,0,0,1],truth:truth(x)}));
near(trajectoryMetrics(rows).positionRMSEM,0);near(trajectoryMetrics(rows).pathLengthRatio,1);assert.equal(trajectoryMetrics(rows.slice(0,1)),null);
assert.throws(()=>validateRecording({width:1,height:1}),/calibration/);
const {recording,frame}=syntheticRecording();
const result=await replayRecording(await loadEngine(),recording,frame);
assert.equal(result.report.frames,120);assert.equal(result.report.errors,0);assert.ok(result.rows.every(r=>r.position.every(Number.isFinite)&&r.quaternion.every(Number.isFinite)));
assert.ok(result.rows.some(r=>r.confidence>=2),'synthetic texture supports visual (non-metric) tracking');
assert.equal(result.report.metricFrames,result.rows.filter(r=>r.confidence===3&&r.code===0&&r.status===2).length);
console.log(`${cases} randomized projection/image-transform cases, IMU conventions, 10,000 diagnostic frames, bounded reports and actual WASM raw replay passed.`);
console.log('Synthetic raw replay:',JSON.stringify(result.report));
const c=new T.Matrix4().identity().toArray(),p=projectionFromIntrinsics({fx:200,fy:200,cx:160,cy:120,width:320,height:240});
let f={tracking:'tracking',cameraMatrix:c,projection:p,videoSize:[320,240],placementMatrix:c};
const view=new BrowserARView({THREE:T,provider:{sample:()=>f},canvas:{clientWidth:320,clientHeight:240},renderer:{setSize(){}}});
assert.ok(view.sample().ray);
f={...f,cameraMatrix:new Array(16).fill(0)};assert.equal(view.sample().ray,null);
f={...f,cameraMatrix:c,projection:new Array(16).fill(0)};assert.equal(view.sample().ray,null);
f={...f,projection:p,placementMatrix:new Array(16).fill(NaN)};assert.equal(view.sample().placementMatrix,null);
