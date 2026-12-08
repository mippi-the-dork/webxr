// Renderer-independent coordinate convention: right-handed, +Y up, metres;
// camera looks down -Z. Matrices are column-major (WebXR / Three.js).
export function horizontalHit(matrix, minimumUp = .85) {
  return matrix?.length === 16 && matrix.every(Number.isFinite) && matrix[5] > minimumUp;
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
  if (!matrix) return null;
  return {origin:[matrix[12],matrix[13],matrix[14]],direction:[-matrix[8],-matrix[9],-matrix[10]]};
}
export function groundIntersection(ray, y=0) {
  if(!ray||Math.abs(ray.direction[1])<1e-7)return null;
  const t=(y-ray.origin[1])/ray.direction[1];if(t<=0)return null;
  return ray.origin.map((v,i)=>v+t*ray.direction[i]);
}
