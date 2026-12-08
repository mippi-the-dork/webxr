import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../ice-cream-park/vendor/three.module.js';
import {MARKER_GRID,SquareMarkerDetector,markerCamera,homography,project} from '../shared/ar/marker.mjs';
import {MarkerBridge} from '../shared/ar/marker-bridge.mjs';
import {SurfaceProvider} from '../shared/ar/surface.mjs';
const w=640,h=480,cal={fx:505,fy:497,cx:314,cy:238,width:w,height:h},size=.15,unit=[[0,0],[1,0],[1,1],[0,1]];
const detector=new SquareMarkerDetector(),identity=new T.Quaternion(),one=new T.Vector3(1,1,1);
function camera(x,y,z,roll=0){const c=new T.PerspectiveCamera();c.position.set(x,y,z);c.up.set(0,0,-1);c.lookAt(0,0,0);c.rotateZ(roll);c.updateMatrixWorld(true);return c.matrixWorld;}
function corners(c){const inverse=c.clone().invert();return unit.map(([x,z])=>{const p=new T.Vector3((x-.5)*size,0,(z-.5)*size).applyMatrix4(inverse);return [cal.cx-cal.fx*p.x/p.z,cal.cy+cal.fy*p.y/p.z];});}
function paint(quad,gray=new Uint8Array(w*h).fill(230),grid=MARKER_GRID,noise=0){
 const H=homography(quad,unit);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const [u,v]=project(H,x,y);if(u>=0&&u<1&&v>=0&&v<1)gray[y*w+x]=(grid[Math.floor(v*7)][Math.floor(u*7)]==='1'?20:230)+(noise?((x*7919+y*1013)%noise)-noise/2:0);}
 return gray;
}
const pos=m=>new T.Vector3().fromArray(m,12);
test('printed SVG exactly matches code and actual-size black width',()=>{
 const svg=readFileSync(new URL('../ar-lab/marker-target.svg',import.meta.url),'utf8');
 for(let y=0;y<7;y++)for(let x=0;x<7;x++)assert.equal(svg.includes(`<rect x="${x+1}" y="${y+1}" width="1" height="1"/>`),MARKER_GRID[y][x]==='1');
 assert.ok(svg.includes('width="192.857mm"'));
});
test('camera solve recovers exact rigid metric poses across rotated and oblique views',()=>{
 for(const c of [camera(0,.4,0),camera(.13,.42,.1,.8),camera(-.2,.42,.16,2.7),camera(.3,.3,.03,-1.5)]){
  const m=markerCamera(T,corners(c),cal,size);assert.ok(m);assert.ok(pos(m).distanceTo(pos(c.toArray()))<1e-7);
  assert.ok(new T.Quaternion().setFromRotationMatrix(new T.Matrix4().fromArray(m)).angleTo(new T.Quaternion().setFromRotationMatrix(c))<1e-6);
 }
});
test('pixel detector finds rotated, perspective and noisy target; camera scale remains plausible',()=>{
 for(const c of [camera(0,.4,0),camera(.13,.42,.1,.8),camera(-.2,.42,.16,2.7),camera(.3,.3,.03,-1.5),camera(0,.9,0)]){
  const expected=corners(c),found=detector.detect(paint(expected,undefined,undefined,25),w,h);assert.ok(found,JSON.stringify(expected));
  assert.ok(found.every((p,i)=>Math.hypot(p[0]-expected[i][0],p[1]-expected[i][1])<3),JSON.stringify({found,expected}));
  const m=markerCamera(T,found,cal,size);assert.ok(m);assert.ok(pos(m).distanceTo(pos(c.toArray()))<.05,JSON.stringify(m));
 }
});
test('reject blank, wrong code, mirror, damaged and duplicate markers',()=>{
 const quad=[[100,90],[260,90],[260,250],[100,250]],wrong=[...MARKER_GRID];wrong[2]='1111111';
 assert.equal(detector.detect(new Uint8Array(w*h).fill(180),w,h),null);
 assert.equal(detector.detect(paint(quad,undefined,wrong),w,h),null);
 assert.equal(detector.detect(paint(quad,undefined,MARKER_GRID.map(x=>[...x].reverse().join(''))),w,h),null);
 const damaged=paint(quad);for(let y=90;y<130;y++)damaged.fill(230,y*w+100,y*w+180);assert.equal(detector.detect(damaged,w,h),null);
 assert.equal(detector.detect(paint([[340,90],[500,90],[500,250],[340,250]],paint(quad)),w,h),null);
 assert.equal(detector.detect(paint([[-10,90],[140,90],[140,240],[-10,240]]),w,h),null);
});
const rotation=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),.8),translation=new T.Vector3(.4,.2,-.3),scale=1.6;
const matrix=(p,q=identity)=>new T.Matrix4().compose(p,q,one).toArray();
let time=0;
function pair(b,x,{marker=true,vio=true,offset=0}={}){
 time+=40;const v=new T.Vector3(x,.5,.1),m=v.clone().applyQuaternion(rotation).multiplyScalar(scale).add(translation);m.x+=offset;
 b.update({time,markerCamera:marker?matrix(m,rotation):null,vioCamera:vio?matrix(v):null,vioReady:vio});return m;
}
function lock(){const b=new MarkerBridge(T);time=0;for(let i=0;i<10;i++)pair(b,i*.02);assert.ok(Math.abs(b.sample(time).scale-scale)<1e-7);return b;}
test('scale lock needs real sideways movement and paired stable observations',()=>{
 const b=new MarkerBridge(T);time=0;for(let i=0;i<20;i++)pair(b,0);assert.equal(b.sample(time).scale,null);
 const c=lock();assert.equal(c.sample(time).state,'marker');
 const truth=pair(c,.21,{marker:false});const report=c.sample(time);assert.equal(report.state,'bridged');assert.ok(pos(report.cameraMatrix).distanceTo(truth)<1e-7);
 const placed=c.transform(matrix(new T.Vector3(.1,0,0)));assert.ok(pos(placed).distanceTo(new T.Vector3(.1,0,0).applyQuaternion(rotation).multiplyScalar(scale).add(translation))<1e-7);
 assert.ok(Math.abs(new T.Matrix4().fromArray(placed).determinant()-1)<1e-7);
});
test('bridge rejects inconsistent observations, stops on loss, expiry, distance and stale frames',()=>{
 let b=lock();pair(b,.21,{offset:.1});assert.equal(b.sample(time).scale,null);assert.ok(b.sample(time).recoveries>0);
 b=lock();pair(b,.21,{marker:false,vio:false});assert.equal(b.sample(time).state,'searching');pair(b,.22,{marker:false});assert.equal(b.sample(time).state,'searching');
 for(let i=0;i<3;i++)pair(b,.23);assert.equal(b.sample(time).state,'marker');assert.ok(b.sample(time).recoveries>0);
 b=lock();pair(b,.6,{marker:false});assert.equal(b.sample(time).state,'searching');
 b=lock();for(let i=0;i<80;i++)pair(b,.2,{marker:false});assert.equal(b.sample(time).state,'searching');
 b=lock();assert.equal(b.sample(time+251).state,'searching');assert.equal(b.sample(time+251).scale,null);
});
test('provider is opt-in and validates physical width',()=>{assert.equal(new SurfaceProvider({}).id,'tinyvio');const p=new SurfaceProvider({markerWidthMeters:.15});assert.equal(p.id,'marker');assert.equal(p.synchronizedTiming,true);assert.throws(()=>new SurfaceProvider({markerWidthMeters:0}));});
test('unconfirmed marker cannot extend bridge lifetime or preserve conflicting fit',()=>{
 let b=lock();const trustedAt=time;
 for(let i=0;i<74;i++)pair(b,.20,{marker:false});
 assert.equal(b.sample(time).state,'bridged');
 pair(b,.20);assert.equal(b.sample(time).state,'searching');
 pair(b,.20,{marker:false});assert.ok(time-trustedAt>3000);assert.equal(b.sample(time).state,'searching');
 b=lock();pair(b,.20,{marker:false});pair(b,.20,{offset:.12});assert.equal(b.sample(time).scale,null);
 pair(b,.20,{marker:false});assert.equal(b.sample(time).state,'searching');
});
test('incorrect physical width produces proportionate translation error; calibration is observable but not self-certified',()=>{
 const c=camera(.05,.4,.08),quad=corners(c),truth=pos(c.toArray());
 for(const scale of [.8,1.2]){
  const p=markerCamera(T,quad,cal,size*scale);assert.ok(p);assert.ok(pos(p).distanceTo(truth.clone().multiplyScalar(scale))<1e-6);
 }
 const front=camera(0,.4,0),q=corners(front),wrong=markerCamera(T,q,{...cal,fx:cal.fx*1.15,fy:cal.fy*1.15},size);
 assert.ok(wrong);assert.ok(Math.abs(wrong[13]-.46)<1e-6);
});
