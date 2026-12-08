import {calibrateCamera,checkCalibrationView,minViews,maxViews,cameraIdentity,makeCalibrationProfile,calibrationKey,readCalibration} from '../shared/ar/calibration.mjs';
import {playVideo,stopVideo,cameraAvailable} from '../shared/ar/camera.mjs';
const $=id=>document.getElementById(id),video=$('camera'),canvas=$('snapshot'),ctx=canvas.getContext('2d',{willReadFrequently:true}),source=document.createElement('canvas'),src=source.getContext('2d',{willReadFrequently:true});
const angle=()=>window.screen?.orientation?.angle??window.orientation??0;
let generation=0,controller=null,active=false,frozen=false,points=[],views=[],identity=null,result=null;
const msg=t=>{$('status').textContent=t;};
const same=(a,b)=>a&&b&&['deviceId','width','height','angle','zoom','facing'].every(k=>a[k]===b[k]);
function refresh(){
 $('start-camera').disabled=active||!!controller||!$('square').checked||!cameraAvailable();
 $('stop-camera').disabled=!active&&!controller;
 $('capture').disabled=!active||frozen||views.length>=maxViews;
 $('undo').disabled=!frozen||!points.length;$('retake').disabled=!frozen;$('add-view').disabled=!frozen||points.length!==9;
 $('remove-view').disabled=!views.length;$('reset-views').disabled=!views.length&&!frozen;
 $('evaluate').disabled=views.length<minViews||frozen||!$('square').checked;
 $('save').disabled=!result?.accepted||!identity?.deviceId||identity.facing==='user'||!$('square').checked;
 $('clear-profile').disabled=!readCalibration();
 $('count').textContent=views.length+' / '+minViews+' views required (maximum '+maxViews+').';
 $('views').replaceChildren(...views.map((v,i)=>{const li=document.createElement('li');li.textContent='View '+(i+1)+' · grid fit '+v.rms.toFixed(2)+' px';return li;}));
 $('point-instruction').textContent=frozen?(points.length===9?'Check the marked centers, then Keep view.':'Tap dot '+(points.length+1)+' of 9: '+['top','middle','bottom'][Math.floor(points.length/3)]+' '+['left','center','right'][points.length%3]+'.'):'';
}
function invalidate(){result=null;$('result').textContent='';$('checks').replaceChildren();}
function stop(text='Camera stopped. Captured point coordinates are kept in this page.'){
 generation++;controller?.abort();controller=null;active=false;frozen=false;points=[];stopVideo(video); // stopVideo removes its element; reattach in original preview.
 $('preview').prepend(video);video.hidden=true;canvas.hidden=true;source.width=source.height=1;canvas.width=canvas.height=1;msg(text);refresh();
}
$('square').onchange=()=>{if(!$('square').checked)invalidate();refresh();};
$('start-camera').onclick=async()=>{
 if(active||controller)return;
 const token=++generation,abort=new AbortController();controller=abort;refresh();msg('Opening camera. Allow access when prompted.');
 let stream;
 try{
  // Match pinned Viro defaults, including delivered frame crop.
  stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'environment',width:1280,height:960}});
  if(token!==generation){stream.getTracks().forEach(t=>t.stop());return;}
  video.srcObject=stream;video.hidden=false;await playVideo(video,abort.signal);
  if(token!==generation){stream.getTracks().forEach(t=>t.stop());return;}
  const current=cameraIdentity(video,angle());
  if(!current.width||!current.height||current.facing==='user')throw Error('Rear camera or video dimensions unavailable.');
  if(views.length&&!same(identity,current))throw Error('Camera configuration changed. Reset captured views before continuing.');
  identity=current;active=true;controller=null;
  stream.getVideoTracks().forEach(t=>t.addEventListener('ended',()=>{if(generation===token)stop('Camera stopped by the browser.');},{once:true}));
  msg('Camera ready: '+identity.width+' × '+identity.height+'. '+(!identity.deviceId?'Camera identity unavailable; you can evaluate but not save a profile.':'Freeze a clear, tilted view.'));refresh();
 }catch(e){if(token===generation)stop(e.message||'Unable to open camera.');else stream?.getTracks().forEach(t=>t.stop());}
};
$('stop-camera').onclick=()=>stop();
function currentCamera(){return same(identity,cameraIdentity(video,angle()));}
$('capture').onclick=()=>{
 if(!active||!currentCamera()){stop('Camera configuration changed. Reset views if necessary.');return;}
 invalidate();source.width=canvas.width=identity.width;source.height=canvas.height=identity.height;
 src.drawImage(video,0,0,source.width,source.height);frozen=true;points=[];video.hidden=true;canvas.hidden=false;draw();refresh();
};
function draw(){
 ctx.drawImage(source,0,0);const r=Math.max(7,source.width*.009);
 points.forEach(([x,y],i)=>{ctx.strokeStyle='#eafb9b';ctx.fillStyle='#eafb9b';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke();ctx.font=Math.ceil(r*1.5)+'px system-ui';ctx.fillText(String(i+1),x+r,y-r);});
}
// Refine a tap to a compact, fully contained dark dot near the pointer. If no
// unambiguous component is found, keep the user's original coordinate.
function refine(x,y){
 const r=Math.max(8,Math.round(Math.max(source.width,source.height)*.017)),left=Math.max(0,Math.round(x)-r),top=Math.max(0,Math.round(y)-r),w=Math.min(source.width-left,2*r+1),h=Math.min(source.height-top,2*r+1);
 if(w<3||h<3)return [x,y];const {data}=src.getImageData(left,top,w,h),lum=new Uint8Array(w*h);let lo=255,hi=0;
 for(let i=0;i<lum.length;i++){const v=lum[i]=Math.round(.299*data[4*i]+.587*data[4*i+1]+.114*data[4*i+2]);lo=Math.min(lo,v);hi=Math.max(hi,v);}
 if(hi-lo<80)return [x,y];const threshold=lo+(hi-lo)*.35,visited=new Uint8Array(w*h),candidates=[];
 for(let i=0;i<lum.length;i++){
  if(visited[i]||lum[i]>threshold)continue;visited[i]=1;const queue=[i];let sx=0,sy=0,edge=false,xmin=w,xmax=0,ymin=h,ymax=0;
  for(let j=0;j<queue.length;j++){const k=queue[j],u=k%w,v=Math.floor(k/w);sx+=u;sy+=v;xmin=Math.min(xmin,u);xmax=Math.max(xmax,u);ymin=Math.min(ymin,v);ymax=Math.max(ymax,v);if(!u||!v||u===w-1||v===h-1)edge=true;
   for(const [a,b] of [[u-1,v],[u+1,v],[u,v-1],[u,v+1]])if(a>=0&&a<w&&b>=0&&b<h){const n=b*w+a;if(!visited[n]&&lum[n]<=threshold){visited[n]=1;queue.push(n);}}
  }
  const n=queue.length,xx=sx/n+left,yy=sy/n+top,dist=Math.hypot(xx-x,yy-y),dx=xmax-xmin+1,dy=ymax-ymin+1;
  if(!edge&&n>=4&&dist<r*.7&&n/(dx*dy)>.35&&dx/dy>.4&&dx/dy<2.5)candidates.push({xx,yy,dist});
 }
 candidates.sort((a,b)=>a.dist-b.dist);return candidates.length===1||candidates.length>1&&candidates[1].dist-candidates[0].dist>3?[candidates[0].xx,candidates[0].yy]:[x,y];
}
canvas.onpointerup=e=>{
 if(!frozen||points.length>=9)return;const rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.left)*canvas.width/rect.width,y=(e.clientY-rect.top)*canvas.height/rect.height;
 if(x<0||y<0||x>=canvas.width||y>=canvas.height)return;points.push(refine(x,y));draw();refresh();
};
$('undo').onclick=()=>{points.pop();draw();refresh();};
function resume(){frozen=false;points=[];canvas.hidden=true;video.hidden=!active;source.width=source.height=1;canvas.width=canvas.height=1;refresh();}
$('retake').onclick=resume;
$('add-view').onclick=()=>{
 if(!frozen||points.length!==9)return;
 try{const rms=checkCalibrationView(points,identity.width,identity.height);views.push({points:points.map(p=>[...p]),rms});invalidate();resume();msg('View kept. Change the angle and target position before the next capture.');}
 catch(e){msg(e.message);}
};
$('remove-view').onclick=()=>{views.pop();invalidate();refresh();};
$('reset-views').onclick=()=>{views=[];invalidate();if(frozen)resume();if(!active)identity=null;refresh();msg('Captured views cleared.');};
$('evaluate').onclick=()=>{
 try{result=calibrateCamera(views.map(v=>v.points),identity.width,identity.height);$('result').textContent=JSON.stringify(result,null,2);const labels={poseDiversity:'Angles varied in both directions',frameCoverage:'Target covers at least 65% of each image dimension across views',fitStability:'Parameters consistent with and without validation views',fitError:'Low pinhole reprojection error',holdoutError:'Low error on two withheld views'};
  $('checks').replaceChildren(...Object.entries(result.checks).map(([key,pass])=>{const li=document.createElement('li');li.textContent=(pass?'Pass: ':'Needs work: ')+labels[key];return li;}));
  msg(result.accepted?'Calibration passed the provisional fit checks. Save to try it in the AR lab.':'Calibration was not accepted. Add diverse tilted views and verify dot order and target shape.');}
 catch(e){invalidate();msg(e.message);}refresh();
};
$('save').onclick=()=>{
 try{const profile=makeCalibrationProfile(result,identity);localStorage.setItem(calibrationKey,JSON.stringify(profile));msg('Saved locally. Open the AR Tracking Lab and enable the profile for Browser surface.');}
 catch(e){msg('Could not save: '+e.message);}refresh();
};
$('clear-profile').onclick=()=>{try{localStorage.removeItem(calibrationKey);msg('Saved camera profile forgotten.');}catch(e){msg('Could not remove profile: '+e.message);}refresh();};
window.addEventListener('pagehide',()=>stop());
document.addEventListener('visibilitychange',()=>{if(document.hidden&&(active||controller))stop('Camera stopped while page was hidden.');});
window.addEventListener('orientationchange',()=>{if(active||controller)stop('Orientation changed. Return to the original orientation or reset views.');});
refresh();
