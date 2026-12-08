import {validateImageTarget} from '../shared/ar/image-target.mjs';
import {createMindARRealm} from '../shared/ar/image.mjs';
const $=id=>document.getElementById(id);
let sourceUrl=null,resultBlob=null,active=null;
$('source').onchange=()=>{
  if(sourceUrl)URL.revokeObjectURL(sourceUrl);sourceUrl=null;resultBlob=null;
  $('download').hidden=true;$('progress').hidden=true;
  const file=$('source').files[0];if(file&&file.size>20*1024*1024){$('compile').disabled=true;$('preview').hidden=true;$('status').textContent='Choose an image smaller than 20 MiB.';return;}
  sourceUrl=file?URL.createObjectURL(file):null;
  $('compile').disabled=!file;$('preview').hidden=!file;$('status').textContent=file?'Ready to compile.':'Select an image to begin.';
  if(file)$('preview').src=sourceUrl;else $('preview').removeAttribute('src');
};
$('compile').onclick=async()=>{
  if(!sourceUrl||active)return;
  const controller=new AbortController();active=controller;let realm,timer,abort;
  $('compile').disabled=$('source').disabled=true;$('cancel').hidden=false;$('download').hidden=true;$('progress').hidden=false;$('progress').value=0;$('status').textContent='Compiling locally…';
  try{
    const image=$('preview');await image.decode();if(!image.naturalWidth||!image.naturalHeight)throw Error('Invalid image');if(image.naturalWidth*image.naturalHeight>24e6)throw Error('Image exceeds 24 megapixels. Resize it before compiling.');
    const scale=Math.min(1,1024/Math.max(image.naturalWidth,image.naturalHeight)),canvas=document.createElement('canvas');
    canvas.width=Math.round(image.naturalWidth*scale);canvas.height=Math.round(image.naturalHeight*scale);canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
    const {iframe,Compiler}=await createMindARRealm(controller.signal);realm=iframe;const compiler=new Compiler();
    const interrupted=new Promise((_,reject)=>{abort=()=>reject(Error('Compilation canceled.'));controller.signal.addEventListener('abort',abort,{once:true});timer=setTimeout(()=>reject(Error('Compilation timed out. Try a smaller image.')),120000);if(controller.signal.aborted)abort();});
    await Promise.race([compiler.compileImageTargets([canvas],p=>{if(active===controller){$('progress').value=p;$('status').textContent='Compiling: '+Math.round(p)+'%';}}),interrupted]);
    const data=compiler.exportData();if(data.byteLength>16*1024*1024)throw Error('Compiled target exceeds 16 MiB. Try a smaller image.');
    validateImageTarget(data);
    resultBlob=new Blob([data],{type:'application/octet-stream'});
    $('download').hidden=false;$('progress').value=100;$('status').textContent='Compiled successfully. Download the target file.';
  }catch(e){$('status').textContent=controller.signal.aborted?'Compilation canceled.':'Compilation failed: '+e.message;}
  finally{clearTimeout(timer);controller.signal.removeEventListener('abort',abort);realm?.remove();active=null;$('cancel').hidden=true;$('compile').disabled=$('source').disabled=false;}
};
$('cancel').onclick=()=>active?.abort();
$('download').onclick=()=>{if(!resultBlob)return;const url=URL.createObjectURL(resultBlob),a=document.createElement('a');a.href=url;a.download='target.mind';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
window.addEventListener('pagehide',()=>{active?.abort();if(sourceUrl)URL.revokeObjectURL(sourceUrl);});
