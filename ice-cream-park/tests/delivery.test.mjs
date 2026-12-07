import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fresh,build,start,step,boardFor,orderFor,transporterType,LEVELS} from '../sim.mjs';
import {Deliveries,deliveryPoint,deliverySample,DELIVERY_HOLD,DELIVERY_REVEAL,DELIVERY_END} from '../delivery.mjs';
const proofs=JSON.parse(readFileSync(new URL('./solutions.json',import.meta.url)));
let verified=0;
for(const wave of [14,31,33,39,46]){
 const g=fresh(Math.floor(wave/5));g.wave=wave;g.credits+=wave%5;for(const m of proofs[wave])assert.ok(build(g,m.id,m.type,m.pattern));start(g);
 let finalAction=false;
 while(g.phase==='run'){step(g,1/60);for(const e of g.events){if(e.kind!=='exit')continue;const process=g.events.find(p=>p.kind==='process'&&p.changed&&p.carrier===e.id&&boardFor(g).tiles[p.tile].kind==='exit');if(!process)continue;assert.ok(g.events.indexOf(process)<g.events.indexOf(e));assert.ok(e.ok);const q=new Deliveries(),item=q.add(e,boardFor(g),g.machines,transporterType(orderFor(g),e.id));assert.deepEqual(item.stack,g.results.find(r=>r.id===e.id).stack);assert.equal(q.visible(g.results).some(r=>r.id===e.id),false);let reveals=0,done=0;q.tick(DELIVERY_HOLD,()=>reveals++);assert.equal(reveals,0);assert.equal(deliverySample(item.point,item.age).x,item.point.x);q.tick(DELIVERY_REVEAL,()=>reveals++);assert.equal(reveals,1);assert.ok(q.visible(g.results).some(r=>r.id===e.id));q.tick(DELIVERY_END,()=>reveals++,()=>done++);assert.equal(reveals,1);assert.equal(done,1);assert.equal(q.items.length,0);finalAction=true;verified++;}}
 assert.ok(finalAction,'Expected final tile activation on '+wave);
}
for(const b of LEVELS)for(const [route] of b.routes.entries()){
 const p=deliveryPoint(b,route);assert.ok(p.full);assert.equal(Math.abs(p.toX-p.x)+Math.abs(p.toZ-p.z),1);
 const t=b.byKey.get(p.toX+','+p.toZ),machines=[];if(t){machines[t.id]={type:'mango'};const blocked=deliveryPoint(b,route,machines);assert.equal(blocked.full,false);assert.ok(Math.hypot(blocked.toX-blocked.x,blocked.toZ-blocked.z)<.5);}
}
const d=new Deliveries(),b=LEVELS[9];d.add({id:0,route:0,stack:[],ok:false},b,[],'standard');d.add({id:1,route:1,stack:['apple'],ok:true},b,[],'express');let seen=[];d.tick(DELIVERY_REVEAL,x=>seen.push(x.id));assert.deepEqual(seen,[0,1]);assert.equal(d.visible([{id:0},{id:1}]).length,2);d.clear();assert.equal(d.items.length,0);
console.log(verified+' actual OUT activations preserve final stacks, outcome order, and timing; all campaign exits, occupied apron fallback, dual-lane delivery and cleanup passed.');
