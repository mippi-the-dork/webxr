// Experimental sensor scheduler. All timestamps in milliseconds on one monotonic clock.
export class VislocStreamInput{
 constructor(session,{now=()=>performance.now(),onSubmit=null}={}){this.session=session;this.now=now;this.onSubmit=onSubmit;this.reset();}
 reset(){this.imu=[];this.last=-Infinity;this.frameTime=-Infinity;this.origin=null;this.lastSent=-Infinity;this.stopped=false;this.dropped=0;this.recordSubmitMaxMs=0;this.recordSubmitCount=0;}
 fail(reason){this.stopped=true;this.imu=[];this.session.stop(reason);throw Error(reason);}
 motion(t,gyro,accel){
  if(this.stopped)return false;
  if(!Number.isFinite(t)||t<0||t<=this.last||t>this.now()||!Array.isArray(gyro)||gyro.length!==3||!Array.isArray(accel)||accel.length!==3||![...gyro,...accel].every(Number.isFinite))return false;
  if(t<=this.lastSent)return false;
  this.last=t;this.origin??=t;this.imu.push({t,gyro:[...gyro],accel:[...accel]});
  if(this.imu.length>512||t-this.imu[0].t>1000)this.fail('motion queue overflow');
  return true;
 }
 async frame(t,gray){
  if(this.stopped)return null;
  const now=this.now();
  if(!Number.isFinite(t)||t<=this.frameTime||t>now||now-t>250){this.dropped++;return null;}
  if(this.session.state!=='ready'||this.session.pending){this.dropped++;return null;}
  if(this.origin===null||t<this.origin){this.dropped++;return null;}
  const alreadyBracketed=this.lastSent>=t;
  const index=alreadyBracketed?-1:this.imu.findIndex(s=>s.t>=t);
  if((!alreadyBracketed&&index<0)||(alreadyBracketed?this.lastSent:this.imu[index].t)-t>120){this.dropped++;return null;}
  const batch=alreadyBracketed?[]:this.imu.splice(0,index+1),ns=v=>Math.round((v-this.origin)*1e6);
  if(batch.length)this.lastSent=batch.at(-1).t;this.frameTime=t;
  try{const packed=new Float64Array(batch.flatMap(s=>[ns(s.t),...s.gyro,...s.accel]));const before=this.now(),capture=this.onSubmit?.(ns(t),gray,packed);if(capture){this.recordSubmitCount++;this.recordSubmitMaxMs=Math.max(this.recordSubmitMaxMs,this.now()-before);}const result=await this.session.frame(ns(t),gray,packed);
   if(!result||this.stopped)return null;
   if(this.now()-t>250)this.fail('capture result stale');
   return {result,captureTime:t,motionLeadMs:this.lastSent-t,capture};
  }catch(e){this.stopped=true;this.imu=[];this.session.stop(String(e));throw e;}
 }
 stop(){this.stopped=true;this.imu=[];this.session.stop();}
}
