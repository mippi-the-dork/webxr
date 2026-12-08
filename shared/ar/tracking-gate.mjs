// Optional provider-agnostic interaction/anchor policy. A recovered tracking
// pose does not prove the real-world anchor survived. Games own save/state.
import {cameraRay} from './math.mjs';
export function rigidMatrix(m){
 if(!m||m.length!==16||!Array.from(m).every(Number.isFinite)||Math.abs(m[3])+Math.abs(m[7])+Math.abs(m[11])+Math.abs(m[15]-1)>1e-5)return false;
 const a=[m[0],m[1],m[2]],b=[m[4],m[5],m[6]],c=[m[8],m[9],m[10]],dot=(u,v)=>u.reduce((s,x,i)=>s+x*v[i],0);
 return [a,b,c].every(v=>Math.abs(dot(v,v)-1)<.025)&&Math.abs(dot(a,b))<.025&&Math.abs(dot(a,c))<.025&&Math.abs(dot(b,c))<.025&&dot(a,[b[1]*c[2]-b[2]*c[1],b[2]*c[0]-b[0]*c[2],b[0]*c[1]-b[1]*c[0]])>.97;
}
export class TrackingGate{
 constructor(){this.ready=false;this.pending=false;this.placed=false;this.revision=0;this.frame=null;}
 update(sample,placed=this.placed){
  this.placed=!!placed;
  const revision=sample?.marker?.recoveries??sample?.timing?.readiness?.recoveries??0;
  const valid=sample?.tracking==='tracking'&&rigidMatrix(sample.cameraMatrix);
  if(this.placed&&(!valid||(Number.isFinite(revision)&&revision>this.revision)))this.pending=true;
  if(!this.placed)this.pending=false;
  if(Number.isFinite(revision))this.revision=Math.max(this.revision,revision);
  this.ready=valid;this.frame=valid?sample:null;
  const placementMatrix=valid&&!this.placed&&!this.pending&&rigidMatrix(sample.placementMatrix)&&sample.placementMatrix[5]>.85?sample.placementMatrix:null;
  return {tracking:valid?'tracking':sample?.tracking==='restart required'?'restart required':'searching',visible:valid&&this.placed,needsConfirmation:valid&&this.pending,canInteract:valid&&this.placed&&!this.pending,placementMatrix,ray:valid&&!this.pending?cameraRay(sample.cameraMatrix):null};
 }
 interrupt(){if(this.placed)this.pending=true;this.ready=false;this.frame=null;}
 confirm(tracking=this.ready){if(this.ready&&tracking){this.pending=false;return true;}return false;}
}
