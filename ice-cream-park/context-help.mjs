// One lightweight delegated tooltip per document. No per-frame or per-tile
// listeners; touch inspection is opt-in and never starts an action.
import {resolveHelp} from './help-content.mjs?v=20261208-35';

export function tooltipPosition(anchor,popup,viewport,margin=8,gap=8){
 const w=viewport.width,h=viewport.height,clamp=(v,min,max)=>Math.min(Math.max(min,max),Math.max(min,v));
 const x=clamp(anchor.left+(anchor.width-popup.width)/2,margin,w-popup.width-margin);
 const preferAbove=anchor.top-popup.height-gap>=margin;
 const y=preferAbove?anchor.top-popup.height-gap:anchor.bottom+gap;
 return {left:x,top:clamp(y,margin,h-popup.height-margin)};
}

export function installContextHelp({root=document.body,resolver,context=()=>({}),onMode=()=>{}}){
 const doc=root.ownerDocument,win=doc.defaultView;
 const panel=doc.createElement('aside');panel.id='context-tooltip';panel.className='context-tooltip';panel.hidden=true;panel.setAttribute('role','tooltip');
 const heading=doc.createElement('strong'),body=doc.createElement('span');panel.append(heading,body);root.append(panel);
 let inspect=false,anchor=null,described=null,point=null,timer=0,visible=false;
 const toggleSelector='[data-tooltip-toggle]';
 const find=(target,event)=>resolveHelp(target,resolver,{...context(event),inspect});
 function hide(){
  win.clearTimeout(timer);timer=0;
  if(described){const ids=(described.getAttribute('aria-describedby')||'').split(/\s+/).filter(id=>id&&id!==panel.id);if(ids.length)described.setAttribute('aria-describedby',ids.join(' '));else described.removeAttribute('aria-describedby');}
  anchor=described=point=null;visible=false;panel.hidden=true;
 }
 function position(){
  if(!anchor?.isConnected){hide();return;}
  const r=point??anchor.getBoundingClientRect(),p=panel.getBoundingClientRect(),v={width:doc.documentElement.clientWidth,height:doc.documentElement.clientHeight},pos=tooltipPosition(r,p,v);
  panel.style.left=pos.left+'px';panel.style.top=pos.top+'px';
 }
 function show(hit,source=hit?.el){
  hide();if(!hit?.el?.isConnected)return;
  anchor=hit.el;point=hit.info.point??null;heading.textContent=hit.info.title;body.textContent=hit.info.body;
  // Suppress competing native browser tooltips only where our own help exists.
  const native=anchor.getAttribute('title');if(native){anchor.dataset.nativeTip=native;anchor.removeAttribute('title');}
  described=source?.isConnected?source:anchor;
  const ids=new Set((described.getAttribute('aria-describedby')||'').split(/\s+/).filter(Boolean));ids.add(panel.id);described.setAttribute('aria-describedby',[...ids].join(' '));
  panel.hidden=false;visible=true;position();
 }
 function schedule(hit,source,delay){
  if(anchor===hit.el&&visible)return;
  hide();anchor=hit.el;timer=win.setTimeout(()=>show(hit,source),delay);
 }
 function setMode(next,toggle){
  inspect=next;hide();root.classList.toggle('tooltip-inspecting',inspect);onMode(inspect);
  for(const b of doc.querySelectorAll(toggleSelector)){b.setAttribute('aria-pressed',String(inspect));b.setAttribute('aria-label',inspect?'Turn off information mode':'Turn on information mode');if(b.dataset.tooltipToggle==='text')b.textContent=inspect?'Tooltips on':'Tooltips';}
  if(inspect&&toggle)show({el:toggle,info:{title:'Information mode',body:'Tap a control to read its help without activating it. Tap this button again to return to normal controls.'}});
 }
 function over(e){
  if(inspect){if(e.pointerType==='touch'&&!e.target.closest?.(toggleSelector)){const hit=find(e.target,e);if(hit)show(hit);}return;}
  if(e.pointerType==='touch')return;
  const hit=find(e.target,e);if(!hit){hide();return;}
  if(hit.el.contains(e.relatedTarget)&&anchor===hit.el)return;
  schedule(hit,hit.el,450);
 }
 function out(e){if(inspect||!anchor)return;if(!anchor.contains(e.relatedTarget))hide();}
 function focus(e){if(!e.target.matches?.(':focus-visible'))return;const hit=find(e.target,e);if(hit)show(hit,e.target);else hide();}
 function blur(e){if(!inspect&&anchor&&!anchor.contains(e.relatedTarget))hide();}
 function intercept(e){
  const target=e.target, toggle=target.closest?.(toggleSelector);
  if(toggle){if(e.type==='click'){e.preventDefault();e.stopImmediatePropagation();setMode(!inspect,toggle);}return;}
  if(!inspect){if(e.type==='pointerdown')hide();return;}
  const hit=find(target,e);
  // Information mode is deliberately read-only for controls and board tiles.
  // Passive scrolling remains available; ordinary gestures are unchanged off.
  const interactive=target.closest?.('button,input,select,textarea,a,summary,[contenteditable],#view,#preview3d');
  if(!hit&&!interactive)return;
  e.preventDefault();e.stopImmediatePropagation();
  if(e.type==='pointerdown'||e.type==='click'){
   if(hit)show(hit);
   else if(interactive)show({el:interactive,info:{title:'Information mode',body:'Turn off information mode to use this control.'}});
  }
 }
 const key=e=>{
  if(e.key==='Escape'&&inspect){e.preventDefault();e.stopImmediatePropagation();setMode(false);return;}
  if(e.key==='Escape'&&anchor){hide();return;}
  if(inspect&&(['Enter',' '].includes(e.key)||e.target.closest?.('input,select,textarea,[contenteditable]')&&e.key!=='Tab'&&!['Shift','Control','Alt','Meta'].includes(e.key))&&!e.target.closest?.(toggleSelector)){
   const hit=find(e.target,e),interactive=e.target.closest?.('button,input,select,textarea,a,summary,#view,#preview3d');
   if(hit||interactive){e.preventDefault();e.stopImmediatePropagation();if(hit)show(hit,e.target);}
  }
 };
 doc.addEventListener('pointerover',over,true);doc.addEventListener('pointerout',out,true);
 doc.addEventListener('focusin',focus,true);doc.addEventListener('focusout',blur,true);
 for(const event of ['pointerdown','pointerup','click','dblclick','contextmenu'])doc.addEventListener(event,intercept,true);
 doc.addEventListener('keydown',key,true);
 doc.addEventListener('scroll',()=>{if(visible)hide();},true);win.addEventListener('resize',()=>{if(visible)position();});win.addEventListener('blur',hide);
 // UI refreshes may replace a hovered palette or form; do not leave orphaned tooltips.
 const observer=new win.MutationObserver(()=>{if(anchor&&!anchor.isConnected)hide();});observer.observe(root,{childList:true,subtree:true});
 return {get inspecting(){return inspect;},setMode,hide};
}
