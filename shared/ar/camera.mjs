import {checkAbort,abortError} from './lifecycle.mjs';
// Camera lifecycle for browser-based providers. Never stores or uploads frames.
export function cameraAvailable(){return !!(globalThis.isSecureContext&&globalThis.navigator?.mediaDevices?.getUserMedia);}
export function stopVideo(video){
  if(!video)return;
  for(const t of video.srcObject?.getTracks()||[]){try{t.stop();}catch{}}
  try{video.pause();}finally{video.srcObject=null;video.remove();}
}
export async function playVideo(video,signal,timeout=15000){
  let timer,abort;
  try{
    await Promise.race([video.play(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('Camera did not start delivering video. Try again.')),timeout);abort=()=>reject(abortError());signal?.addEventListener('abort',abort,{once:true});if(signal?.aborted)abort();})]);
  }finally{clearTimeout(timer);signal?.removeEventListener('abort',abort);}
}
export async function openVideo(container,signal){
  checkAbort(signal);
  if(!cameraAvailable())throw new Error('Camera requires HTTPS and browser permission.');
  const video=document.createElement('video');video.muted=true;video.playsInline=true;video.autoplay=true;video.className='ar-camera';
  let stream;
  try{
    stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:960},height:{ideal:720}}});
    checkAbort(signal);video.srcObject=stream;container.prepend(video);await playVideo(video,signal);checkAbort(signal);if(!video.videoWidth||!video.videoHeight)throw new Error('Camera returned no video dimensions.');
    video.width=video.videoWidth;video.height=video.videoHeight;
    return video;
  }catch(e){if(stream&&video.srcObject!==stream)for(const t of stream.getTracks()){try{t.stop();}catch{}}stopVideo(video);throw e;}
}
