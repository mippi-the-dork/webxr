// Renderer-independent coordinate convention: right-handed, +Y up, metres;
// camera looks down -Z. Matrices are column-major (WebXR / Three.js).
export function rigidMatrix(m){
 if(!m||m.length!==16||!Array.from(m).every(Number.isFinite)||Math.abs(m[3])+Math.abs(m[7])+Math.abs(m[11])+Math.abs(m[15]-1)>1e-5)return false;
 const a=[m[0],m[1],m[2]],b=[m[4],m[5],m[6]],c=[m[8],m[9],m[10]],dot=(u,v)=>u.reduce((s,x,i)=>s+x*v[i],0);
 return [a,b,c].every(v=>Math.abs(dot(v,v)-1)<.025)&&Math.abs(dot(a,b))<.025&&Math.abs(dot(a,c))<.025&&Math.abs(dot(b,c))<.025&&dot(a,[b[1]*c[2]-b[2]*c[1],b[2]*c[0]-b[0]*c[2],b[0]*c[1]-b[1]*c[0]])>.97;
}
export function horizontalHit(matrix, minimumUp = .85) {
  return rigidMatrix(matrix) && matrix[5] > minimumUp;
}
export function projectionFromIntrinsics({fx,fy,cx,cy,width,height}, near=.01, far=100) {
  if (![fx,fy,width,height,near,far].every(v=>Number.isFinite(v)&&v>0)||![cx,cy].every(Number.isFinite)||far<=near) throw new Error('Invalid camera calibration');
  return [2*fx/width,0,0,0,0,2*fy/height,0,0,1-2*cx/width,2*cy/height-1,-(far+near)/(far-near),-1,0,0,-2*far*near/(far-near),0];
}
export function containRect(width,height,sourceWidth,sourceHeight) {
  const s=Math.min(width/sourceWidth,height/sourceHeight);
  return {width:sourceWidth*s,height:sourceHeight*s,x:(width-sourceWidth*s)/2,y:(height-sourceHeight*s)/2};
}
export function cameraRay(matrix) {
  if (!rigidMatrix(matrix)) return null;
  return {origin:[matrix[12],matrix[13],matrix[14]],direction:[-matrix[8],-matrix[9],-matrix[10]]};
}
export function groundIntersection(ray, y=0) {
  if(!ray||Math.abs(ray.direction[1])<1e-7)return null;
  const t=(y-ray.origin[1])/ray.direction[1];if(t<=0)return null;
  return ray.origin.map((v,i)=>v+t*ray.direction[i]);
}
