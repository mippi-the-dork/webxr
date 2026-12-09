// Isolated experimental worker transport. One active request; no frame backlog.
export class VislocWorkerSession{
 constructor(factory,{timeoutMs=5000,now=()=>performance.now()}={}){this.factory=factory;this.timeoutMs=timeoutMs;this.now=now;this.generation=0;this.seq=0;this.worker=null;this.pending=null;this.state='stopped';this.lastFrame=-Infinity;this.dropped=0;}
 start(rig){this.stop();const generation=++this.generation;this.worker=this.factory();this.state='starting';this.lastFrame=-Infinity;
 this.worker.onmessage=e=>{const m=e.data,p=this.pending;if(generation!==this.generation||!p||m?.id!==p.id)return;if(m.error){this.stop(String(m.error));return;}clearTimeout(p.timer);this.pending=null;if(p.kind==='init'){this.state='ready';p.resolve(m);return;}if(m.t!==p.t||this.now()-p.arrival>250){this.stop('stale or mismatched result');p.reject(Error('stale result'));return;}p.resolve(m);};
 this.worker.onerror=()=>{if(generation===this.generation)this.stop('worker error');};
 return this.request('init',{rig});}
 request(kind,data,transfer=[]){if(!this.worker||this.pending)return Promise.reject(Error('worker busy or stopped'));const id=++this.seq;return new Promise((resolve,reject)=>{const timer=setTimeout(()=>this.stop('worker timeout'),this.timeoutMs);this.pending={id,kind,t:data.t,arrival:this.now(),timer,resolve,reject};try{this.worker.postMessage({kind,id,...data},transfer);}catch(e){this.stop(String(e));}});}
 frame(t,gray,imu){if(this.state!=='ready'||this.pending){this.dropped++;return Promise.resolve(null);}if(!Number.isSafeInteger(t)||t<=this.lastFrame||!(gray instanceof Uint8Array)||gray.length>4000000||!(imu instanceof Float64Array)||imu.length%7||imu.length>512*7||!imu.every(Number.isFinite)){this.stop('invalid frame');return Promise.reject(Error('invalid frame'));}this.lastFrame=t;return this.request('frame',{t,gray,imu},[gray.buffer,imu.buffer]);}
 stop(reason='session stopped'){this.generation++;const p=this.pending;this.pending=null;if(p){clearTimeout(p.timer);p.reject(Error(reason));}if(this.worker){this.worker.onmessage=null;this.worker.onerror=null;this.worker.terminate();this.worker=null;}this.state='stopped';}
}
