// Shared contextual help: stable cursor-relative hover, anchor-relative
// keyboard/touch, and scrollable pinned details via the info control.
export function tooltipPosition(anchor,size,viewport,gap=10){
 const margin=8,clamp=(v,lo,hi)=>Math.max(lo,Math.min(v,Math.max(lo,hi)));
 const above=anchor.top-gap-size.height,below=anchor.bottom+gap,right=anchor.left+anchor.width+gap,left=anchor.left-gap-size.width;
 const centerX=clamp(anchor.left+(anchor.width-size.width)/2,margin,viewport.width-size.width-margin),centerY=clamp(anchor.top+(anchor.bottom-anchor.top-size.height)/2,margin,viewport.height-size.height-margin);
 if(above>=margin)return {left:centerX,top:above};
 if(below+size.height<=viewport.height-margin)return {left:centerX,top:below};
 if(right+size.width<=viewport.width-margin)return {left:right,top:centerY};
 if(left>=margin)return {left,top:centerY};
 return {left:centerX,top:clamp(anchor.top,margin,viewport.height-size.height-margin)}
}
export function cursorTooltipPosition(point,size,viewport,gap=14){
 const margin=8,maxX=Math.max(margin,viewport.width-size.width-margin),maxY=Math.max(margin,viewport.height-size.height-margin);
 const clamp=(v,hi)=>Math.max(margin,Math.min(v,hi));
 const x=point.x,y=point.y;
 return {left:clamp(x+gap<=maxX?x+gap:x-gap-size.width,maxX),top:clamp(y+gap<=maxY?y+gap:y-gap-size.height,maxY)}
}
let active=null,tip=null,delay=null,pinned=false,restoringFocus=false,origin=null;
function restoreFocus(el){restoringFocus=true;try{el?.focus()}finally{restoringFocus=false}}
function anchorVisible(el){return !!el?.isConnected&&el.getClientRects().length>0&&getComputedStyle(el).visibility==='visible'}
function cancelDelay(){clearTimeout(delay);delay=null}
function hide(){cancelDelay();if(active){active.removeAttribute('aria-describedby');if(active.hasAttribute('aria-expanded'))active.setAttribute('aria-expanded','false');active=null}pinned=false;origin=null;if(tip)tip.hidden=true}
function place(){
 if(!anchorVisible(active)){hide();return}
 const size=tip.getBoundingClientRect(),viewport={width:window.innerWidth,height:window.innerHeight};
 const p=origin?cursorTooltipPosition(origin,size,viewport):tooltipPosition(active.getBoundingClientRect(),size,viewport);
 tip.style.left=p.left+'px';tip.style.top=p.top+'px'
}
function setup(){
 tip=document.createElement('div');tip.id='game-tooltip';tip.className='game-tooltip';document.body.append(tip);
 window.addEventListener('resize',()=>pinned?place():hide());
 window.addEventListener('scroll',e=>{if(pinned&&tip.contains(e.target))return;if(pinned)place();else hide()},true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active){const restore=pinned&&tip.contains(document.activeElement)?active:null;hide();restoreFocus(restore);e.preventDefault();e.stopImmediatePropagation()}},true);
 document.addEventListener('pointerdown',e=>{cancelDelay();if(active&&!active.contains(e.target)&&!tip.contains(e.target))hide()},true);
 new MutationObserver(()=>{if(active&&!anchorVisible(active))hide()}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','class']})
}
function show(el,data,pin=false,point=null){
 hide();if(!anchorVisible(el))return;if(!tip)setup();
 active=el;pinned=pin;origin=point;tip.replaceChildren();tip.classList.toggle('pinned',pin);tip.setAttribute('role',pin?'region':'tooltip');tip.setAttribute('aria-label',data.title);
 const title=document.createElement('strong');title.textContent=data.title;tip.append(title);
 if(pin){const close=document.createElement('button');close.type='button';close.className='tooltip-close';close.textContent='×';close.setAttribute('aria-label','Close details');close.onclick=()=>{hide();restoreFocus(el)};tip.append(close)}
 for(const section of data.sections||[]){
  if(!section.text&&!section.render)continue;
  const block=document.createElement('div');if(section.label){const label=document.createElement('small');label.textContent=section.label;block.append(label)}
  if(section.render)block.append(section.render());else{const body=document.createElement('span');body.textContent=section.text;block.append(body)}
  tip.append(block)
 }
 tip.hidden=false;tip.scrollTop=0;el.setAttribute('aria-describedby',tip.id);if(el.hasAttribute('aria-expanded'))el.setAttribute('aria-expanded',String(pin));place();
 if(pin&&el.hasAttribute('aria-expanded'))tip.querySelector('button')?.focus()
}
export function attachTooltip(el,data,{touch=false,explicit=false}={}){
 el.removeAttribute('title');
 if(explicit){el.setAttribute('aria-expanded','false');el.setAttribute('aria-controls','game-tooltip')}
 let pointer=null,lastPointerType='';
 el.addEventListener('pointerenter',e=>{
  lastPointerType=e.pointerType;if(e.pointerType==='touch'||pinned)return;
  pointer={x:e.clientX,y:e.clientY};cancelDelay();delay=setTimeout(()=>show(el,data,false,pointer),300)
 });
 el.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')pointer={x:e.clientX,y:e.clientY}});
 el.addEventListener('pointerdown',e=>{lastPointerType=e.pointerType});
 el.addEventListener('pointerleave',()=>{cancelDelay();if(!pinned&&active===el&&(origin||document.activeElement!==el))hide()});
 el.addEventListener('focus',()=>{if(!pinned&&!restoringFocus)show(el,data)});
 el.addEventListener('blur',()=>{if(!pinned&&active===el)hide()});
 if(explicit)el.addEventListener('click',e=>{if(active===el&&pinned)hide();else show(el,data,true,e.detail>0&&lastPointerType==='mouse'?{x:e.clientX,y:e.clientY}:null)});
 if(touch)el.addEventListener('pointerup',e=>{if(e.pointerType==='touch'){if(active===el&&pinned)hide();else show(el,data,true)}})
}
