import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fresh,build,start,step,boardFor,orderFor,transporterType,coneSpec,BEAT,LEVELS} from '../sim.mjs';
import {Deliveries,deliveryPoint,deliverySample,deliveryTiming,DELIVERY_STAMP} from '../delivery.mjs';
import {interactionCue} from '../presentation.mjs';
const proofs=JSON.parse(readFileSync(new URL('./solutions.json',import.meta.url)));
let verified=0;
for(const wave of [14,31,33,39,46]){
 const g=fresh(Math.floor(wave/5));g.wave=wave;g.credits+=wave%5;for(const m of proofs[wave])assert.ok(build(g,m.id,m.type,m.pattern));start(g);
 let finalAction=false;
 while(g.phase==='run'){step(g,1/60);for(const e of g.events){if(e.kind!=='exit')continue;const process=g.events.find(p=>p.kind==='process'&&p.changed&&p.carrier===e.id&&boardFor(g).tiles[p.tile].kind==='exit');if(!process)continue;assert.ok(g.events.indexOf(process)<g.events.indexOf(e));assert.equal(interactionCue(process),process.type==='reclaim'?'removed':'add:'+process.type);assert.ok(e.ok);const q=new Deliveries(),item=q.add(e,boardFor(g),g.machines,transporterType(orderFor(g),e.id),coneSpec(orderFor(g),e.id,g.routeChoice).pace);assert.deepEqual(item.stack,g.results.find(r=>r.id===e.id).stack);assert.equal(q.visible(g.results).some(r=>r.id===e.id),false);let reveals=0,done=0;const {reveal,end}=deliveryTiming(item.point);q.tick(reveal/2,()=>reveals++);assert.equal(reveals,0);const sample=deliverySample(item.point,item.age);assert.ok(Math.hypot(sample.x-item.point.x,sample.z-item.point.z)>0);q.tick(reveal/2,()=>reveals++);assert.equal(reveals,1);assert.ok(q.visible(g.results).some(r=>r.id===e.id));q.tick(end-reveal,()=>reveals++,()=>done++);assert.equal(reveals,1);assert.equal(done,1);assert.equal(q.items.length,0);finalAction=true;verified++;}}
 assert.ok(finalAction,'Expected final tile activation on '+wave);
}
for(const b of LEVELS)for(const [route] of b.routes.entries()){
 const p=deliveryPoint(b,route);assert.ok(p.full);assert.equal(Math.abs(p.toX-p.x)+Math.abs(p.toZ-p.z),1);
 const t=b.byKey.get(p.toX+','+p.toZ),machines=[];if(t){machines[t.id]={type:'mango'};const blocked=deliveryPoint(b,route,machines);assert.equal(blocked.full,false);assert.ok(Math.hypot(blocked.toX-blocked.x,blocked.toZ-blocked.z)<.5);}
}
// A full apron is just one more tile at the exact same speed as the path.
for(const pace of [.5,1,2])for(const rate of [1,2,4]){
 const d=new Deliveries(),b=LEVELS[9],item=d.add({id:0,route:0,stack:[],ok:true},b,[],'standard',pace);
 const {reveal,end}=deliveryTiming(item.point);assert.equal(reveal,BEAT/pace);assert.equal(end,reveal+BEAT);
 let revealed=0,done=0;const frame=1/60,steps=Math.round(reveal/frame);
 for(let i=0;i<steps;i++){
  d.tick(frame,()=>revealed++,()=>done++);
  const q=deliverySample(item.point,item.age);
  assert.ok(Math.abs(Math.hypot(q.x-item.point.x,q.z-item.point.z)-Math.min(1,(i+1)*frame*pace/BEAT))<1e-7);
  assert.equal(revealed,i===steps-1?1:0);assert.equal(done,0);
 }
 assert.equal(d.visible([{id:0}]).length,1);
 assert.ok(Math.abs(steps*frame/rate-BEAT/(pace*rate))<1e-7);
 for(let i=0;i<60;i++)d.tick(frame,()=>revealed++,()=>done++);
 assert.equal(revealed,1);assert.equal(done,1);assert.equal(d.items.length,0);
}
// An exit without a free full apron still preserves cadence and never crosses a cart.
for(const pace of [.5,1,2]){
 const b=LEVELS[0],p=deliveryPoint(b);const point={...p,full:false,pace,toX:p.x+p.dx*.32,toZ:p.z+p.dz*.32};
 const {reveal}=deliveryTiming(point),q=deliverySample(point,reveal/2);
 assert.ok(Math.abs(Math.hypot(q.x-p.x,q.z-p.z)-.32)<1e-7);assert.equal(q.revealed,false);
 assert.equal(deliverySample(point,reveal).revealed,true);
}
const d=new Deliveries(),b=LEVELS[9];d.add({id:0,route:0,stack:[],ok:false},b,[],'standard',1);d.add({id:1,route:1,stack:['apple'],ok:true},b,[],'express',2);let seen=[];d.tick(BEAT/2,x=>seen.push(x.id));assert.deepEqual(seen,[1]);assert.deepEqual(d.visible([{id:0},{id:1}]),[{id:1}]);d.tick(BEAT/2,x=>seen.push(x.id));assert.deepEqual(seen,[1,0]);assert.deepEqual(d.visible([{id:0},{id:1}]),[{id:1},{id:0}]);d.clear();assert.equal(d.items.length,0);
console.log(verified+' actual OUT activations preserve final stacks and evaluation. All campaign exits, 9 pace/playback combinations, occupied apron fallback, dual-lane delivery and cleanup passed.');
