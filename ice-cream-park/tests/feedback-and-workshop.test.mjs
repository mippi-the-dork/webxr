import assert from 'node:assert/strict';
import {Feedback2D,cartMotion,scoopMotion,feedbackKind,feedbackSample,feedbackLife} from '../feedback-2d.mjs';
import {TYPES,flavorOf} from '../sim.mjs?v=20261207-4';
import {animatedCart2D,ghostCone2D,flyingBird2D,splat2D,scoopEffect2D} from '../park-2d.mjs';
import {newPark,validateProof,replayOrder,recordTest,storeLibrary,loadLibrary} from '../creative-core.mjs';
import {validateLevel,encodeLevel} from '../level-codec.mjs?v=20261207-4';
import {findLayout} from '../creative-solver.mjs';
const charged=cartMotion({charge:1}),blink=cartMotion({flash:1}),build=cartMotion({building:true,progress:.25}),ghost=cartMotion({charge:.5,ghost:true,flash:1});
assert.ok(charged.sy<1&&charged.sx>1);assert.equal(blink.white,1);assert.ok(blink.sy>1&&build.alpha<1&&build.sx<1&&ghost.alpha<1);
const bounce=scoopMotion(['mango','cherry'],1,.24,TYPES,flavorOf);assert.equal(bounce.from,0);assert.ok(bounce.bounce>.19);assert.equal(scoopMotion(['mango','cherry'],4,.24,TYPES,flavorOf).from,1);assert.equal(scoopMotion(['mango'],2,.24,TYPES,flavorOf).bounce,0);
const fx=new Feedback2D(),pos={x:1,z:2,height:.28};
for(const e of [{kind:'enter',id:1},{kind:'process',changed:true,type:'mango',uid:5,carrier:1},{kind:'process',changed:true,type:'reclaim',removed:'mango',uid:6,carrier:1},{kind:'drop'},{kind:'hazard',hazard:'log',changed:true,removed:'apple'},{kind:'hazard',hazard:'bird',changed:true},{kind:'conflict'},{kind:'exit',ok:true}] ){
 const kind=feedbackKind(e);assert.ok(kind);fx.event(e,pos);assert.equal(fx.effects.at(-1).kind,kind);assert.equal(feedbackSample(kind,feedbackLife[kind]).fade,0);
}
assert.equal(fx.hit(5),1);fx.tick(.12);assert.ok(fx.hit(5)>0&&fx.pop(1)>0);fx.tick(1);assert.equal(fx.effects.length,0);assert.equal(fx.hit(5),0);fx.clear();
const ctx=new Proxy({globalAlpha:1},{get(o,k){if(k in o)return o[k];return (...args)=>assert.ok(args.filter(v=>typeof v==='number').every(Number.isFinite));}});
for(const type of Object.keys(TYPES))animatedCart2D(ctx,type,0,0,blink);
ghostCone2D(ctx,0,0,['mango','cherry'],{rim:'#ffd273'},.62);flyingBird2D(ctx,0,0,1,0,1);splat2D(ctx,0,0,'#fff');scoopEffect2D(ctx,'mango',0,0);
const base=newPark(),level=validateLevel({...base,orders:[base.orders[0],{...base.orders[0],recipe:['mango','apple']}]});
const a=await findLayout(level,0,{limit:350}),b=await findLayout(level,1,{limit:1000});assert.ok(a.perfect&&b.perfect);assert.ok(replayOrder(level,1,b.layout));
const sparse=[];sparse[1]=b.layout;assert.equal(validateProof(level,sparse),null);
const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};storeLibrary(storage,[{id:'park',park:level}]);assert.ok(recordTest(storage,'park',encodeLevel(level),1,b.layout));assert.equal(validateProof(level,loadLibrary(storage)[0].proof),null);assert.ok(recordTest(storage,'park',encodeLevel(level),0,a.layout));assert.ok(validateProof(level,loadLibrary(storage)[0].proof).perfect);
const canceled=await findLayout(level,0,{limit:10,cancel:()=>true});assert.ok(canceled.cancelled&&canceled.checked===0);
console.log('2D feedback lifecycle, motion samples, all event kinds, multi-cart search, cancel, and out-of-order creator verification passed.');
