import assert from 'node:assert/strict';
import {CAMPAIGN_HINTS,orderHint,ORDER_OF_OPERATIONS} from '../hints.mjs';
import {parkComplexity,diagnoseOrder,summarizeMiss} from '../park-design.mjs';
import {PARK_COLLECTION,featuredParks,starterPark} from '../park-collection.mjs';
import {drawParkThumbnail} from '../park-card.mjs';
import {newPark,readShared,validateProof} from '../creative-core.mjs';
import {validateLevel,encodeLevel,decodeLevel} from '../level-codec.mjs';
import {findLayout} from '../creative-solver.mjs';
import {fresh,boardFor,orderFor,build,start,step,mastery,WAVES} from '../sim.mjs?v=20261207-4';
assert.equal(CAMPAIGN_HINTS.length,WAVES.length);assert.ok(CAMPAIGN_HINTS.every(h=>h.length>=16&&h.length<120));
assert.equal(new Set(CAMPAIGN_HINTS).size,50);
let g=fresh(8);g.wave=43;g.credits+=3;assert.equal(orderHint(g,orderFor(g),boardFor(g)),'Empty cones do not have scoops to be spoiled.');
assert.equal(ORDER_OF_OPERATIONS.length,4);
for(const [id,type] of [[21,'cherry'],[19,'blueberry'],[70,'reclaim']])assert.ok(build(g,id,type));start(g);while(g.phase==='run')step(g,1);
assert.equal(g.correct,3);assert.ok(mastery(g).perfect);
for(const r of g.results){const i=r.history.findIndex(h=>h.type==='bird'&&h.tile===36);assert.ok(i>=0);assert.equal(r.history[i].before.length,0);assert.equal(r.history[i+1].type,'blueberry');assert.equal(r.history[i].beat,r.history[i+1].beat);}
const shown=featuredParks();assert.equal(shown.length,5);const labels=new Set();
for(const e of shown){assert.ok(validateProof(e.level,e.proof).perfect);assert.ok(readShared(e.fragment).verification.perfect);labels.add(parkComplexity(e.level).label);const p=starterPark(e.id);assert.ok(!p.creator);assert.notEqual(p.name,e.level.name);assert.deepEqual(p.orders,e.level.orders);assert.ok(!Object.hasOwn(p,'proof'));assert.ok(p.orders.every((_,i)=>diagnoseOrder(p,i).blocked===0));const ctx=new Proxy({globalAlpha:1,canvas:{}},{get(o,k){if(k in o)return o[k];return (...args)=>{assert.ok(args.filter(a=>typeof a==='number').every(Number.isFinite));};}});drawParkThumbnail(ctx,e.level);assert.equal(ctx.canvas.width,e.level.width*20);}
assert.deepEqual(labels,new Set(['Gentle','Moderate','Tricky','Hard']));
const impossible=validateLevel({...newPark(),machines:[]});let d=diagnoseOrder(impossible,0);assert.equal(d.blocked,2);assert.equal(d.issues[0].kind,'blocker');
const preloaded=validateLevel({...impossible,orders:[{...impossible.orders[0],inputs:[{stack:['mango']}]}]});assert.equal(diagnoseOrder(preloaded,0).blocked,0);
const oneMiss=validateLevel({...impossible,orders:[{...impossible.orders[0],required:1,inputs:[{stack:['mango']},{stack:[]}]}]});assert.equal(diagnoseOrder(oneMiss,0).issues[0].kind,'warning');
const r=await findLayout(impossible,0,{limit:15});assert.equal(r.layout,null);assert.ok(r.miss);assert.deepEqual(r.miss.expected,['mango']);assert.deepEqual(r.miss.actual,[]);
assert.equal(summarizeMiss([{ok:true}]),null);
const custom=validateLevel({...newPark(),orders:[{...newPark().orders[0],idea:'Look for a yellow flash.'}]});assert.equal(orderHint(fresh(0,custom),custom.orders[0],custom),'Look for a yellow flash.');assert.equal(decodeLevel(encodeLevel(custom)).orders[0].idea,'Look for a yellow flash.');
console.log('50 order hints, exact bird-before-cart precedence, five perfect featured parks (eight orders), starter copies, difficulty bands, thumbnail drawing, diagnostic blockers/quotas and near misses passed.');
