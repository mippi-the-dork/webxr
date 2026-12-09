// Experimental transport worker. Module is supplied by isolated CI build, never CDN.
import {SquareMarkerDetector} from '../shared/ar/marker.mjs';
let vio=null,lastImu=-1,detector=null,width=0,height=0;
self.onmessage=async({data:m})=>{try{
 if(m.kind==='init'){if(vio)throw Error('Already initialized');const mod=await import('../pkg/visloc_wasm.js');await mod.default();if(mod.threadedBuild()||mod.threads()!==1)throw Error('Wrong build');vio=new mod.Vio(m.rig,{});lastImu=-1;width=m.rig.width;height=m.rig.height;detector=m.detectMarker===true?new SquareMarkerDetector():null;self.postMessage({id:m.id,ready:true});return;}
 if(m.kind!=='frame'||!vio)throw Error('Not initialized');
 for(let i=0;i<m.imu.length;i+=7){const sample=m.imu.subarray(i,i+7);if(!Number.isSafeInteger(sample[0])||sample[0]<=lastImu||vio.pushImu(sample)!==1)throw Error('Invalid motion sequence');lastImu=sample[0];}
 const markerStart=performance.now(),corners=detector?detector.detect(m.gray,width,height):null,markerMs=performance.now()-markerStart;
 const result=vio.ready(m.t)?vio.process(m.t,m.gray):{t:m.t,status:'wait',camera:null};self.postMessage({id:m.id,...result,...(detector?{markerCorners:corners??null,markerMs}:{})});
 }catch(e){self.postMessage({id:m.id,error:String(e)});}
};
