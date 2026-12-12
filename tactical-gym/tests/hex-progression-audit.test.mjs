// Hex-118: structural progression probe, not a combat solver.
// Synthetic victory trajectories retain real route, condition and reward generation.
import test from 'node:test';
import assert from 'node:assert/strict';
import {baseAP,MODIFIERS} from '../hex-combat.mjs';
import {newExpedition,routeOptions,routePreview,enterNode,settleBattle,rewardOptions,chooseReward,campOptions,chooseCamp} from '../hex-expedition.mjs';
function metrics(b){
 const enemies=b.units.filter(u=>u.team==='enemy'&&u.hp>0), allies=b.units.filter(u=>u.team==='player'&&u.hp>0);
 const sum=(units,fn)=>units.reduce((n,u)=>n+fn(u),0);
 const heights=b.tiles.map(t=>t.h);
 return {enemyHP:sum(enemies,u=>u.hp),enemyAP:sum(enemies,baseAP),enemyCount:enemies.length,enemyKinds:new Set(enemies.map(u=>u.kind)).size,allyHP:sum(allies,u=>u.hp),allyAP:sum(allies,baseAP),heightSpan:Math.max(...heights)-Math.min(...heights),mud:b.tiles.filter(t=>t.surface==='mud').length,wall:b.tiles.filter(t=>t.surface==='wall').length,water:b.tiles.filter(t=>t.surface==='water').length,stones:b.modifiers.length,objective:b.objective?.kind??'elimination'};
}
function probe(length,seed,policy){
 const r=newExpedition(seed,null,length), rows=[{stage:0,node:r.node,condition:null,boss:false,...metrics(r.battle)}];
 for(let stage=1;stage<length;stage++){
  // Deliberately synthetic: no enemy phase, no simulated damage or victory proof.
  r.battle.outcome='victory';assert.ok(settleBattle(r));
  const options=rewardOptions(r);
  const stones=options.filter(id=>Object.hasOwn(MODIFIERS,id));
  const choice=policy==='build'&&stones.length?stones[(seed+stage)%stones.length]:'skip';
  assert.ok(chooseReward(r,choice));
  if(campOptions(r).length)assert.ok(chooseCamp(r,'leave'));
  const routes=routeOptions(r);assert.ok(routes.length);
  const before=JSON.stringify(r);
  for(const id of routes){
   const p=routePreview(r,id);assert.ok(p);assert.equal(JSON.stringify(r),before);
   const m=metrics(p.battle);
   assert.ok(m.enemyCount>0);assert.ok(m.allyHP>0);
   rows.push({stage,node:id,condition:p.condition,boss:p.boss,...m});
  }
  const id=routes[(seed+stage)%routes.length];assert.ok(enterNode(r,id));
 }
 return rows;
}
test('Hex-118 structural progression audit across lengths and build policies',()=>{
 for(const length of [12,24,36]){
  for(const policy of ['skip','build']){
   const rows=Array.from({length:12},(_,i)=>probe(length,i+1,policy)).flat();
   const keys=['enemyHP','enemyAP','enemyCount','enemyKinds','allyHP','allyAP','heightSpan','mud','wall','water','stones'];
   const report=[];
   for(let act=0;act<length/4;act++){
    for(const boss of [false,true]){
     const group=rows.filter(r=>Math.floor(r.stage/4)===act&&r.boss===boss);
     assert.ok(group.length);
     const summary={act:act+1,boss,offers:group.length,objectives:[...new Set(group.map(r=>r.objective))].sort(),conditions:[...new Set(group.map(r=>r.condition??'none'))].sort()};
     for(const k of keys){const a=group.map(r=>r[k]);assert.ok(a.every(Number.isFinite));summary[k]=[Math.min(...a),Math.round(a.reduce((s,n)=>s+n,0)/a.length*100)/100,Math.max(...a)];}
     report.push(summary);
    }
   }
   console.log('HEX118_PROGRESSION '+JSON.stringify({length,policy,metrics:'min/mean/max; route offers weighted equally, not unique encounters',report}));
  }
 }
});
