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

// The pinned Viro session waits for video.play() before assigning its video.
// Watch only the video attached to this session's stream, so a stalled decoder
// can be released without touching other camera users or changing vendor code.
// Permission prompts remain cancelable by ManagedProvider and are not timed out.
export async function startCameraSession(session,signal,{timeout=15000,pollMs=50,findVideo=stream=>Array.from(globalThis.document?.querySelectorAll('video')??[]).find(v=>v.srcObject===stream),now=()=>performance.now()}={}){
 let acquiredAt=null,timer,observer,ownedVideo=null,settled=false;
 const release=()=>{try{session.stop();}catch{}finally{try{if(ownedVideo?.srcObject)stopVideo(ownedVideo);else ownedVideo?.remove();}catch{}}};
 let rejectWatch;
 const watched=new Promise((_,reject)=>{rejectWatch=reject;});
 const inspect=()=>{
  if(settled||!session.stream)return;
  acquiredAt??=now();ownedVideo??=findVideo(session.stream);
  // Ensure vendor stop() can remove a video that has not finished play().
  if(ownedVideo&&!session.video)session.video=ownedVideo;
  if(signal?.aborted||now()-acquiredAt>=timeout){
   const error=signal?.aborted?abortError():new Error('Camera did not start delivering video. Try again.');
   settled=true;release();rejectWatch(error);
  }
 };
 timer=setInterval(inspect,pollMs);
 if(globalThis.MutationObserver&&globalThis.document?.body){observer=new MutationObserver(inspect);observer.observe(document.body,{childList:true,subtree:true});}
 const startup=Promise.resolve().then(()=>session.start());
 // A late continuation after timeout must not retain a stream or engine.
 startup.then(()=>{if(settled)release();},()=>{if(settled)release();});
 try{await Promise.race([startup,watched]);checkAbort(signal);}
 catch(e){release();throw e;}
 finally{settled=true;clearInterval(timer);observer?.disconnect();}
}
