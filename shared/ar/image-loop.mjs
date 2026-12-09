// MindAR 1.2.5 adapter: one solver per distinct delivered image, bounded
// asynchronous worker calls, deterministic tensor release. Vendor files stay
// pinned and unmodified. The controller's internal APIs are version-specific.
import {PoseFilter} from './vendor/viro/dist/poseFilter.js';
import {rigidMatrix} from './math.mjs';
import {ProcessingWindow} from './performance.mjs';
export class ImageFrameLoop{
 constructor({controller,video,freshness,targetIndex,convert,THREE,configurationValid=()=>true,onError=()=>{},now=()=>performance.now(),requestFrame=f=>requestAnimationFrame(f),cancelFrame=id=>cancelAnimationFrame(id),timeout=5000,maxPoseAge=750}){
  Object.assign(this,{controller,video,freshness,targetIndex,convert,THREE,configurationValid,onError,now,requestFrame,cancelFrame,timeout,maxPoseAge});
  this.running=false;this.lastSequence=-1;this.generation=-1;this.processedFrames=0;this.dropped=0;this.recoveries=0;this.everReady=false;this.filter=new PoseFilter();this.cost=new ProcessingWindow({budgetMs:33});this.reset();
 }
 configurationOkay(){if(this.configurationValid())return true;this.running=false;this.reset();return false;}
 reset(){this.transform=null;this.matrix=null;this.lastFrame=-Infinity;this.streak=0;this.filter.reset();}
 start(){if(this.running)return;this.running=true;this.schedule();}
 schedule(){if(this.running)this.handle=this.requestFrame(()=>{this.handle=null;this.inFlight=this.step();});}
 async worker(task){
  let timer,reject;const stop=new Promise((_,r)=>{reject=r;timer=setTimeout(()=>r(new Error('Image tracking worker timed out. Restart AR.')),this.timeout);});
  this.cancelWorker=()=>reject(new DOMException('Tracking stopped','AbortError'));
  try{return await Promise.race([task(),stop]);}finally{clearTimeout(timer);this.cancelWorker=null;}
 }
 async step(){
  if(!this.running)return;
  if(!this.configurationOkay())return;
  const f=this.freshness.sample();
  if(this.generation!==f.generation){this.generation=f.generation;this.reset();}
  if(!f.fresh){this.reset();this.schedule();return;}
  if(f.sequence===this.lastSequence){this.schedule();return;}
  this.lastSequence=f.sequence;const start=this.now(),captureTime=start-(f.ageMs??0);let input;
  try{
   input=this.controller.inputLoader.loadInput(this.video);
   if(!this.transform){const found=await this.worker(()=>this.controller._detectAndMatch(input,[this.targetIndex]));if(found.targetIndex===this.targetIndex)this.transform=found.modelViewTransform;}
   if(!this.running||!this.configurationOkay())return;
   if(this.transform)this.transform=await this.worker(()=>this.controller._trackAndUpdate(input,this.transform,this.targetIndex));
   if(!this.running||!this.configurationOkay())return;
   this.processedFrames++;const current=this.freshness.sample();
   if(!current.fresh||current.generation!==f.generation||this.now()-captureTime>this.maxPoseAge){this.dropped++;this.reset();return;}
   const matrix=this.transform?this.convert(this.controller.getWorldMatrix(this.transform,this.targetIndex)):null;
   if(!rigidMatrix(matrix)){this.reset();return;}
   const T=this.THREE,m=new T.Matrix4().fromArray(matrix),p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3();m.decompose(p,q,s);
   const filtered=this.filter.apply(captureTime/1000,p.toArray(),q.toArray());this.streak++;
   if(this.streak>=3){if(!this.matrix&&this.everReady)this.recoveries++;this.everReady=true;this.matrix=new T.Matrix4().compose(new T.Vector3(...filtered.position),new T.Quaternion(...filtered.rotation),new T.Vector3(1,1,1)).toArray();this.lastFrame=captureTime;}
  }catch(e){this.reset();if(this.running){this.running=false;this.onError(e);}}
  finally{try{input?.dispose();}catch(e){if(this.running){this.running=false;this.onError(e);}}finally{this.cost.add(this.now()-start);this.schedule();}}
 }
 sample(){
  const f=this.freshness.sample(),valid=this.running&&this.configurationOkay()&&f.fresh&&f.generation===this.generation&&this.now()-this.lastFrame<=this.maxPoseAge&&this.matrix;
  if(!valid&&this.matrix)this.reset();
  return {cameraMatrix:valid?this.matrix:null,processedFrames:this.processedFrames,recoveries:this.recoveries,dropped:this.dropped,processing:this.cost.snapshot(this.now()),freshness:f};
 }
 async stop(){this.running=false;if(this.handle!=null)this.cancelFrame(this.handle);this.handle=null;this.cancelWorker?.();await this.inFlight;this.reset();}
}
