// Optional provider-agnostic interaction/anchor policy. A recovered tracking
// pose does not prove the real-world anchor survived. Games own save/state.
import {cameraRay} from './math.mjs';
import {rigidMatrix} from './math.mjs';
export {rigidMatrix};
export class TrackingGate{
 constructor(){this.ready=false;this.pending=false;this.placed=false;this.revision=0;this.frame=null;}
 update(sample,placed=this.placed){
  this.placed=!!placed;
  const revision=sample?.recoveryRevision??sample?.marker?.recoveries??sample?.timing?.readiness?.recoveries??0;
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
