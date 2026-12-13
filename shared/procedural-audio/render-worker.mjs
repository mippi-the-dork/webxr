import {renderPreset} from './index.mjs';
self.onmessage=({data})=>{
  const {id,path}=data;
  try {
    const result=renderPreset(path);
    self.postMessage({id,result},result.channels.map(c=>c.buffer));
  } catch(error) {
    self.postMessage({id,error:String(error?.message||error)});
  }
};
