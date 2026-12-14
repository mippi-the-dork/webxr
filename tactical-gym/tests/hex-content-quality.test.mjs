import test from 'node:test';
import assert from 'node:assert/strict';
import {ENCOUNTERS,encounterState} from '../hex-encounters.mjs';
import {encounterCatalog,encounterIdentity} from '../hex-encounter-identity.mjs';
import {alive,unit,targets,unitActions,actionSpec,validState,distance,previewAction} from '../hex-combat.mjs';

const tally=(rows,key)=>Object.fromEntries([...rows.reduce((m,r)=>{const k=key(r);m.set(k,(m.get(k)??0)+1);return m;},new Map()).entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])));
test('Q01 catalogue inventory identifies objective, composition and opening decision coverage',()=>{
 const catalog=encounterCatalog(),rows=[];
 assert.equal(catalog.length,Object.keys(ENCOUNTERS).length);
 for(const entry of catalog){
  const s=encounterState(entry.id);assert.ok(validState(s),entry.id);
  const enemies=alive(s).filter(u=>u.team==='enemy'),heroes=alive(s).filter(u=>u.team==='player');
  const opening={};
  for(const u of heroes){
   const actions=unitActions(s,u.id);
   const attacks=actions.filter(a=>['enemy','unit'].includes(actionSpec(s,u.id,a)?.target));
   const legal=attacks.flatMap(a=>targets(s,u.id,a).map(p=>({a,p})));
   const damaging=legal.filter(({a,p})=>previewAction(s,u.id,a,p).damageDetails?.some(d=>d.amount>0&&unit(s,d.id)?.team==='enemy'));
   opening[u.id]={attacks:legal.length,damaging:damaging.length,move:targets(s,u.id,'move').length,nearest:Math.min(...enemies.map(v=>distance(s,u.pos,v.pos)))};
  }
  const g=unit(s,'g');
  const terrain=['raise','lower'].reduce((n,a)=>n+targets(s,g.id,a).length,0);
  rows.push({...entry,opening,terrain,enemyKinds:[...new Set(enemies.map(u=>u.kind))].sort()});
 }
 const signatures={};
 for(const r of rows)(signatures[r.kind+':'+r.composition]??=[]).push(r.id);
 const repeated=Object.entries(signatures).filter(([,v])=>v.length>1).sort((a,b)=>b[1].length-a[1].length);
 const roles=tally(rows.flatMap(r=>r.enemyKinds.map(kind=>({kind}))),r=>r.kind);
 const noOpening=rows.filter(r=>Object.values(r.opening).every(v=>v.damaging===0)).map(r=>r.id);
 console.log('HEX_CONTENT_CATALOG '+JSON.stringify({total:rows.length,objectives:tally(rows,r=>r.kind),roles,uniqueSignatures:Object.keys(signatures).length,repeated,noOpening,boardSizes:tally(rows,r=>String(r.tiles))}));
 for(const r of rows)console.log('HEX_CONTENT_ENCOUNTER '+JSON.stringify(r));
});


// Q02: sample the opening and one purposeful advance by each combat hero.
// Use committed actions to measure tactical outcomes, not geometric proximity alone.
import {checkpoint,act,routes,clearLine} from '../hex-combat.mjs';
function terrainOpportunity(state){
 const g=unit(state,'g'),heroes=alive(state).filter(u=>u.team==='player'&&u.id!=='g');
 const enemies=alive(state).filter(u=>u.team==='enemy');
 const attacks=s=>heroes.flatMap(h=>{
  const actor=unit(s,h.id);if(!actor?.hp)return [];
  const a=h.id==='v'?'strike':'shoot';
  return targets(s,h.id,a).map(p=>({key:h.id+':'+p,damage:previewAction(s,h.id,a,p).damageDetails?.filter(d=>unit(s,d.id)?.team==='enemy').reduce((n,d)=>n+d.amount,0)??0})).filter(x=>x.damage>0);
 });
 const before=new Map(attacks(state).map(x=>[x.key,x.damage]));
 const movement=s=>new Set(heroes.flatMap(h=>[...routes(s,unit(s,h.id),h.id==='r'?'reposition':'move')].filter(([,r])=>!r.damage).map(([p])=>h.id+':'+p)));
 const baseMovement=movement(state);
 const result={legal:0,damageGains:0,newAttacks:0,newSafeRoutes:0,closedEnemyLanes:0,objectiveProgress:0,examples:[]};
 for(const a of ['raise','lower'])for(const p of targets(state,g.id,a)){
  result.legal++;
  const preview=previewAction(state,g.id,a,p),next=checkpoint(state);
  if(!act(next,g.id,a,p).ok)continue;
  const after=attacks(next),newAttacks=after.filter(x=>!before.has(x.key)).length;
  const gains=after.filter(x=>x.damage>(before.get(x.key)??0)).length;
  const newRoutes=[...movement(next)].filter(k=>!baseMovement.has(k)).length;
  const closed=(preview.laneChanges??[]).filter(l=>l.team==='enemy'&&l.kind==='closed').length;
  const o=state.objective;
  const progress=o&&['construct','demolish'].includes(o.kind)&&o.zone.includes(p)&&Math.abs(next.tiles[p].h-o.height)<Math.abs(state.tiles[p].h-o.height);
  if(gains)result.damageGains++;
  if(newAttacks)result.newAttacks++;
  if(newRoutes)result.newSafeRoutes++;
  if(closed)result.closedEnemyLanes++;
  if(progress)result.objectiveProgress++;
  if((gains||newRoutes||closed||progress)&&result.examples.length<4)result.examples.push({action:a,coord:state.coordinates[p],gains,newAttacks,newRoutes,closed,progress:!!progress});
 }
 return result;
}
test('Q02 authored terrain creates measurable tactical opportunities across the catalogue',()=>{
 const rows=[];
 for(const id of Object.keys(ENCOUNTERS)){
  const s=encounterState(id),states=[s];
  const foes=alive(s).filter(u=>u.team==='enemy');
  for(const hero of ['v','r']){
   const u=unit(s,hero),a=hero==='r'?'reposition':'move';
   const nearest=p=>Math.min(...foes.map(v=>distance(s,p,v.pos)));
   const choice=[...routes(s,u,a)].filter(([,r])=>!r.damage).sort(([a],[b])=>nearest(a)-nearest(b)||s.tiles[b].h-s.tiles[a].h||a-b)[0];
   if(choice&&nearest(choice[0])<nearest(u.pos)){
    const n=checkpoint(s);if(act(n,hero,a,choice[0]).ok&&!n.outcome)states.push(n);
   }
  }
  let shoves=0,displacements=0,falls=0,collisions=0;
  const samples=states.map(n=>{
   for(const p of targets(n,'v','shove')){
    const preview=previewAction(n,'v','shove',p);shoves++;
    if(preview.moves?.some(m=>unit(n,m.id)?.team==='enemy'))displacements++;
    if(preview.impacts?.some(e=>e.type==='fall'))falls++;
    if(preview.impacts?.some(e=>e.type==='collision'))collisions++;
   }
   return terrainOpportunity(n);
  });
  const totals=Object.fromEntries(['legal','damageGains','newAttacks','newSafeRoutes','closedEnemyLanes','objectiveProgress'].map(k=>[k,samples.reduce((n,r)=>n+r[k],0)]));
  assert.ok(totals.damageGains<=totals.legal,id);
  rows.push({id,samples:states.length,shoves,displacements,falls,collisions,...totals,examples:samples.flatMap(r=>r.examples).slice(0,4)});
 }
 const metrics=['samples','shoves','displacements','falls','collisions','legal','damageGains','newAttacks','newSafeRoutes','closedEnemyLanes','objectiveProgress'];
 console.log('HEX_TERRAIN_CATALOG '+JSON.stringify({encounters:rows.length,totals:Object.fromEntries(metrics.map(k=>[k,rows.reduce((n,r)=>n+r[k],0)])),coverage:Object.fromEntries(metrics.map(k=>[k,rows.filter(r=>r[k]>0).length])),noMeasuredTerrainBenefit:rows.filter(r=>!r.damageGains&&!r.newSafeRoutes&&!r.closedEnemyLanes&&!r.objectiveProgress).map(r=>r.id)}));
 for(const row of rows)console.log('HEX_TERRAIN_ENCOUNTER '+JSON.stringify(row));
});


// Q06: actual route transactions with synthetic victories isolate catalogue exposure
// from combat performance. Compare first-option, seeded and composition-aware choices.
import {newExpedition,settleBattle,chooseReward,campOptions,chooseCamp,routeOptions,routePreview,enterNode} from '../hex-expedition.mjs';
test('Q06 expedition route exposure and repetition across lengths and choice policies',()=>{
 const identities=new Map(encounterCatalog().map(x=>[x.id,x]));
 const seeds=Array.from({length:16},(_,i)=>i+1);
 const rows=[];
 for(const length of [12,24,36])for(const policy of ['first','seeded','variety'])for(const seed of seeds){
  const r=newExpedition(seed,null,length),selected=[],offered=[],stages=[],objectiveSequence=[];
  let repeats=0,compositionRepeats=0,objectiveRepeats=0,modified=0,elite=0,distinctOfferStages=0;
  while(r.status==='battle'){
   selected.push(r.node);r.battle.outcome='victory';
   assert.ok(settleBattle(r));assert.ok(chooseReward(r,'skip'));
   if(r.status==='victory')break;
   if(campOptions(r).length)assert.ok(chooseCamp(r,'leave'));
   const options=routeOptions(r);assert.ok(options.length,'No route at '+r.stage);
   const next=r.stage+1,kind=id=>identities.get(id).kind,composition=id=>identities.get(id).composition;
   const recent=selected.slice(-3).map(composition),recentObjectives=objectiveSequence.slice(-2);
   if(new Set(options.map(composition)).size>1)distinctOfferStages++;
   offered.push(...options);
   const score=id=>(selected.includes(id)?20:0)+recent.filter(x=>x===composition(id)).length*3+(next%4===1?recentObjectives.filter(x=>x===kind(id)).length*5:0);
   const chosen=policy==='first'?options[0]:policy==='seeded'?options[(Math.imul(seed+next,2654435761)>>>0)%options.length]:[...options].sort((a,b)=>score(a)-score(b))[0];
   if(selected.includes(chosen))repeats++;
   if(recent.includes(composition(chosen)))compositionRepeats++;
   if(next%4===1){if(recentObjectives.includes(kind(chosen)))objectiveRepeats++;objectiveSequence.push(kind(chosen));}
   const preview=routePreview(r,chosen);assert.ok(preview);
   if(preview.condition)modified++;if(preview.condition==='elite')elite++;
   stages.push({stage:next,offers:options,chosen,kind:kind(chosen),composition:composition(chosen),condition:preview.condition??null});
   assert.ok(enterNode(r,chosen));
  }
  assert.equal(r.status,'victory');assert.equal(selected.length,length);
  rows.push({length,policy,seed,selected,offered:[...new Set(offered)],repeats,compositionRepeats,objectiveRepeats,modified,elite,distinctOfferStages,objectiveSequence,stages});
 }
 for(const length of [12,24,36])for(const policy of ['first','seeded','variety']){
  const group=rows.filter(r=>r.length===length&&r.policy===policy);
  const selected=group.flatMap(r=>r.selected),offered=group.flatMap(r=>r.offered);
  const avg=k=>group.reduce((n,r)=>n+r[k],0)/group.length;
  const selectionCounts=tally(selected.map(id=>({id})),r=>r.id);
  const objectiveCounts=tally(group.flatMap(r=>r.objectiveSequence.map(kind=>({kind}))),r=>r.kind);
  console.log('HEX_ROUTE_EXPOSURE '+JSON.stringify({length,policy,runs:group.length,selectedUnique:new Set(selected).size,offeredUnique:new Set(offered).size,meanRepeats:avg('repeats'),meanCompositionRepeats:avg('compositionRepeats'),meanObjectiveRepeats:avg('objectiveRepeats'),meanModified:avg('modified'),meanElite:avg('elite'),meanDistinctOfferStages:avg('distinctOfferStages'),selectionCounts,objectiveCounts}));
 }
 for(const r of rows)console.log('HEX_ROUTE_SEQUENCE '+JSON.stringify(r));
});


// Q07: no-op conditions are excluded from new contextual route selection.
import {CONDITIONS,applyCondition,conditionChanges,contextualConditions} from '../hex-conditions.mjs';
test('Q07 environmental conditions are deterministic, effective and context-aware',()=>{
 const pool=Object.keys(CONDITIONS).filter(id=>id!=='elite');
 const rows=[];
 for(const id of Object.keys(ENCOUNTERS)){
  const s=encounterState(id),before=JSON.stringify(s);
  for(const seed of [17,43]){
   const {active,preferred}=contextualConditions(s,pool,seed);
   assert.ok(active.length,id);
   assert.ok(preferred.every(k=>active.includes(k)));
   for(const k of pool){
    const n=applyCondition(s,k,seed);
    assert.equal(active.includes(k),conditionChanges(s,n),id+':'+k);
    assert.deepEqual(n,applyCondition(s,k,seed));
   }
   assert.equal(JSON.stringify(s),before,'Authored state mutated');
   rows.push({id,seed,active,preferred,excluded:pool.filter(k=>!active.includes(k))});
  }
 }
 console.log('HEX_CONDITION_CATALOG '+JSON.stringify({encounters:Object.keys(ENCOUNTERS).length,samples:rows.length,excluded:tally(rows.flatMap(r=>r.excluded.map(k=>({k}))),r=>r.k),preferred:tally(rows.flatMap(r=>r.preferred.map(k=>({k}))),r=>r.k)}));
 const dry=encounterState('ridge');for(const t of dry.tiles)t.surface='grass';
 assert.ok(!contextualConditions(dry,pool,17).active.includes('dry'));
 const wet=encounterState('escort');assert.ok(contextualConditions(wet,pool,17).preferred.includes('dry'));
});

test('Q07 new expeditions preview and commit the same effective condition',()=>{
 for(const seed of [1,17,43]){
  const r=newExpedition(seed,null,24);assert.equal(r.contextualConditions,1);
  for(let i=0;i<8;i++){
   r.battle.outcome='victory';assert.ok(settleBattle(r));assert.ok(chooseReward(r,'skip'));
   if(campOptions(r).length)assert.ok(chooseCamp(r,'leave'));
   const options=routeOptions(r),id=options[1]??options[0],preview=routePreview(r,id);
   assert.ok(preview);
   if(preview.condition)assert.ok(conditionChanges(encounterState(id,r.hp,r.modifiers,r.layoutVersion),preview.battle),id);
   assert.ok(enterNode(r,id));
   assert.deepEqual(r.battle,preview.battle);
  }
 }
});


// Q08: compare actual reward offers under matched synthetic attrition.
// Record opportunities, not subjective claims that an offer is optimal.
import {MODIFIERS,STONE_SETS,AP_STONES,CLASSES} from '../hex-combat.mjs';
import {rewardOptions,rewardPreview} from '../hex-expedition.mjs';
import {setAffinity} from '../hex-build-rewards.mjs';
test('Q08 reward decisions and time-to-build across expedition lengths',()=>{
 const rows=[],rarity={common:1,uncommon:2,rare:3,epic:5,legendary:8,god:12};
 const heroKind={v:'vanguard',r:'ranger',g:'geomancer'};
 const total=hp=>Object.values(hp).reduce((a,b)=>a+b,0);
 const sets=mods=>Object.keys(STONE_SETS).filter(k=>STONE_SETS[k].requires.every(m=>mods.includes(m)));
 for(const length of [12,24,36])for(const policy of ['specialist','diversifier','survival'])for(const seed of [1,2,3,4,17,43,211,999]){
  const r=newExpedition(seed,null,length),stages=[],first={},exposure={job:0,branch:0,set:0,ap:0};
  while(r.status==='battle'){
   const owned=r.modifiers,completed=sets(owned);
   const owns={job:owned.some(k=>MODIFIERS[k]?.job),branch:owned.some(k=>MODIFIERS[MODIFIERS[k]?.requires]?.job),set:completed.length>0,ap:owned.some(k=>AP_STONES[k])};
   for(const k of Object.keys(exposure))if(owns[k])exposure[k]++;
   // Fixed bounded wounds isolate reward trade-offs; no simulated deaths.
   for(const id of ['v','r','g']){
    const u=unit(r.battle,id);
    const loss=2+((Math.imul(seed+r.stage+id.charCodeAt(0),2654435761)>>>0)%4);
    u.hp=Math.max(1,u.hp-loss);
   }
   r.battle.outcome='victory';assert.ok(settleBattle(r));
   const offers=rewardOptions(r),stones=offers.filter(id=>MODIFIERS[id]),prior=[...r.modifiers];
   assert.equal(new Set(offers).size,offers.length);
   const skip=rewardPreview(r,'skip'),heal=offers.includes('recover')?total(rewardPreview(r,'recover'))-total(skip):0;
   const features=stones.map(id=>{
    const m=MODIFIERS[id],affinity=setAffinity(id,prior);
    return {id,hero:m.unit,rarity:m.rarity??'common',job:!!m.job,branch:!!MODIFIERS[m.requires]?.job,ap:!!AP_STONES[id],curse:!!m.curse,affinity,completes:sets([...prior,id]).filter(k=>!completed.includes(k)).length,heroOwned:prior.filter(k=>MODIFIERS[k]?.unit===m.unit).length};
   });
   const score=f=>(rarity[f.rarity]??1)+(f.job?4:0)+(f.ap?5:0)-(f.curse?3:0)+(policy==='specialist'?(f.completes*12+(f.affinity>0?3:0)+(f.branch?4:0)):policy==='diversifier'?-f.heroOwned*.6:0);
   const ranked=[...features].sort((a,b)=>score(b)-score(a));
   const chosen=policy==='survival'&&heal>=4&&total(skip)<22?'recover':ranked[0]?.id??(heal>0?'recover':'skip');
   assert.ok(chooseReward(r,chosen));
   const after=r.modifiers;
   const now={job:after.some(k=>MODIFIERS[k]?.job),branch:after.some(k=>MODIFIERS[MODIFIERS[k]?.requires]?.job),set:sets(after).length>0,ap:after.some(k=>AP_STONES[k])};
   for(const k of Object.keys(now))if(now[k]&&first[k]===undefined)first[k]=r.stage+1;
   stages.push({battle:r.stage+1,offers:features,heal,chosen,setsBefore:completed.length,setsAfter:sets(after).length,remaining:total(r.hp),closeAlternatives:ranked.length>=2&&score(ranked[0])-score(ranked[1])<=2});
   if(r.status==='victory')break;
   if(campOptions(r).length)assert.ok(chooseCamp(r,'leave'));
   const options=routeOptions(r);assert.ok(options.length);
   assert.ok(enterNode(r,options[0]));
  }
  assert.equal(stages.length,length);assert.equal(r.status,'victory');
  rows.push({length,policy,seed,first,exposure,stages});
 }
 for(const length of [12,24,36])for(const policy of ['specialist','diversifier','survival']){
  const group=rows.filter(r=>r.length===length&&r.policy===policy),visits=group.flatMap(r=>r.stages),n=visits.length;
  const count=f=>visits.filter(f).length;
  console.log('HEX_REWARD_DECISIONS '+JSON.stringify({length,policy,runs:group.length,visits:n,withSetProgress:count(v=>v.offers.some(o=>o.affinity>0)),withSetCompletion:count(v=>v.offers.some(o=>o.completes>0)),multipleHeroes:count(v=>new Set(v.offers.map(o=>o.hero)).size>1),closeAlternatives:count(v=>v.closeAlternatives),recoveryTradeoff:count(v=>v.heal>0&&v.offers.length>0),recoveryChosen:count(v=>v.chosen==='recover'),jobOffers:count(v=>v.offers.some(o=>o.job)),branchOffers:count(v=>v.offers.some(o=>o.branch)),apOffers:count(v=>v.offers.some(o=>o.ap)),first:Object.fromEntries(['job','branch','set','ap'].map(k=>[k,group.map(r=>r.first[k]??null)])),exposure:Object.fromEntries(['job','branch','set','ap'].map(k=>[k,group.reduce((n,r)=>n+r.exposure[k],0)]))}));
 }
 for(const r of rows)console.log('HEX_REWARD_SEQUENCE '+JSON.stringify(r));
});
