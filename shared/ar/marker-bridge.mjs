// A bounded similarity fit, never a replacement for continuous SLAM.
// Both observations must come from the exact same processed camera frame.
const MAX_AGE=3000,MAX_TRAVEL=.5,FRESH=250;
const difference=(a,b)=>a.p.distanceTo(b.p),angle=(a,b)=>a.q.angleTo(b.q);
function unpack(T,m){
 if(!Array.isArray(m)||m.length!==16||!m.every(Number.isFinite))return null;
 if(Math.abs(m[3])+Math.abs(m[7])+Math.abs(m[11])+Math.abs(m[15]-1)>1e-6)return null;
 const matrix=new T.Matrix4().fromArray(m);if(Math.abs(matrix.determinant()-1)>.02)return null;
 const p=new T.Vector3(),q=new T.Quaternion(),scale=new T.Vector3();matrix.decompose(p,q,scale);
 if(scale.distanceTo(new T.Vector3(1,1,1))>.02||Math.abs(q.length()-1)>.01||pack(T,{p,q}).some((x,i)=>Math.abs(x-m[i])>.02))return null;return {p,q};
}
function pack(T,{p,q}){return new T.Matrix4().compose(p,q,new T.Vector3(1,1,1)).toArray();}
function map(f,v){return {p:v.p.clone().applyQuaternion(f.q).multiplyScalar(f.scale).add(f.t),q:f.q.clone().multiply(v.q)};}
function fit(T,pairs){
 if(pairs.length<5)return null;
 const vm=new T.Vector3(),mm=new T.Vector3(),q=new T.Quaternion(0,0,0,0),ref=pairs[0].m.q.clone().multiply(pairs[0].v.q.clone().invert());
 for(const {v,m} of pairs){vm.add(v.p);mm.add(m.p);const r=m.q.clone().multiply(v.q.clone().invert()),sign=r.dot(ref)<0?-1:1;q.set(q.x+sign*r.x,q.y+sign*r.y,q.z+sign*r.z,q.w+sign*r.w);}
 q.normalize();if(new T.Vector3(0,1,0).applyQuaternion(q).y<.965)return null;vm.divideScalar(pairs.length);mm.divideScalar(pairs.length);
 let num=0,den=0,span=0,rawSpan=0;for(const {v,m} of pairs){const d=v.p.clone().sub(vm);den+=d.lengthSq();num+=d.applyQuaternion(q).dot(m.p.clone().sub(mm));span=Math.max(span,m.p.distanceTo(pairs[0].m.p));rawSpan=Math.max(rawSpan,v.p.distanceTo(pairs[0].v.p));}
 const scale=num/den;if(span<.08||rawSpan<.03||!(scale>=.2&&scale<=5))return null;
 const f={q,scale,t:mm.clone().sub(vm.applyQuaternion(q).multiplyScalar(scale)),error:0};
 for(const {v,m} of pairs){const predicted=map(f,v),d=difference(predicted,m);f.error=Math.max(f.error,d);if(d>.025||angle(predicted,m)>.0873)return null;}
 return f;
}
export class MarkerBridge{
 constructor(T){this.T=T;this.resetSerial=0;this.pairs=[];this.fit=null;this.lastMarker=null;this.candidate=null;this.lastFrame=null;this.streak=0;this.recoveries=0;this.ever=false;this.state='searching';this.camera=null;this.reason='scan marker';}
 invalidate(reason='camera interrupted'){this.resetSerial++;this.pairs=[];this.fit=null;this.streak=0;this.lastMarker=null;this.candidate=null;this.camera=null;this.state='searching';this.reason=reason;this.lastFrame=null;}
 update({time,markerCamera,vioCamera,vioReady}){
  if(!Number.isFinite(time)||this.lastFrame!==null&&time<=this.lastFrame)return;
  if(this.lastFrame!==null&&time-this.lastFrame>FRESH)this.invalidate('frame gap');
  this.lastFrame=time;const T=this.T,m=unpack(T,markerCamera),v=vioReady?unpack(T,vioCamera):null;
  const previous=this.state;this.state='searching';this.camera=null;this.reason='scan marker';
  if(!v){this.fit=null;this.pairs=[];}
  if(m){
   // Check conflicts BEFORE confirmation: a single inconsistent marker
   // observation must never extend the trust window of a previous fit.
   if(v&&this.fit){const p=map(this.fit,v);if(difference(p,m)>.04||angle(p,m)>.105){this.fit=null;this.pairs=[];if(previous!=='searching')this.recoveries++;}}
   if(this.candidate&&time-this.candidate.time<=FRESH&&difference(m,this.candidate.pose)<.15&&angle(m,this.candidate.pose)<.6)this.streak++;else this.streak=1;
   this.candidate={time,pose:m};
   if(this.streak<3){this.reason='confirming marker';return;}
   this.lastMarker={time,pose:m};
   if(v){
    this.pairs=this.pairs.filter(x=>time-x.time<10000);
    if(!this.pairs.length||difference(m,this.pairs.at(-1).m)>.012){this.pairs.push({time,m,v});if(this.pairs.length>20)this.pairs.shift();}
    const candidate=fit(T,this.pairs.slice(0,-1)),last=this.pairs.at(-1);
    if(candidate&&last&&difference(map(candidate,last.v),last.m)<=.025&&angle(map(candidate,last.v),last.m)<=.0873)this.fit=fit(T,this.pairs);
   }
   this.state='marker';this.camera=pack(T,m);this.reason=this.fit?'scale locked':'move sideways with marker visible';
  }else{
   this.streak=0;this.candidate=null;
   if(this.fit&&v&&this.lastMarker&&time-this.lastMarker.time<=MAX_AGE){
    const p=map(this.fit,v);if(difference(p,this.lastMarker.pose)<=MAX_TRAVEL){this.state='bridged';this.camera=pack(T,p);this.reason='bounded surface tracking';}
   }
   if(this.state==='searching'){this.fit=null;this.pairs=[];this.reason='return to marker';}
  }
  if(this.state!=='searching'){if(previous==='searching'&&this.ever)this.recoveries++;this.ever=true;}
 }
 sample(now){
  if(this.lastFrame!==null&&now-this.lastFrame>FRESH)this.invalidate('stale camera frame');
  return {state:this.state,cameraMatrix:this.camera,reason:this.reason,recoveries:this.recoveries,scale:this.fit?.scale??null,fitError:this.fit?.error??null,pairs:this.pairs.length,markerAgeMs:this.lastMarker?Math.max(0,now-this.lastMarker.time):null};
 }
 transform(matrix){const v=unpack(this.T,matrix);return this.fit&&v?pack(this.T,map(this.fit,v)):null;}
}
