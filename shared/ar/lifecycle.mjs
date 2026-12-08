// A permission prompt cannot be programmatically dismissed. Cancel the app-side
// operation immediately; a late permission grant must still release its camera.
export function abortError(){return new DOMException('AR startup canceled','AbortError');}
export function checkAbort(signal){if(signal?.aborted)throw abortError();}
export class ManagedProvider {
  constructor(provider){this.provider=provider;this.id=provider.id;this.mode=provider.mode;this.widthMeters=provider.widthMeters;this.state='idle';}
  get video(){return this.provider.video;}
  available(){return this.provider.available();}
  start(){
    if(this.state!=='idle')throw new Error('Tracking provider already started');
    this.state='starting';this.controller=new AbortController();
    const signal=this.controller.signal;
    let rejectAbort;
    const canceled=new Promise((_,reject)=>{rejectAbort=reject;});
    this.cancel=()=>{this.controller.abort();rejectAbort(abortError());};
    // Invoke synchronously so motion permission retains user activation.
    let result;try{result=this.provider.start(signal);}catch(e){result=Promise.reject(e);}
    this.pending=Promise.resolve(result).then(async()=>{
      if(signal.aborted){await this.cleanup();throw abortError();}
      this.state='active';
    },async e=>{await this.cleanup();throw e;});
    return Promise.race([this.pending,canceled]);
  }
  async cleanup(){
    if(this.cleanupTask)return this.cleanupTask;
    this.state='stopping';
    this.cleanupTask=Promise.resolve().then(()=>this.provider.stop()).finally(()=>{this.state='stopped';});
    return this.cleanupTask;
  }
  async stop(){
    if(this.state==='starting'){this.state='canceling';this.cancel();return;}
    if(this.state==='canceling'||this.state==='idle'||this.state==='stopped')return;
    await this.cleanup();
  }
  sample(frame){
    if(this.state!=='active'||globalThis.document?.hidden)return {tracking:'searching',cameraMatrix:null,placementMatrix:null,metric:false};
    return this.provider.sample(frame);
  }
}
export function cameraInterrupted(video){
  const tracks=video?.srcObject?.getVideoTracks?.();
  return !!tracks?.length&&tracks.every(t=>t.readyState==='ended'||t.muted);
}

export function cameraEnded(video){
 const tracks=video?.srcObject?.getVideoTracks?.();
 return !!tracks?.length&&tracks.every(t=>t.readyState==='ended');
}
