// Cooperative stop flushes the latest confirmed counts and replayable examples.
import {countStaticLayoutsLocal} from './creator-census.mjs?v=20261208-34';
let stopping=false;
self.onmessage=async({data})=>{
 if(data.kind==='stop'){stopping=true;return;}
 const {level,index,settings}=data;
 stopping=false;
 try{
  const result=await countStaticLayoutsLocal(level,index,{...settings,cancel:()=>stopping,onProgress:(n,total,mode,progress)=>self.postMessage({kind:'progress',n,total,mode,progress})});
  self.postMessage({kind:'done',result});
 }catch(e){self.postMessage({kind:'error',message:e.message});}
};
