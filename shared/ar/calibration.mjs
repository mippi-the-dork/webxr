// Local planar calibration, zero skew / pinhole only.
// Zhang: https://www.microsoft.com/en-us/research/publication/a-flexible-new-technique-for-camera-calibration/
// Each view has nine ordered intersections of a square 3x3 grid. Coordinates
// are in actual unmirrored delivered video pixels, not CSS or tracker pixels.
export const gridPoints=Object.freeze([-1,0,1].flatMap(y=>[-1,0,1].map(x=>Object.freeze([x,y]))));
export const minViews=8, maxViews=16;
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const norm=a=>Math.hypot(...a);
const scale=(a,s)=>a.map(x=>x*s);
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const unit=a=>scale(a,1/norm(a));
const finite=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite);
const dims=(w,h)=>Number.isInteger(w)&&Number.isInteger(h)&&w>=160&&h>=160&&w<=8192&&h<=8192;
// Modified Gram-Schmidt with reorthogonalization; fail closed for rank loss.
function leastSquares(A,b){
 const n=A[0].length,m=A.length,Q=[],R=Array.from({length:n},()=>Array(n).fill(0));
 for(let j=0;j<n;j++){
  let v=A.map(r=>r[j]);
  for(let repeat=0;repeat<2;repeat++)for(let i=0;i<j;i++){const d=dot(Q[i],v);R[i][j]+=d;v=sub(v,scale(Q[i],d));}
  const d=norm(v);if(d<1e-7*Math.max(1,norm(A.map(r=>r[j]))))throw Error('Insufficiently different angles; capture more tilted views.');
  R[j][j]=d;Q.push(scale(v,1/d));
 }
 const x=Array(n).fill(0),y=Q.map(q=>dot(q,b));
 for(let i=n-1;i>=0;i--)x[i]=(y[i]-R[i].slice(i+1).reduce((s,v,j)=>s+v*x[i+j+1],0))/R[i][i];
 return x;
}
function homography(points,w,h){
 if(!Array.isArray(points)||points.length!==9||!points.every(p=>finite(p,2)&&p[0]>=0&&p[0]<w&&p[1]>=0&&p[1]<h))throw Error('Each view needs nine visible grid points.');
 const long=Math.max(w,h),A=[],b=[];
 for(let i=0;i<9;i++){const [x,y]=gridPoints[i],u=(points[i][0]-w/2)/long,v=(points[i][1]-h/2)/long;
  A.push([x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]);b.push(u,v);
 }
 const z=leastSquares(A,b),H=[[z[0],z[3],z[6]],[z[1],z[4],z[7]],[z[2],z[5],1]];
 const predicted=gridPoints.map(([x,y])=>{const p=H[0].map((a,i)=>a*x+H[1][i]*y+H[2][i]);return [p[0]/p[2]*long+w/2,p[1]/p[2]*long+h/2];});
 const rms=Math.sqrt(predicted.reduce((s,p,i)=>s+norm(sub(p,points[i]))**2,0)/9);
 const span=[0,1].map(i=>Math.max(...points.map(p=>p[i]))-Math.min(...points.map(p=>p[i])));
 if(span[0]<w*.22||span[1]<h*.22||!Number.isFinite(rms)||rms>long*.004)throw Error('Target is too small, points are out of order, or the image is distorted. Retake this view.');
 return {H,rms,points};
}
export function checkCalibrationView(points,w,h){if(!dims(w,h))throw Error('Invalid video dimensions.');return homography(points,w,h).rms;}
function fit(views,w,h){
 const A=[],b=[];
 const coeff=(a,c)=>[a[0]*c[0],a[1]*c[1],a[0]*c[2]+a[2]*c[0],a[1]*c[2]+a[2]*c[1],a[2]*c[2]];
 for(const {H:[u,v]} of views){
  const c=coeff(u,v),d=sub(coeff(u,u),coeff(v,v)),s=(norm(u)**2+norm(v)**2)/2;
  for(const r of [c,d]){A.push(scale(r.slice(0,4),1/s));b.push(-r[4]/s);}
 }
 const [b11,b22,b13,b23]=leastSquares(A,b),cx=-b13/b11,cy=-b23/b22,k=1-b13*b13/b11-b23*b23/b22;
 const long=Math.max(w,h),fx=Math.sqrt(k/b11)*long,fy=Math.sqrt(k/b22)*long;
 const intr={fx,fy,cx:cx*long+w/2,cy:cy*long+h/2};
 if(!validIntrinsics(intr,w,h))throw Error('Unreliable camera fit. Capture more varied views or verify the target is square.');
 return intr;
}
function validIntrinsics(c,w,h){
 const long=Math.max(w,h);
 return c&&[c.fx,c.fy,c.cx,c.cy].every(Number.isFinite)&&c.fx>long*.25&&c.fx<long*3&&c.fy>long*.25&&c.fy<long*3&&Math.abs(c.fx/c.fy-1)<.12&&Math.abs(c.cx-w/2)<w*.18&&Math.abs(c.cy-h/2)<h*.18;
}
function assess(view,c,w,h){
 const long=Math.max(w,h),unproject=([x,y,z])=>[(x*long+(w/2-c.cx)*z)/c.fx,(y*long+(h/2-c.cy)*z)/c.fy,z];
 const [a,b,t0]=view.H.map(unproject),s=2/(norm(a)+norm(b)),r1=unit(a),r2=unit(sub(b,scale(r1,dot(b,r1)))),t=scale(t0,s);
 const normal=[r1[1]*r2[2]-r1[2]*r2[1],r1[2]*r2[0]-r1[0]*r2[2],r1[0]*r2[1]-r1[1]*r2[0]];
 let e=0;for(let i=0;i<9;i++){const [x,y]=gridPoints[i],p=t.map((v,j)=>v+x*r1[j]+y*r2[j]);if(p[2]<=0)throw Error('Invalid target pose.');
 const u=[c.fx*p[0]/p[2]+c.cx,c.fy*p[1]/p[2]+c.cy];e+=norm(sub(u,view.points[i]))**2;}
 return {rms:Math.sqrt(e/9),normal};
}
export function calibrateCamera(views,w,h){
 if(!dims(w,h)||!Array.isArray(views)||views.length<minViews||views.length>maxViews)throw Error('Capture 8 to 16 views with the same camera and orientation.');
 const v=views.map(p=>homography(p,w,h)),long=Math.max(w,h);
 // Last two views are independent validation poses; fit all only after passing.
 const train=v.slice(0,-2),held=v.slice(-2),candidate=fit(train,w,h),all=fit(v,w,h);
 const trainScores=train.map(x=>assess(x,candidate,w,h)),heldScores=held.map(x=>assess(x,candidate,w,h));
 const finalScores=v.map(x=>assess(x,all,w,h)),normals=trainScores.map(x=>x.normal);
 const range=i=>Math.max(...normals.map(p=>p[i]))-Math.min(...normals.map(p=>p[i]));
 const points=v.flatMap(x=>x.points),span=i=>Math.max(...points.map(p=>p[i]))-Math.min(...points.map(p=>p[i]));
 const disagreement=Math.max(Math.abs(candidate.fx/all.fx-1),Math.abs(candidate.fy/all.fy-1),Math.abs(candidate.cx-all.cx)/w,Math.abs(candidate.cy-all.cy)/h);
 const maxRms=Math.max(...finalScores.map(x=>x.rms)),holdoutMaxRms=Math.max(...heldScores.map(x=>x.rms));
 const checks={poseDiversity:range(0)>.35&&range(1)>.35,frameCoverage:span(0)>w*.65&&span(1)>h*.65,
  fitStability:disagreement<.06,fitError:maxRms<=long*.004,holdoutError:holdoutMaxRms<=long*.005};
 return {intrinsics:all,width:w,height:h,views:v.length,checks,accepted:Object.values(checks).every(Boolean),
  metrics:{maxRms,holdoutMaxRms,disagreement,coverage:[span(0)/w,span(1)/h],normalRange:[range(0),range(1)]}};
}
export const calibrationKey='webxr.ar.camera-calibration.v1';
export function cameraIdentity(video,angle){
 const s=video?.srcObject?.getVideoTracks()?.[0]?.getSettings?.()??{};
 return {deviceId:typeof s.deviceId==='string'?s.deviceId:'',width:video?.videoWidth,height:video?.videoHeight,angle,zoom:Number.isFinite(s.zoom)?s.zoom:null,facing:s.facingMode??null};
}
export function makeCalibrationProfile(result,camera){
 if(!result?.accepted||!camera?.deviceId||camera.facing==='user'||result.width!==camera.width||result.height!==camera.height||!Number.isFinite(camera.angle)||!validIntrinsics(result.intrinsics,camera.width,camera.height))throw Error('Cannot save a calibration without a matching identifiable rear camera.');
 return {version:1,camera:{...camera},intrinsics:{...result.intrinsics},quality:{views:result.views,checks:{...result.checks},metrics:{...result.metrics}}};
}
export function matchCalibration(profile,camera){
 const p=profile?.camera,q=profile?.quality;
 if(!p||!camera||profile.version!==1||!p.deviceId||!dims(p.width,p.height)||!Number.isFinite(p.angle)||p.facing==='user'||!q||!Number.isInteger(q.views)||q.views<minViews||q.views>maxViews||!['poseDiversity','frameCoverage','fitStability','fitError','holdoutError'].every(k=>q.checks?.[k]===true))return null;
 if(!['deviceId','width','height','angle','zoom','facing'].every(k=>p[k]===camera[k])||!validIntrinsics(profile.intrinsics,p.width,p.height))return null;
 const {fx,fy,cx,cy}=profile.intrinsics;return {fx,fy,cx,cy};
}
export function readCalibration(storage){try{return JSON.parse((storage??globalThis.localStorage).getItem(calibrationKey));}catch{return null;}}
