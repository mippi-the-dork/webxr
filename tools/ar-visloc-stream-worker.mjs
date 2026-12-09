// Experimental transport worker. Module is supplied by isolated CI build, never CDN.
let vio=null,lastImu=-1,detector=null,width=0,height=0;
self.onmessage=async({data:m})=>{try{
 if(m.kind==='init'){if(vio)throw Error('Already initialized');const mod=await import('../pkg/visloc_wasm.js');await mod.default();if(mod.threadedBuild()||mod.threads()!==1)throw Error('Wrong build');vio=new mod.Vio(m.rig,{});lastImu=-1;width=m.rig.width;height=m.rig.height;if(m.detectMarker===true){const {SquareMarkerDetector}=await import('../shared/ar/marker.mjs');detector=new SquareMarkerDetector();}self.postMessage({id:m.id,ready:true});return;}
 if(m.kind!=='frame'||!vio)throw Error('Not initialized');
 for(let i=0;i<m.imu.length;i+=7){const sample=m.imu.subarray(i,i+7);if(!Number.isSafeInteger(sample[0])||sample[0]<=lastImu||vio.pushImu(sample)!==1)throw Error('Invalid motion sequence');lastImu=sample[0];}
 const markerStart=performance.now(),corners=detector?detector.detect(m.gray,width,height):null,markerMs=performance.now()-markerStart;
 const estimateStart=performance.now(),result=vio.ready(m.t)?vio.process(m.t,m.gray):{t:m.t,status:'wait',camera:null},estimateMs=performance.now()-estimateStart;self.postMessage({id:m.id,...result,estimateMs,...(detector?{markerCorners:corners??null,markerMs}:{})});
 }catch(e){self.postMessage({id:m.id,error:String(e)});}
};
