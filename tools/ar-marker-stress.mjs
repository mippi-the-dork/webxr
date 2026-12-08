// Seeded detector challenge. Measures recall AND false positives, not merely
// accepted poses. Artificial images cannot certify real optics or textures.
import assert from 'node:assert/strict';
import * as T from '../ice-cream-park/vendor/three.module.js';
import {MARKER_GRID,SquareMarkerDetector,markerCamera,homography,project} from '../shared/ar/marker.mjs';
const w=240,h=180,size=.15,cal={fx:205,fy:201,cx:120,cy:90,width:w,height:h},unit=[[0,0],[1,0],[1,1],[0,1]];
let seed=927154;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const detector=new SquareMarkerDetector(),stats={},times=[];
function camera(){const c=new T.PerspectiveCamera();c.position.set((rand()-.5)*.16,.28+rand()*.14,(rand()-.5)*.16);c.up.set(0,0,-1);c.lookAt(0,0,0);c.rotateZ((rand()-.5)*Math.PI*2);c.updateMatrixWorld(true);return c.matrixWorld;}
function corners(c){const inverse=c.clone().invert();return unit.map(([x,z])=>{const p=new T.Vector3((x-.5)*size,0,(z-.5)*size).applyMatrix4(inverse);return [cal.cx-cal.fx*p.x/p.z,cal.cy+cal.fy*p.y/p.z];});}
const cases={clean:160,noise:160,shadow:160,dim:160,blur:160,occlusion:160,nearCode:400,randomCode:400,clutter:400};
for(const [kind,count] of Object.entries(cases)){
 const s=stats[kind]={count,detected:0,poseAccepted:0,largeError:0,maxPositionErrorM:0,maxRotationErrorDeg:0,wrongCodeAccepted:0};const negative=['nearCode','randomCode','clutter'].includes(kind);
 for(let i=0;i<count;i++){
  const c=camera(),quad=corners(c),H=homography(quad,unit),grid=MARKER_GRID.map(x=>[...x]);
  if(kind==='nearCode'){const x=1+Math.floor(rand()*5),y=1+Math.floor(rand()*5);grid[y][x]=grid[y][x]==='1'?'0':'1';}
  if(kind==='randomCode')for(let y=1;y<6;y++)for(let x=1;x<6;x++)grid[y][x]=rand()<.5?'1':'0';
  if(kind==='clutter')for(let y=0;y<7;y++)for(let x=0;x<7;x++)grid[y][x]=rand()<.5?'1':'0';
  const gray=new Uint8Array(w*h),dim=kind==='dim'? .25+rand()*.35:1,shadow=kind==='shadow'? .35+rand()*.35:0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const [u,v]=project(H,x,y),inside=u>=0&&u<1&&v>=0&&v<1;
   let val=inside?(grid[Math.floor(v*7)][Math.floor(u*7)]==='1'?15:235):235;
   if(kind==='occlusion'&&inside&&u<.20&&v<.55)val=235;
   if(kind==='clutter'&&!inside)val=(Math.floor(x/10)+Math.floor(y/12))%2?225:45;
   gray[y*w+x]=Math.max(0,Math.min(255,val*dim*(1-shadow*x/w)+(kind==='noise'?(rand()-.5)*55:0)));
  }
  if(kind==='blur'){const copy=gray.slice(),radius=1+Math.floor(rand()*4);for(let y=0;y<h;y++)for(let x=radius;x<w-radius;x++){let sum=0;for(let k=-radius;k<=radius;k++)sum+=copy[y*w+x+k];gray[y*w+x]=sum/(2*radius+1);}}
  const start=performance.now(),found=detector.detect(gray,w,h);times.push(performance.now()-start);
  if(!found)continue;s.detected++;if(negative)s.wrongCodeAccepted++;
  const m=markerCamera(T,found,cal,size);if(!m)continue;s.poseAccepted++;
  const error=new T.Vector3().fromArray(m,12).distanceTo(new T.Vector3().setFromMatrixPosition(c)),rotation=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().fromArray(m)).angleTo(new T.Quaternion().setFromRotationMatrix(c))*180/Math.PI;
  s.maxPositionErrorM=Math.max(s.maxPositionErrorM,error);s.maxRotationErrorDeg=Math.max(s.maxRotationErrorDeg,rotation);if(error>.05||rotation>10)s.largeError++;
 }
}
times.sort((a,b)=>a-b);
const results={seed:927154,resolution:[w,h],cases:stats,total:times.length,p95DetectionMs:times[Math.floor(.95*(times.length-1))],limitations:'Synthetic projected raster, not physical marker data; accepted pose error includes rasterization.'};
console.log(JSON.stringify(results,null,2));
assert.equal(Object.values(stats).reduce((n,s)=>n+s.wrongCodeAccepted,0),0,'false marker match');
assert.ok(stats.clean.poseAccepted>=cases.clean*.9,'clean detection regression');
