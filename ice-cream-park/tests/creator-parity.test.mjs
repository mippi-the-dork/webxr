import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {LEVEL_DEFS} from '../campaign.mjs';
import {BONUS_ORDERS} from '../bonus-orders.mjs';
import {campaignTemplate} from '../creator-templates.mjs';
import {countStaticLayouts} from '../creator-census.mjs';
import {validateLevel,encodeLevel,decodeLevel} from '../level-codec.mjs';
import {newPark,replayOrder,sharedFragment,readShared,proofLayout} from '../creative-core.mjs';
import {fresh,boardFor,coneSpec,TYPES,UNLOCK_LEVEL,build,start,step,next,canPlace,customOrderBudget,unlocked,upgradesEnabled,mastery} from '../sim.mjs';
import {saveParkRun,resumeParkRun,runSummary} from '../community.mjs';
import {goldMastery} from '../mastery-benchmarks.mjs';
const plans=JSON.parse(readFileSync(new URL('./solutions.json',import.meta.url))),bonusPlans=JSON.parse(readFileSync(new URL('./bonus-solutions.json',import.meta.url)));
const layout=plan=>({lane:0,carts:plan.map(c=>[c.id,c.type,c.pattern])});
let verified=0;
for(let i=0;i<10;i++){
 const p=decodeLevel(encodeLevel(campaignTemplate(i))),b=boardFor(fresh(0,p));assert.equal(p.orders.length,5);assert.equal(p.gateStyle,Math.min(2,Math.floor(i/4)));assert.deepEqual(p.machines,Object.keys(TYPES).filter(k=>UNLOCK_LEVEL[k]<=i+1));
 assert.equal(p.upgrades,i>=6);assert.equal(b.props.length,LEVEL_DEFS[i].obstacles.length);
 for(let j=0;j<5;j++){const r=replayOrder(p,j,layout(plans[i*5+j]));assert.ok(r?.mastery.perfect,'campaign '+i+':'+j);verified++;}
 for(let j=0;j<3;j++){const bonus=decodeLevel(encodeLevel(campaignTemplate(i,j))),w=BONUS_ORDERS[i*3+j];assert.equal(bonus.orders[0].title,w.title);assert.equal(customOrderBudget(bonus,0),w.money);assert.ok(bonus.upgrades);assert.equal(bonus.machines.length,8);const r=replayOrder(bonus,0,layout(bonusPlans[i*3+j]));assert.ok(r?.mastery.perfect,'bonus '+i+':'+j);verified++;}
}
assert.equal(verified,80);
const p=newPark();p.orders=[{...p.orders[0],title:'First',money:2},{...p.orders[0],title:'Reset',money:1},{...p.orders[0],title:'Carry',resetLayout:true}];p.props=[{x:0,z:0,type:'shrub'},{x:1,z:0,type:'flowers'},{x:-1,z:0,type:'tallgrass'}];p.obstacles=p.props.map(({x,z})=>[x,z]);p.bare=[[-2,0]];p.lots=[[-3,-1],[-3,2],[0,-1]];
const v=decodeLevel(encodeLevel(p)),g=fresh(0,v),b=boardFor(g),id=b.byKey.get('-3,-1').id,spare=b.byKey.get('-3,2').id;
assert.equal(v.props.length,3);assert.equal(b.byKey.get('-2,0').bare,true);for(const q of [...p.obstacles,...p.bare])assert.equal(canPlace(g,b.byKey.get(q.join(',')).id),false);
assert.equal(g.credits,2);assert.ok(build(g,id,'mango'));assert.equal(build(g,spare,'apple'),true);
function run(g){assert.ok(start(g));while(g.phase==='run')step(g,1);assert.ok(g.correct===2);}
run(g);const r={correct:g.correct,total:2,mastery:mastery(g)},storeMap=new Map(),storage={getItem:k=>storeMap.get(k),setItem:(k,v)=>storeMap.set(k,v)};
assert.ok(saveParkRun(storage,g,[r]));let restored=resumeParkRun(storage,v);assert.equal(restored.game.wave,1);assert.equal(restored.game.credits,1);assert.ok(restored.game.machines.every(m=>!m||m.fixed));assert.ok(next(g));assert.equal(g.credits,1);assert.ok(g.machines.every(m=>!m));
assert.ok(build(g,id,'mango'));run(g);assert.ok(next(g));assert.equal(g.credits,2);assert.ok(g.machines.every(m=>!m));assert.ok(build(g,id,'mango'));run(g);
const proof=[{lane:0,carts:[[id,'mango','area'],[spare,'apple','area']]},{lane:0,carts:[[id,'mango','area']]},{lane:0,carts:[[id,'mango','area']]}],verification=readShared(sharedFragment(v,proof)).verification;assert.ok(verification.perfect);assert.equal(verification.results[0].cost,2);
const gold=fresh(0,v);gold.referenceBenchmarks=verification.results.map(r=>[r.cost,r.carts]);assert.ok(build(gold,id,'mango'));run(gold);assert.equal(goldMastery(gold),true);delete gold.referenceBenchmarks;assert.equal(goldMastery(gold),false);
const zero=validateLevel({...p,orders:[{...p.orders[0],money:0,inputs:[{stack:['mango']}]}]});assert.equal(fresh(0,zero).credits,0);const count0=await countStaticLayouts(zero,0);assert.deepEqual(count0,{checked:1,passing:1,mastery:1,total:'1',exact:true,cancelled:false});
const tiny=validateLevel({...p,machines:['mango'],upgrades:false,lots:[[-3,-1]],orders:[{...p.orders[0],money:1}]});const counted=await countStaticLayouts(tiny,0);assert.deepEqual(counted,{checked:2,passing:1,mastery:1,total:'2',exact:true,cancelled:false});const limited=await countStaticLayouts(tiny,0,{limit:1});assert.equal(limited.exact,false);assert.equal(limited.checked,1);assert.equal(limited.total,'2');
assert.throws(()=>validateLevel({...p,bare:[[-3,-1]]}));assert.throws(()=>validateLevel({...p,orders:[{...p.orders[0],money:25}]}));
console.log('All 80 authored templates replayed perfectly; scenery, custom gate style, names, independent budgets, resets, resumed runs, verified Gold, and exact/bounded static census passed.');
