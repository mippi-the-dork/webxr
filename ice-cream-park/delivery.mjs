// Presentation only. OUT is still the final simulation tile.
// A service apron may use unused ground, but never reserves a cart lot.
// Ages are simulation seconds, not wall-clock seconds. OUT remains the last
// playable tile; the presentation continues one tile at the cone's own pace.
import {BEAT} from './sim.mjs?v=20261208-25';
export const DELIVERY_STAMP=BEAT;
const EPS=1e-8;
export function deliveryTiming(point){
 const reveal=BEAT/(point.pace??1);
 return {reveal,end:reveal+DELIVERY_STAMP};
}
export function deliveryPoint(board,route=0,machines=[]){
 const r=board.routes[route], [x,z]=r.path.at(-1),[a,b]=r.path.at(-2),dx=Math.sign(x-a),dz=Math.sign(z-b);
 const tile=board.byKey.get((x+dx)+','+(z+dz));
 const full=!tile||(['empty','lawn'].includes(tile.kind)&&!machines[tile.id]);
 // Custom parks and adjacent carts may occupy the next tile. Keep the reveal
 // inside the exit in that case rather than obscuring a prop or changing rules.
 const distance=full?1:.32;
 return {x,z,dx,dz,toX:x+dx*distance,toZ:z+dz*distance,full};
}
export function deliverySample(point,age){
 const {reveal,end}=deliveryTiming(point),distance=point.full?1:.32;
 // Continue the same linear path velocity. If the apron is obstructed, stop
 // at the safe endpoint and keep the same reveal timing as a full apron.
 const travel=Math.max(0,Math.min(distance,age/reveal));
 const fade=Math.max(0,Math.min(1,(end-age)/(.25*BEAT)));
 const side=(point.side||0)*Math.min(1,Math.max(0,age/(.5*reveal)));
 return {x:point.x+point.dx*travel-point.dz*side,z:point.z+point.dz*travel+point.dx*side,
  revealed:age>=reveal-EPS,done:age>=end-EPS,scale:Math.max(.01,fade),opacity:fade,pulse:0,
  stampAge:Math.max(0,age-reveal)};
}
export class Deliveries {
 constructor(){this.items=[];this.revealOrder=new Map();}
 add(event,board,machines,type,pace=1){const item={...event,stack:[...event.stack],type,point:{...deliveryPoint(board,event.route,machines),pace},age:0,revealed:false};const prior=this.items.filter(i=>i.route===item.route);if(prior.length){item.point.side=prior.at(-1).point.side>0?-.26:.26;if(!prior.at(-1).point.side&&prior.at(-1).age<=EPS)prior.at(-1).point.side=-item.point.side;}this.items.push(item);return item;}
 tick(dt,onReveal=()=>{},onDone=()=>{}){
  for(const item of this.items){item.age+=dt;const sample=deliverySample(item.point,item.age);if(sample.revealed&&!item.revealed){item.revealed=true;this.revealOrder.set(item.id,this.revealOrder.size);onReveal(item);}if(sample.done)onDone(item);}
  this.items=this.items.filter(i=>!deliverySample(i.point,i.age).done);
 }
 get pending(){return this.items.some(i=>!i.revealed);}
 // Keep the ticket in actual visible acceptance order, even when a fast cone
 // reaches its collection tile before a slow cone that left OUT first.
 visible(results){return results.filter(r=>!this.items.some(i=>i.id===r.id&&!i.revealed)).sort((a,b)=>(this.revealOrder.get(a.id)??-1)-(this.revealOrder.get(b.id)??-1));}
 clear(onDone=()=>{}){for(const item of this.items)onDone(item);this.items=[];this.revealOrder.clear();}
}
