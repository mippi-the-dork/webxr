// Experimental bounded landmark history. Coordinates are estimator-world +Z up.
import {horizontalSupport} from './ar-visloc-planes.mjs';
export class PersistentSupport{
 constructor(){this.clear();}
 clear(){this.cells=new Map();this.last=-Infinity;this.revision=null;this.previous=[];this.streak=0;this.highWater=0;}
 update({time,revision,ready,points}){
  if(!ready||!Number.isFinite(time)||!Number.isInteger(revision)||!Array.isArray(points)||points.length%3||points.length>6000||!points.every(Number.isFinite)){this.clear();return [];}
  if(time<=this.last)return [];
  if(revision!==this.revision||time-this.last>350)this.clear();
  this.last=time;this.revision=revision;
  for(const [k,v] of this.cells)if(time-v.last>1000)this.cells.delete(k);
  for(let i=0;i<points.length;i+=3){
   const p=points.slice(i,i+3),key=p.map(x=>Math.floor(x/.04)).join(',');
   const old=this.cells.get(key);
   if(old){if(old.last!==time){old.hits++;old.last=time;old.p=p;}}
   else if(this.cells.size<512)this.cells.set(key,{p,last:time,hits:1});
  }
  this.highWater=Math.max(this.highWater,this.cells.size);
  const candidates=horizontalSupport([...this.cells.values()].filter(x=>x.hits>=2).flatMap(x=>x.p));
  const overlap=(a,b)=>{const bounds=c=>[Math.min(...c.hull.map(p=>p[0])),Math.max(...c.hull.map(p=>p[0])),Math.min(...c.hull.map(p=>p[1])),Math.max(...c.hull.map(p=>p[1]))];const x=bounds(a),y=bounds(b);return Math.min(x[1],y[1])-Math.max(x[0],y[0])>=.1&&Math.min(x[3],y[3])-Math.max(x[2],y[2])>=.1;};
  const next=candidates.map(c=>({...c,streak:1+Math.max(0,...this.previous.filter(p=>Math.abs(p.heightM-c.heightM)<=.02&&overlap(p,c)).map(p=>p.streak))}));
  this.previous=next;return next.filter(c=>c.streak>=3);
 }
}
// Entire square must lie inside convex support; no physical continuity claim.
export function supportsSquare(candidate,x,y,width){
 if(!candidate||!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(width)||width<=0||!Array.isArray(candidate.hull)||candidate.hull.length<3)return false;
 const h=candidate.hull;
 return [-1,1].every(a=>[-1,1].every(b=>{const px=x+a*width/2,py=y+b*width/2;return h.every((p,i)=>{const q=h[(i+1)%h.length];return (q[0]-p[0])*(py-p[1])-(q[1]-p[1])*(px-p[0])>=0;});}));
}
export function persistenceFixtures(){
 const p=new PersistentSupport(),points=Array.from({length:25},(_,i)=>[(i%5)*.08,Math.floor(i/5)*.08,1]).flat(),update=(time,revision=0,ready=true)=>p.update({time,revision,ready,points});
 if(update(0).length||update(100).length||update(200).length)throw Error('Premature support');
 const c=update(300)[0];if(!c||!supportsSquare(c,.16,.16,.197)||supportsSquare(c,.03,.03,.197))throw Error('Footprint fixture');
 if(update(400,1).length||update(500,1,false).length||p.cells.size)throw Error('Reset fixture');
 update(600);if(update(1000).length)throw Error('Gap fixture');
 return 'Persistent support fixtures passed';
}
