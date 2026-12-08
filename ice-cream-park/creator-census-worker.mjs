// Isolated from the renderer, input and AR session. The parent can terminate
// this worker at any time, including during an expensive feasibility check.
import {countStaticLayoutsLocal} from './creator-census.mjs?v=20261208-27';
self.onmessage=async({data:{level,index,settings}})=>{
 try{
  const result=await countStaticLayoutsLocal(level,index,{...settings,onProgress:(n,total,mode,progress)=>self.postMessage({kind:'progress',n,total,mode,progress})});
  self.postMessage({kind:'done',result});
 }catch(e){self.postMessage({kind:'error',message:e.message});}
};
