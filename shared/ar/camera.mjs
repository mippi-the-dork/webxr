// Camera lifecycle for browser-based providers. Never stores or uploads frames.
export function cameraAvailable(){return !!(globalThis.isSecureContext&&globalThis.navigator?.mediaDevices?.getUserMedia);}
export function stopVideo(video){
  if(!video)return;
  video.srcObject?.getTracks().forEach(t=>t.stop());
  video.pause();video.srcObject=null;video.remove();
}
export async function openVideo(container){
  if(!cameraAvailable())throw new Error('Camera requires HTTPS and browser permission.');
  const video=document.createElement('video');video.muted=true;video.playsInline=true;video.autoplay=true;video.className='ar-camera';
  try{
    video.srcObject=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:960},height:{ideal:720}}});
    container.prepend(video);await video.play();if(!video.videoWidth||!video.videoHeight)throw new Error('Camera returned no video dimensions.');
    video.width=video.videoWidth;video.height=video.videoHeight;
    return video;
  }catch(e){stopVideo(video);throw e;}
}
