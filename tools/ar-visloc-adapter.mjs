// Research-only adapter for pinned visloc-wasm 0.2.1. No game imports.
export function makeRig(r,cal,mode){
  const finite=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(Number.isFinite);
  const camera=cal?.value0?.T_imu_cam?.[0];
  if(!camera||!finite(r.cameraFromImu,4)||!["rotation-only","full-extrinsics"].includes(mode))throw Error("Explicit Monado calibration and extrinsic mode required");
  const q=[camera.qx,camera.qy,camera.qz,camera.qw],offset=[camera.px,camera.py,camera.pz];
  if(!finite(q,4)||!finite(offset,3)||Math.abs(Math.hypot(...q)-1)>1e-3)throw Error("Invalid calibration extrinsics");
  const inverse=[-q[0],-q[1],-q[2],q[3]];
  if(Math.abs(inverse.reduce((s,v,i)=>s+v*r.cameraFromImu[i],0))<.99999)throw Error("Calibration rotation does not match recording");
  const rate=rows=>{const dt=rows.slice(1).map((v,i)=>v.t-rows[i].t).sort((a,b)=>a-b);const v=dt[Math.floor(dt.length/2)];if(!(v>0))throw Error("Cannot determine input rate");return 1/v;};
  const {fx,fy,cx,cy,k1=0,k2=0,p1=0,p2=0}=r.calibration;
  return {width:r.width,height:r.height,fx,fy,cx,cy,distortion:[k1,k2,p1,p2],imuFromCamera:[q[3],...q.slice(0,3),...(mode==="rotation-only"?[0,0,0]:offset)],imuRateHz:rate(r.imu),frameRateHz:rate(r.frames),accelNoise:.0144,gyroNoise:.0072,accelBiasWalk:2.1e-5,gyroBiasWalk:5.1e-6};
}

export async function replayVisloc(Vio,r,rig,readFrame,now=()=>performance.now(),options={}){
  const origin=Math.min(r.frames[0].t,r.imu[0]?.t??Infinity), ns=t=>Math.round((t-origin)*1e9);
  for(const list of [r.frames,r.imu]){let prev=-1;for(const f of list){const t=ns(f.t);if(!Number.isSafeInteger(t)||t<=prev)throw Error("Invalid rounded nanosecond timestamp");prev=t;}}
  const rows=[];let i=0,processed=0,fatal=null,previousResets=0;
  const session=new Vio(rig,options.overrides??{});
  try{
    if(options.estimateEvery>1)session.setEstimateEvery(options.estimateEvery);
    for(const f of r.frames){
      const t=ns(f.t),row={t:f.t-origin,truth:f.truth??null,status:0,confidence:0,code:0,reason:"not processed",position:null,quaternion:null,ms:null,imuLeadMs:null};
      rows.push(row);
      if(fatal)continue;
      try{
        while(i<r.imu.length&&!session.ready(t)){
          const s=r.imu[i++];
          if(session.pushImu(new Float64Array([ns(s.t),...s.gyro,...s.accel]))!==1)throw Error("IMU sample rejected");
        }
        if(!session.ready(t)){row.reason="IMU unavailable";continue;}
        row.imuLeadMs=i?(ns(r.imu[i-1].t)-t)/1e6:null;
        const gray=await readFrame(f);
        if(!(gray instanceof Uint8Array)||gray.length!==rig.width*rig.height)throw Error("Incorrect grayscale frame size");
        const begin=now(),u=session.process(t,gray);row.ms=now()-begin;processed++;
        if(u.t!==t)throw Error("Output timestamp mismatch");
        if(!["wait","init","track","coast"].includes(u.status)&&!(typeof u.status==="string"&&u.status.startsWith("reset:")))throw Error("Unknown tracking state");
        if(!Number.isInteger(u.resets)||u.resets<previousResets)throw Error("Invalid reset count");
        const reset=u.resets!==previousResets;previousResets=u.resets;
        row.reason=u.status;row.resets=u.resets;row.connected=u.connected;row.estimatorDecimated=options.estimateEvery>1;
        const p=Array.from(u.camera??[]);
        const goodPose=p.length===7&&p.every(Number.isFinite)&&Math.abs(Math.hypot(...p.slice(0,4))-1)<1e-3;
        if(u.status==="track"&&!goodPose)throw Error("Invalid tracking pose");
        if(u.status==="track"&&goodPose&&!reset&&Number.isInteger(u.connected)&&u.connected>0){
          row.status=2;row.confidence=3;row.position=p.slice(4);row.quaternion=[p[1],p[2],p[3],p[0]];
        }
        if(options.inspect&&typeof options.observe==='function')options.observe(session,row,f);
      }catch(e){row.code=1;row.reason=String(e?.message??e);fatal=row.reason;}
    }
  }finally{session.free();}
  return {rows,processed,imuSamples:i,fatal};
}

export async function fixtureTests(){
  const assert=(v,m)=>{if(!v)throw Error(m);};
  const q=[0,0,Math.SQRT1_2,Math.SQRT1_2],cal={value0:{T_imu_cam:[{qx:q[0],qy:q[1],qz:q[2],qw:q[3],px:.14,py:0,pz:0}]}};
  const r={width:16,height:16,calibration:{fx:10,fy:10,cx:8,cy:8},cameraFromImu:[0,0,-q[2],q[3]],frames:[.01,.02,.03,.04,.05,.06].map(t=>({t,truth:{position:[999,999,999],quaternion:[0,0,0,1]}})),imu:[0,.015,.025,.035,.045,.055,.065].map(t=>({t,gyro:[1,2,3],accel:[4,5,6]}))};
  const a=makeRig(r,cal,"rotation-only"),b=makeRig(r,cal,"full-extrinsics");
  assert(a.imuFromCamera[4]===0&&b.imuFromCamera[4]===.14&&a.imuFromCamera[0]===q[3],"extrinsics");
  let rejected=false;try{makeRig({...r,cameraFromImu:[0,0,0,1]},cal,"full-extrinsics");}catch{rejected=true;}assert(rejected,"mismatched rotation");
  let freed=0;
  class Fake{
    constructor(rig){this.last=-1;this.n=0;assert(!("truth" in rig),"truth not passed");}
    ready(t){return this.last>=t;}
    pushImu(v){assert(v.length===7&&v[1]===1&&v[4]===4,"IMU order");this.last=v[0];return 1;}
    process(t,gray){assert(this.last>=t&&this.last-t<=15000000&&gray.length===256,"IMU bracket and image");const n=this.n++;return {t,status:["wait","track","coast","reset:speed","track","track"][n],connected:n===5?0:3,resets:n>=3?1:0,camera:[q[3],q[0],q[1],q[2],1,2,3]};}
    free(){freed++;}
  }
  const out=await replayVisloc(Fake,r,b,()=>new Uint8Array(256),()=>0);
  assert(out.rows.length===6&&out.processed===6&&out.imuSamples===7,"timeline");
  assert(out.rows.map(x=>x.confidence).join(",")==="0,3,0,0,3,0","conservative readiness");
  assert(out.rows[1].quaternion[2]===q[2]&&out.rows[1].position[0]===1,"pose convention");
  assert(out.rows[1].imuLeadMs===5&&freed===1,"lead and cleanup");
  class Broken extends Fake{process(t){return {...super.process(t,new Uint8Array(256)),t:t+1};}}
  const bad=await replayVisloc(Broken,r,b,()=>new Uint8Array(256),()=>0);
  assert(bad.rows.length===6&&bad.fatal&&bad.rows[0].code===1&&bad.rows[1].reason==="not processed"&&freed===2,"fatal fail closed");
  const short=await replayVisloc(Fake,{...r,imu:r.imu.slice(0,3)},b,()=>new Uint8Array(256),()=>0);
  assert(short.processed===2&&short.rows.length===6&&short.rows[2].reason==="IMU unavailable"&&freed===3,"missing IMU");
  return "9 fixture assertions passed (mock Vio, not estimator accuracy)";
}
