// One contextual inspector per document. Content is supplied by the decision surface.
export function createInspector(doc=document){
 const win=doc.defaultView;
 const panel=doc.createElement('aside');panel.className='hex-inspector';panel.id='hex-context-inspector';panel.hidden=true;panel.setAttribute('role','tooltip');
 let anchor=null,timer=null,previousDescription=null;
 function close(){win.clearTimeout(timer);if(anchor){if(previousDescription===null)anchor.removeAttribute('aria-describedby');else anchor.setAttribute('aria-describedby',previousDescription);}anchor=null;panel.hidden=true;panel.replaceChildren();}
 function position(){if(!anchor?.isConnected){close();return;}const r=anchor.getBoundingClientRect(),p=panel.getBoundingClientRect(),margin=8;const x=Math.max(margin,Math.min(r.left,win.innerWidth-p.width-margin));const below=r.bottom+margin;const y=below+p.height<=win.innerHeight-margin?below:Math.max(margin,r.top-p.height-margin);panel.style.left=x+'px';panel.style.top=y+'px';}
 function show(target,content,touch=false){close();anchor=target;previousDescription=target.getAttribute('aria-describedby');target.setAttribute('aria-describedby',[previousDescription,panel.id].filter(Boolean).join(' '));(target.closest('dialog[open]')??doc.body).append(panel);const value=content();if(typeof value==='string')panel.textContent=value;else if(value)panel.append(value);panel.dataset.touch=String(touch);panel.hidden=false;position();}
 function deferClose(){win.clearTimeout(timer);timer=win.setTimeout(close,180);}
 panel.addEventListener('pointerenter',()=>win.clearTimeout(timer));panel.addEventListener('pointerleave',deferClose);
 function attach(target,content){
  let hold=null,origin=null,suppress=false;
  const cancelHold=()=>{win.clearTimeout(hold);hold=null;origin=null;};
  target.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;close();suppress=false;cancelHold();origin={x:e.clientX,y:e.clientY,id:e.pointerId};hold=win.setTimeout(()=>{hold=null;suppress=true;show(target,content,true);},450);});
  target.addEventListener('pointermove',e=>{if(origin&&e.pointerId===origin.id&&Math.hypot(e.clientX-origin.x,e.clientY-origin.y)>10){cancelHold();if(anchor===target&&panel.dataset.touch==='true')close();}});
  for(const type of ['pointerup','pointercancel','lostpointercapture'])target.addEventListener(type,cancelHold);
  target.addEventListener('contextmenu',e=>{if(origin||suppress)e.preventDefault();});
  target.addEventListener('click',e=>{if(suppress){suppress=false;e.preventDefault();e.stopImmediatePropagation();}},true);
target.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')show(target,content);});target.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')deferClose();else cancelHold();});target.addEventListener('focus',()=>{if(target.matches(':focus-visible'))show(target,content);});target.addEventListener('blur',deferClose);}
 function affordance(target,content,label='Inspect details'){const b=doc.createElement('button');b.type='button';b.className='hex-inspect-trigger';b.textContent='ⓘ';b.setAttribute('aria-label',label);b.addEventListener('click',e=>{e.stopPropagation();if(anchor===b)close();else show(b,content);});target.insertAdjacentElement('afterend',b);attach(b,content);return b;}
 doc.addEventListener('pointerdown',e=>{if(anchor&&!panel.contains(e.target)&&!anchor.contains(e.target))close();},true);
 doc.addEventListener('keydown',e=>{if(e.key==='Escape'&&anchor){e.preventDefault();e.stopPropagation();close();}},true);
 win.addEventListener('resize',position);doc.addEventListener('scroll',()=>{if(anchor)position();},true);
 const observer=new win.MutationObserver(()=>{if(anchor&&(!anchor.isConnected||anchor.closest('dialog:not([open])')))close();});observer.observe(doc.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});
 return {attach,affordance,show,close};
}
