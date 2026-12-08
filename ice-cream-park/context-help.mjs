// One lightweight delegated tooltip per document. No per-frame or per-tile
// listeners; tooltips never intercept actions.
import {resolveHelp} from './help-content.mjs?v=20261208-guide5';

export function tooltipPosition(anchor,popup,viewport,margin=8,gap=8){
 const w=viewport.width,h=viewport.height,clamp=(v,min,max)=>Math.min(Math.max(min,max),Math.max(min,v));
 const x=clamp(anchor.left+(anchor.width-popup.width)/2,margin,w-popup.width-margin);
 const preferAbove=anchor.top-popup.height-gap>=margin;
 const y=preferAbove?anchor.top-popup.height-gap:anchor.bottom+gap;
 return {left:x,top:clamp(y,margin,h-popup.height-margin)};
}

export function installContextHelp({root=document.body,resolver,context=()=>({}),strip=null,hoverDelay=450}){
 const doc=root.ownerDocument,win=doc.defaultView;
 const panel=doc.createElement('aside');panel.id='context-tooltip';panel.className='context-tooltip';panel.hidden=true;panel.setAttribute('role','tooltip');
 const heading=doc.createElement('strong'),body=doc.createElement('span');panel.append(heading,body);(strip||root).append(panel);
 let anchor=null,described=null,point=null,timer=0,visible=false;
 const find=(target,event)=>{
  const hit=resolveHelp(target,resolver,context(event));if(hit||!strip)return hit;
  // Title-only help in the game also belongs in the shared strip.
  for(let el=target;el?.nodeType===1;el=el.parentElement){
   const title=el.getAttribute('title')||el.dataset?.nativeTip;
   if(title)return {el,info:{title,body:''}};
  }
  return null;
 };
 function hide(){
  win.clearTimeout(timer);timer=0;
  if(described){const ids=(described.getAttribute('aria-describedby')||'').split(/\s+/).filter(id=>id&&id!==panel.id);if(ids.length)described.setAttribute('aria-describedby',ids.join(' '));else described.removeAttribute('aria-describedby');}
  anchor=described=point=null;visible=false;panel.hidden=true;
 }
 function position(){
  if(!anchor?.isConnected){hide();return;}
  if(strip)return;
  const r=point??anchor.getBoundingClientRect(),p=panel.getBoundingClientRect(),v={width:doc.documentElement.clientWidth,height:doc.documentElement.clientHeight},pos=tooltipPosition(r,p,v);
  panel.style.left=pos.left+'px';panel.style.top=pos.top+'px';
 }
 function show(hit,source=hit?.el){
  hide();if(!hit?.el?.isConnected)return;
  anchor=hit.el;point=hit.info.point??null;heading.textContent=hit.info.title;body.textContent=hit.info.body;
  // Suppress competing native browser tooltips only where our own help exists.
  const native=anchor.getAttribute('title');if(native){anchor.dataset.nativeTip=native;if(strip)anchor.setAttribute('title','');else anchor.removeAttribute('title');}
  described=source?.isConnected?source:anchor;
  const ids=new Set((described.getAttribute('aria-describedby')||'').split(/\s+/).filter(Boolean));ids.add(panel.id);described.setAttribute('aria-describedby',[...ids].join(' '));
  panel.hidden=false;visible=true;position();
 }
 function schedule(hit,source,delay){
  if(anchor===hit.el&&visible)return;
  hide();anchor=hit.el;timer=win.setTimeout(()=>show(hit,source),delay);
 }
 function over(e){
  if(e.pointerType==='touch')return;
  const hit=find(e.target,e);if(!hit){hide();return;}
  if(hit.el.contains(e.relatedTarget)&&anchor===hit.el)return;
  schedule(hit,hit.el,hoverDelay);
 }
 function out(e){if(!anchor)return;if(!anchor.contains(e.relatedTarget))hide();}
 function focus(e){if(!e.target.matches?.(':focus-visible'))return;const hit=find(e.target,e);if(hit)show(hit,e.target);else hide();}
 function blur(e){if(anchor&&!anchor.contains(e.relatedTarget))hide();}
 const key=e=>{if(e.key==='Escape'||e.key==='Enter'||e.key===' ')hide();};
 doc.addEventListener('pointerover',over,true);doc.addEventListener('pointerout',out,true);
 doc.addEventListener('focusin',focus,true);doc.addEventListener('focusout',blur,true);
 for(const event of ['pointerdown','pointerup','click','dblclick','contextmenu'])doc.addEventListener(event,hide,true);
 doc.addEventListener('keydown',key,true);
 doc.addEventListener('scroll',()=>{if(visible)hide();},true);win.addEventListener('resize',()=>{if(visible)position();});win.addEventListener('blur',hide);
 // UI refreshes may replace a hovered palette or form; do not leave orphaned tooltips.
 const observer=new win.MutationObserver(()=>{if(anchor&&!anchor.isConnected)hide();});observer.observe(root,{childList:true,subtree:true});
 return {hide};
}

// Stable-target timer, shared by mouse board hover and XR reticle dwell.
export function createDwellHelp(delay=2000){
 let target=null,since=0;
 return {reset(){target=null;since=0;},update(next,t,threshold=delay){
  if(next===null){target=null;return false;}
  if(next!==target){target=next;since=t;return false;}
  return t-since>=threshold;
 }};
}
