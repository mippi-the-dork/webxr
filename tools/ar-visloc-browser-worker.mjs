import {makeRig,replayVisloc} from './ar-visloc-adapter.mjs';
self.onmessage=async({data})=>{
 try{
  const {recording,calibration,frames}=data;
  const mod=await import('../pkg/visloc_wasm.js');await mod.default();
  if(mod.threadedBuild()||mod.threads()!==1)throw Error('Wrong build');
  const rig=makeRig(recording,calibration,'full-extrinsics');let i=0;
  const result=await replayVisloc(mod.Vio,recording,rig,()=>new Uint8Array(frames[i++]));
  self.postMessage({result});
 }catch(e){self.postMessage({error:String(e)});}
};
