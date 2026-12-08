const $=id=>document.getElementById(id);
let sourceUrl=null,resultUrl=null;
$('source').onchange=()=>{
  if(sourceUrl)URL.revokeObjectURL(sourceUrl);
  if(resultUrl){URL.revokeObjectURL(resultUrl);resultUrl=null;}
  $('download').hidden=true;$('progress').hidden=true;
  const file=$('source').files[0];sourceUrl=file?URL.createObjectURL(file):null;
  $('compile').disabled=!file;$('preview').hidden=!file;$('status').textContent=file?'Ready to compile.':'Select an image to begin.';
  if(file)$('preview').src=sourceUrl;else $('preview').removeAttribute('src');
};
$('compile').onclick=async()=>{
  if(!sourceUrl)return;
  $('compile').disabled=$('source').disabled=true;$('download').hidden=true;$('progress').hidden=false;$('progress').value=0;$('status').textContent='Compiling locally…';
  try{
    const {Compiler}=await import('../shared/ar/vendor/mindar/mindar-image.prod.js');
    const image=$('preview');await image.decode();if(!image.naturalWidth||!image.naturalHeight)throw new Error('Invalid image');
    const scale=Math.min(1,1024/Math.max(image.naturalWidth,image.naturalHeight)),canvas=document.createElement('canvas');
    canvas.width=Math.round(image.naturalWidth*scale);canvas.height=Math.round(image.naturalHeight*scale);canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
    const compiler=new Compiler();await compiler.compileImageTargets([canvas],p=>{$('progress').value=p;$('status').textContent='Compiling: '+Math.round(p)+'%';});
    if(resultUrl)URL.revokeObjectURL(resultUrl);resultUrl=URL.createObjectURL(new Blob([compiler.exportData()],{type:'application/octet-stream'}));
    $('download').href=resultUrl;$('download').hidden=false;$('progress').value=100;$('status').textContent='Compiled successfully. Download the target file.';
  }catch(e){$('status').textContent='Compilation failed: '+e.message;}
  finally{$('compile').disabled=$('source').disabled=false;}
};
window.addEventListener('pagehide',()=>{if(sourceUrl)URL.revokeObjectURL(sourceUrl);if(resultUrl)URL.revokeObjectURL(resultUrl);});
