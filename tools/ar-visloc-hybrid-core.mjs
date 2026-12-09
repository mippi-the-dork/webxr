// Experimental marker/visloc fusion core, independent of camera acquisition and rendering.
import {MarkerBridge} from '../shared/ar/marker-bridge.mjs';
import {PoseReadiness} from '../shared/ar/timing.mjs';
export class VislocHybridCore{
 constructor(T){this.T=T;this.bridge=new MarkerBridge(T);this.gate=new PoseReadiness();this.resetCount=null;this.lastTime=-Infinity;this.revision=0;this.bridgeRecoveries=0;}
 invalidate(reason){this.bridge.invalidate(reason);this.gate.invalidate(reason);this.revision++;}
 update({time,result,markerCamera,motionLeadMs}){
  if(!Number.isFinite(time)||time<=this.lastTime)return null;
  this.lastTime=time;const T=this.T;
  const reset=Number.isInteger(result?.resets)&&this.resetCount!==null&&result.resets!==this.resetCount;
  if(reset)this.invalidate('estimator reset');
  if(Number.isInteger(result?.resets))this.resetCount=result.resets;
  const raw=result?.camera;const p=Array.isArray(raw)||ArrayBuffer.isView(raw)?Array.from(raw):[],valid=!reset&&result?.status==='track'&&Number.isInteger(result?.connected)&&result.connected>0&&Number.isInteger(result?.resets)&&result.resets>=0&&p.length===7&&p.every(Number.isFinite)&&Math.abs(Math.hypot(...p.slice(0,4))-1)<.001&&Number.isFinite(motionLeadMs)&&motionLeadMs>=0&&motionLeadMs<=120;
  const ready=this.gate.frame({time,valid,position:p.slice(4),quaternion:[p[1],p[2],p[3],p[0]],motionAgeMs:valid?0:null});
  const worldQ=new T.Quaternion(-Math.SQRT1_2,0,0,Math.SQRT1_2),flip=new T.Quaternion(1,0,0,0);
  const matrix=ready?new T.Matrix4().compose(new T.Vector3(...p.slice(4)).applyQuaternion(worldQ),worldQ.clone().multiply(new T.Quaternion(p[1],p[2],p[3],p[0])).multiply(flip),new T.Vector3(1,1,1)).toArray():null;
  this.bridge.update({time,markerCamera,vioCamera:matrix,vioReady:ready});
  if(this.bridge.recoveries>this.bridgeRecoveries){this.revision+=this.bridge.recoveries-this.bridgeRecoveries;this.bridgeRecoveries=this.bridge.recoveries;}
  return this.sample(time);
 }
 sample(now){if(!this.gate.sample(now)&&this.bridge.state==='bridged')this.bridge.invalidate('stale VIO');return {...this.bridge.sample(now),revision:this.revision,vioReady:this.gate.ready};}
}
