// Shared tap/drag arbitration for the game canvas and workshop orbit preview.
// Once a drag or multi-touch gesture begins, no release can edit a tile.
const point=e=>({x:e.clientX,y:e.clientY});
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const center=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
export class CameraGesture {
 constructor(threshold=7){this.threshold=threshold;this.reset();}
 reset(){this.pointers=new Map();this.dragging=false;}
 has(id){return this.pointers.has(id);}
 start(e){
  if(this.has(e.pointerId))return false;
  const p=point(e);this.pointers.set(e.pointerId,{start:p,last:p});
  if(this.pointers.size>1||e.button!==0||e.shiftKey||e.ctrlKey||e.metaKey)this.dragging=true;
  return !this.dragging;
 }
 move(e){
  const p=this.pointers.get(e.pointerId);if(!p)return null;
  const before=[...this.pointers.values()].slice(0,2).map(p=>p.last);
  const next=point(e);const wasDragging=this.dragging;
  if(distance(next,p.start)>this.threshold)this.dragging=true;
  p.last=next;
  if(!this.dragging)return null;
  const after=[...this.pointers.values()].slice(0,2).map(p=>p.last);
  if(after.length===2)return {from:center(...before),to:center(...after),scale:distance(...before)>1?distance(...after)/distance(...before):1};
  return {from:wasDragging?before[0]:p.start,to:after[0],scale:1};
 }
 end(e){
  const p=this.pointers.get(e.pointerId);if(!p)return false;
  const tap=!this.dragging&&this.pointers.size===1&&distance(p.start,point(e))<=this.threshold;
  this.pointers.delete(e.pointerId);
  if(!this.pointers.size)this.dragging=false;
  return tap;
 }
}

const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
// Pan is stored in world units so render size and pixel density never affect picking.
// Zoom anchors the world point at the cursor (or moving pinch midpoint).
export class FlatCamera {
 constructor(){this.reset();}
 reset(){this.zoom=1;this.panX=this.panY=0;}
 focus(base){const p=this.layout(base);const q=screenToTile(p,base.frame.cx,base.frame.cy);return {x:q.x,z:q.z,zoom:this.zoom};}
 restore(base,focus){if(!focus||![focus.x,focus.z,focus.zoom].every(Number.isFinite))return this.layout(base);this.zoom=clamp(focus.zoom,.75,5);const k=base.k*this.zoom;this.panX=-(base.x-base.frame.cx)/base.k-focus.x;this.panY=-(base.y-base.frame.cy)/base.k-focus.z;return this.layout(base);}
 layout(base){
  const k=base.k*this.zoom,frame=base.frame;
  const maxX=(frame.w/2+base.width*k/2-Math.min(48,frame.w/2))/k;
  const maxY=(frame.h/2+base.height*k/2-Math.min(48,frame.h/2))/k;
  this.panX=clamp(this.panX,-maxX,maxX);this.panY=clamp(this.panY,-maxY,maxY);
  return {k,x:frame.cx+(base.x-frame.cx)*this.zoom+this.panX*k,y:frame.cy+(base.y-frame.cy)*this.zoom+this.panY*k};
 }
 transform(base,from,to,scale=1){
  const before=this.layout(base),world=screenToTile(before,from.x,from.y);
  this.zoom=clamp(this.zoom*(Number.isFinite(scale)?scale:1),.75,5);
  const k=base.k*this.zoom,f=base.frame;
  this.panX=(to.x-f.cx-(base.x-f.cx)*this.zoom)/k-world.x;
  this.panY=(to.y-f.cy-(base.y-f.cy)*this.zoom)/k-world.z;
  return this.layout(base);
 }
}
export const screenToTile=(layout,x,y)=>({x:(x-layout.x)/layout.k,z:(y-layout.y)/layout.k});
export function wheelZoomFactor(delta,mode=0,height=600){const pixels=delta*(mode===1?16:mode===2?height:1);return Math.exp(-clamp(pixels,-500,500)*.002);}
