// Both pointer and keyboard presses share one timer. A completed long press
// consumes the corresponding click, never opening the normal menu as well.
export function installQAHold(el,{short,long,begin=()=>{},cancel=()=>{},ms=10000,clock=globalThis}){
 let timer=null,active=null,fired=false,suppress=false;
 function start(id){if(active!==null)return;active=id;fired=false;suppress=false;begin();timer=clock.setTimeout(()=>{timer=null;fired=true;suppress=true;long()},ms)}
 function stop(id,aborted=false){if(active!==id)return;if(timer!==null){clock.clearTimeout(timer);timer=null}active=null;if(!fired&&aborted){suppress=true;cancel()}}
 el.addEventListener('pointerdown',e=>{if(e.button!==0)return;start(e.pointerId);el.setPointerCapture?.(e.pointerId)});
 el.addEventListener('pointermove',e=>{if(active!==e.pointerId||!el.getBoundingClientRect)return;const r=el.getBoundingClientRect();if(e.clientX<r.left-12||e.clientX>r.right+12||e.clientY<r.top-12||e.clientY>r.bottom+12)stop(e.pointerId,true)});
 el.addEventListener('pointerup',e=>stop(e.pointerId));
 el.addEventListener('pointercancel',e=>stop(e.pointerId,true));
 el.addEventListener('lostpointercapture',e=>stop(e.pointerId,true));
 el.addEventListener('keydown',e=>{if(e.key!==' '&&e.key!=='Enter')return;e.preventDefault();if(!e.repeat)start('key')});
 el.addEventListener('keyup',e=>{if((e.key===' '||e.key==='Enter')&&active==='key'){e.preventDefault();stop('key');if(!suppress)short()}});
 el.addEventListener('blur',()=>{if(active!==null)stop(active,true)});
 el.addEventListener('contextmenu',e=>{if(active!==null)e.preventDefault()});
 el.addEventListener('click',e=>{if(suppress){e.preventDefault();suppress=false;return}short()});
 return {cancel(){if(active!==null)stop(active,true)}};
}
