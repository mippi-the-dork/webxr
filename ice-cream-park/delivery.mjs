// Presentation only. OUT is still the final simulation tile.
// A service apron may use unused ground, but never reserves a cart lot.
export const DELIVERY_HOLD=.18, DELIVERY_TRAVEL=.34, DELIVERY_STAMP=.64;
export const DELIVERY_REVEAL=DELIVERY_HOLD+DELIVERY_TRAVEL;
export const DELIVERY_END=DELIVERY_REVEAL+DELIVERY_STAMP;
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
 const t=Math.max(0,Math.min(1,(age-DELIVERY_HOLD)/DELIVERY_TRAVEL));
 const fade=Math.max(0,Math.min(1,(DELIVERY_END-age)/.18)),side=(point.side||0)*Math.min(1,Math.max(0,age/.10));
 return {x:point.x+(point.toX-point.x)*t-point.dz*side,z:point.z+(point.toZ-point.z)*t+point.dx*side,
  revealed:age>=DELIVERY_REVEAL,done:age>=DELIVERY_END,scale:Math.max(.01,fade*(point.side?.82:1)),pulse:age<DELIVERY_HOLD?Math.sin(Math.PI*Math.max(0,age)/DELIVERY_HOLD)*.10:0};
}
export class Deliveries {
 constructor(){this.items=[];}
 add(event,board,machines,type){const item={...event,stack:[...event.stack],type,point:deliveryPoint(board,event.route,machines),age:0,revealed:false};const prior=this.items.filter(i=>i.route===item.route);if(prior.length){item.point.side=prior.at(-1).point.side>0?-.26:.26;if(!prior.at(-1).point.side&&!prior.at(-1).revealed)prior.at(-1).point.side=-item.point.side;}this.items.push(item);return item;}
 tick(dt,onReveal=()=>{},onDone=()=>{}){
  for(const item of this.items){item.age+=dt;const sample=deliverySample(item.point,item.age);if(sample.revealed&&!item.revealed){item.revealed=true;onReveal(item);}if(sample.done)onDone(item);}
  this.items=this.items.filter(i=>i.age<DELIVERY_END);
 }
 get pending(){return this.items.some(i=>!i.revealed);}
 visible(results){return results.filter(r=>!this.items.some(i=>i.id===r.id&&!i.revealed));}
 clear(onDone=()=>{}){for(const item of this.items)onDone(item);this.items=[];}
}
