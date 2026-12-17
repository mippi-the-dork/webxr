import test from 'node:test';
import assert from 'node:assert/strict';
import {newExpedition,settleBattle,rewardOptions,chooseReward,campOptions,campPreview,chooseCamp,routeOptions,enterNode,validExpedition} from '../hex-expedition.mjs';
import {MODIFIERS,unit,unitActions,actionSpec,baseAP,reserveCapacity,activeStoneSets,STONE_SETS,AP_STONES} from '../hex-combat.mjs';
import {encounterState} from '../hex-encounters.mjs';
const heroes=['v','r','g'],full={v:12,r:8,g:9};
const mean=a=>a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length*100)/100:null;
const cache=new Map();
// Use a fixed full-squad reference battlefield to isolate build effects from
// geometry, attrition and the emergency last-survivor attack.
function snapshot(mods){
 const key=[...mods].sort().join('|');if(cache.has(key))return cache.get(key);
 const s=encounterState('ridge',full,mods,11);
 const result={sets:activeStoneSets(mods),heroes:Object.fromEntries(heroes.map(id=>{
  const u=unit(s,id),actions=unitActions(s,id);
  return [id,{ap:baseAP(u),reserve:reserveCapacity(u),actions:Object.fromEntries(actions.map(a=>{const x=actionSpec(s,id,a);return [a,{cost:x.cost,damage:x.damage,range:x.range}];}))}];
 }))};cache.set(key,result);return result;
}
function delta(before,after){
 const a=snapshot(before),b=snapshot(after),d={unlocks:[],lostActions:[],economy:0,range:0,damage:0,sets:[],lostSets:[],jobs:[],unclassified:[]};
 for(const id of heroes){
  const x=a.heroes[id],y=b.heroes[id];
  if(y.ap>x.ap)d.economy++;if(y.reserve>x.reserve)d.economy++;
  for(const [action,now] of Object.entries(y.actions)){
   const old=x.actions[action];if(!old){d.unlocks.push(id+':'+action);continue;}
   if(now.cost<old.cost)d.economy++;if(now.range>old.range)d.range++;if(now.damage>old.damage)d.damage++;
  }
  for(const action of Object.keys(x.actions))if(!Object.hasOwn(y.actions,action))d.lostActions.push(id+':'+action);
 }
 d.sets=b.sets.filter(id=>!a.sets.includes(id));d.lostSets=a.sets.filter(id=>!b.sets.includes(id));
 const gained=after.filter(id=>!before.includes(id));d.jobs=gained.filter(id=>MODIFIERS[id]?.job);
 // An unclassified effect is NOT evidence of a passive or of an insignificant upgrade.
 if(!d.unlocks.length&&!d.economy&&!d.range&&!d.damage&&!d.sets.length)d.unclassified=gained;
 return d;
}
// Follow explicit prerequisites, not a guessed similarity between Stone names.
function rootJob(id){const seen=new Set();let parent=MODIFIERS[id]?.requires;while(parent&&!seen.has(parent)){if(MODIFIERS[parent]?.job)return parent;seen.add(parent);parent=MODIFIERS[parent]?.requires;}return null;}
// Explicitly reviewed effect families from combat resolution. Shared OR-gated
// effects count once; additive effects retain distinct keys. This is a partial
// classification, not an exhaustive simulation of combat effectiveness.
const conditionalFamilies={
 lethalRefund:['pursuit','frenzy'],
 shoveFallSplash:['aftershock','hammer'],
 shotContinuation:['ricochet'],
 adjacentTerrain:['fault','tectonic','runesmith'],
 lowerOccupiedDamage:['tremor','elementalist'],
 highGroundShot:['highground','deadeye'],
 adjacentDefense:['shieldwall','sentineljob'],
 elevatedDefense:['stoneguard'],
 relativeHeightDefense:['guardedadvance'],
 raiseHealing:['restoration'],
 displacedTargetCombo:['followthrough'],
 loweredTargetCombo:['faultstrike'],
 shotTargetCombo:['markedearth'],
 lowHealthStrike:['executioner'],
 adjacentShot:['pointblank']
};
function conditionalKeys(mods){return Object.entries(conditionalFamilies).filter(([,ids])=>ids.some(id=>mods.includes(id))).map(([key])=>key);}
function conditionalDelta(before,after){const a=conditionalKeys(before);return conditionalKeys(after).filter(key=>!a.includes(key));}
const capability=d=>d.unlocks.length+d.economy+d.range+d.sets.length;
function score(d,policy){
 if(policy==='economy')return 100*d.economy+20*d.unlocks.length+5*d.sets.length+3*d.range+d.damage;
 if(policy==='ability')return 20*d.unlocks.length+5*d.economy+3*d.range+4*d.sets.length+2*d.jobs.length+d.damage;
 if(policy==='specialize')return 20*d.jobs.length+12*d.sets.length+5*d.unlocks.length+3*d.economy+d.range+d.damage;
 return 0;
}
function sample(length,seed,policy,experiment=false,attrition=false,classicRecoveryCamp=false){
 const r=newExpedition(seed,null,length);if(classicRecoveryCamp)r.classicRecoveryCamp=1;else delete r.classicRecoveryCamp;if(experiment)r.firstBossJob=1;else delete r.firstBossJob;const first={abilityOffer:null,ability:null,jobOffer:null,job:null,set:null},perHero=Object.fromEntries(heroes.map(id=>[id,{firstAbilityOffer:null,firstAbility:null,investment:0}]));
 let unlocks=0,economy=0,range=0,damage=0,sets=0,jobs=0,unclassified=0,longestDrought=0,drought=0,terminalUnlocks=0,abilityExposure=0,capabilityStages=0,campAcquisitions=0;
 let apOffers=0,apClaims=0,firstAPOffer=null,firstAPClaim=null,apDeclined=0,conditionalGains=0,expandedDrought=0,expandedLongest=0,conditionalOnlyStages=0;const unresolved=new Map();
 const stageEvents=[],jobPaths=new Map(),setPaths=new Map();let preFinalBuild=[];
 const observeOffer=(mods,stage,source)=>{for(const id of mods){const job=rootJob(id),p=jobPaths.get(job);if(p&&p.firstOffer===null){p.firstOffer=stage;p.offerSource=source;}}};
 const abilityIntervals=[],activeUnlocks=new Map(),base=snapshot([]);let actualExposure=0,jobBossOpportunities=0,firstBossJobOffer=false;
 let stageConditional=0,stageAcquisitions=0,recoveryClaims=0,restClaims=0,rescueClaims=0,casualtyStages=0,usableExposure=0,injuredStages=0;
 const mark=(key,stage)=>{if(first[key]===null)first[key]=stage;};
 function offered(d,stage){
  if(d.unlocks.length)mark('abilityOffer',stage);
  if(d.jobs.length)mark('jobOffer',stage);
  for(const id of heroes)if(d.unlocks.some(a=>a.startsWith(id+':'))&&perHero[id].firstAbilityOffer===null)perHero[id].firstAbilityOffer=stage;
 }
 function acquired(before,after,stage){
  const gained=after.filter(id=>!before.includes(id));stageAcquisitions+=gained.length;
  const newConditional=conditionalDelta(before,after);conditionalGains+=newConditional.length;stageConditional+=newConditional.length;
  for(const id of gained.filter(id=>AP_STONES[id])){apClaims++;if(firstAPClaim===null)firstAPClaim=stage;}
  for(const id of gained){if(MODIFIERS[id]?.job&&!jobPaths.has(id))jobPaths.set(id,{id,acquired:stage,firstOffer:null,firstClaim:null,offerSource:null,branches:[]});const p=jobPaths.get(rootJob(id));if(p){if(p.firstClaim===null)p.firstClaim=stage;p.branches.push(id);}}
  for(const [id,set] of Object.entries(STONE_SETS)){const n=set.requires.filter(m=>after.includes(m)).length;if(n&&!setPaths.has(id))setPaths.set(id,{id,started:stage,completed:null,total:set.requires.length});const p=setPaths.get(id);if(p&&n===set.requires.length&&p.completed===null)p.completed=stage;}
  const d=delta(before,after);for(const id of d.unclassified)if(!Object.values(conditionalFamilies).some(ids=>ids.includes(id)))unresolved.set(id,(unresolved.get(id)??0)+1);unlocks+=d.unlocks.length;economy+=d.economy;range+=d.range;damage+=d.damage;sets+=d.sets.length;jobs+=d.jobs.length;unclassified+=d.unclassified.length;
  for(const action of d.lostActions){if(activeUnlocks.has(action)){abilityIntervals.push({action,from:activeUnlocks.get(action),to:stage});activeUnlocks.delete(action);}}
  for(const action of d.unlocks){const [hero,skill]=action.split(':');if(!Object.hasOwn(base.heroes[hero].actions,skill))activeUnlocks.set(action,stage);}
  if(d.unlocks.length){mark('ability',stage);abilityExposure+=d.unlocks.length*(length-stage);if(stage===length)terminalUnlocks+=d.unlocks.length;}
  if(d.jobs.length)mark('job',stage);if(d.sets.length)mark('set',stage);
  for(const id of heroes){if(d.unlocks.some(a=>a.startsWith(id+':'))&&perHero[id].firstAbility===null)perHero[id].firstAbility=stage;perHero[id].investment+=after.filter(m=>!before.includes(m)&&MODIFIERS[m]?.unit===id).length;}
  return capability(d)>0;
 }
 for(let i=0;i<length;i++){
  const stage=i+1;let changed=false;stageConditional=0;stageAcquisitions=0;const start=[...r.modifiers];if(stage===length)preFinalBuild=[...start].sort();
  if(attrition){
   const living=r.battle.units.filter(u=>u.team==='player'&&u.hp>0);
   assert.ok(living.length);
   for(const [j,u] of living.entries())u.hp=Math.max(1,u.hp-((seed+i+j)%5));
   if(i%4===2&&living.length>1)living[(seed+i)%living.length].hp=0;
   if(r.battle.units.some(u=>u.team==='player'&&u.hp===0))casualtyStages++;
  }
  r.battle.outcome='victory';assert.ok(settleBattle(r));
  if(heroes.some(id=>r.hp[id]>0&&r.hp[id]<full[id]))injuredStages++;
  const offers=rewardOptions(r).filter(id=>MODIFIERS[id]);const candidates=offers.map(id=>({id,d:delta(r.modifiers,[...r.modifiers,id])}));
  for(const x of candidates)offered(x.d,stage);observeOffer(offers,stage,'reward');
  if(stage%4===0&&candidates.some(x=>x.d.jobs.length)){jobBossOpportunities++;if(stage===4)firstBossJobOffer=true;}
  const apCandidates=candidates.filter(x=>AP_STONES[x.id]);if(apCandidates.length){apOffers+=apCandidates.length;if(firstAPOffer===null)firstAPOffer=stage;}
  let pick=policy==='general'?candidates[(seed+i)%candidates.length]:[...candidates].sort((a,b)=>score(b.d,policy)-score(a.d,policy))[0];
  if(attrition&&stage<length&&stage%4!==0&&heroes.some(id=>r.hp[id]>0&&r.hp[id]<=2)&&rewardOptions(r).includes('recover')){pick={id:'recover'};recoveryClaims++;}
  if(apCandidates.length&&!AP_STONES[pick?.id])apDeclined++;
  let before=[...r.modifiers];assert.ok(chooseReward(r,pick?.id??'skip'));changed=acquired(before,r.modifiers,stage)||changed;
  if(i<length-1){
   const camps=campOptions(r);
   if(camps.length){
    const choices=camps.filter(o=>o.id!=='leave').map(o=>{const p=campPreview(r,o.id);return {id:o.id,p,d:delta(r.modifiers,p.modifiers)};});
    for(const x of choices){offered(x.d,stage);observeOffer(x.p.modifiers.filter(m=>!r.modifiers.includes(m)),stage,/^(buy|medic)-/.test(x.id)?'paid':'camp');}
    // One free activity only; do not pretend all paid and free offers can be combined.
    const free=choices.filter(x=>! /^(buy|medic)-/.test(x.id)&&x.p.modifiers.some(m=>!r.modifiers.includes(m))&&!x.d.lostActions.length&&!x.d.lostSets.length);
    let activity=policy==='general'?free[0]:[...free].sort((a,b)=>score(b.d,policy)-score(a.d,policy))[0];
    if(attrition){const rescue=choices.find(x=>x.id.startsWith('rescue')),rest=choices.find(x=>x.id.startsWith('rest'));if(rescue){activity=rescue;rescueClaims++;}else if(rest&&heroes.some(id=>r.hp[id]>0&&r.hp[id]<=3)){activity=rest;restClaims++;}}
    before=[...r.modifiers];assert.ok(chooseCamp(r,activity?.id??'leave'));campAcquisitions+=r.modifiers.filter(m=>!before.includes(m)).length;changed=acquired(before,r.modifiers,stage)||changed;
   }
   const routes=routeOptions(r);assert.ok(routes.length);assert.ok(enterNode(r,routes[(seed+i)%routes.length]));assert.ok(validExpedition(r));
  }
  if(changed){capabilityStages++;drought=0;}else if(stage<length){drought++;longestDrought=Math.max(longestDrought,drought);}
  if(!changed&&stageConditional>0)conditionalOnlyStages++;if(changed||stageConditional>0)expandedDrought=0;else if(stage<length){expandedDrought++;expandedLongest=Math.max(expandedLongest,expandedDrought);}
  if(stage<length){actualExposure+=activeUnlocks.size;usableExposure+=[...activeUnlocks.keys()].filter(a=>r.hp[a.split(':')[0]]>0).length;}
  // Compare the build at the beginning and end of the entire interbattle
  // sequence: a transient gain subsequently traded away is not a net gain.
  const net=delta(start,r.modifiers),conditional=conditionalDelta(start,r.modifiers);
  stageEvents.push({stage,changed,acquisitions:stageAcquisitions,unlocks:net.unlocks.length,economy:net.economy,range:net.range,damage:net.damage,sets:net.sets.length,conditional:conditional.length,lostActions:net.lostActions.length,lostSets:net.lostSets.length,capability:capability(net)+conditional.length>0});

 }
 assert.equal(r.status,'victory');
 for(const [offer,claim] of [['abilityOffer','ability'],['jobOffer','job']])if(first[claim]!==null)assert.ok(first[offer]!==null&&first[offer]<=first[claim]);
 for(const [action,from] of activeUnlocks)abilityIntervals.push({action,from,to:length});
 assert.equal(actualExposure,abilityIntervals.reduce((n,x)=>n+x.to-x.from,0));
 return {length,seed,policy,first,perHero,recoveryClaims,restClaims,rescueClaims,casualtyStages,injuredStages,usableExposure,apOffers,apClaims,firstAPOffer,firstAPClaim,apDeclined,conditionalGains,conditionalOnlyStages,expandedLongest,unresolved:[...unresolved],jobPaths:[...jobPaths.values()],setPaths:[...setPaths.values()].map(p=>({...p,remaining:STONE_SETS[p.id].requires.filter(m=>!r.modifiers.includes(m)).length})),actualExposure,jobBossOpportunities,firstBossJobOffer,unlocks,economy,range,damage,sets,jobs,unclassified,longestDrought,terminalUnlocks,abilityExposure,capabilityStages,campAcquisitions,finalBuild:[...r.modifiers].sort(),preFinalBuild,stageEvents};
}
test('E5A capability classification distinguishes unlocks, numeric changes and unresolved effects',()=>{
 assert.ok(delta([],['whirlwind']).unlocks.includes('v:cleave'));
 assert.ok(delta([],['edge']).damage>0);
 assert.equal(delta([],['edge']).unlocks.length,0);
 assert.ok(delta([],['pursuit']).unclassified.includes('pursuit'));
 assert.equal(delta(['stance'],['stance','guardian']).unlocks.length,0);
});
test('E5A build progression audit across lengths and acquisition policies',()=>{
 const rows=[];for(const length of [12,24,36])for(const policy of ['general','ability','specialize'])for(const seed of [7,17,43,79])rows.push(sample(length,seed,policy));
 const grouped=[];
 for(const length of [12,24,36])for(const policy of ['general','ability','specialize']){
  const g=rows.filter(r=>r.length===length&&r.policy===policy),timing={};
  for(const k of ['abilityOffer','ability','jobOffer','job','set']){const times=g.map(r=>r.first[k]).filter(x=>x!==null);timing[k]={observed:times.length,mean:mean(times)};}
  grouped.push({length,policy,timing,heroes:Object.fromEntries(heroes.map(id=>[id,{firstOffer:mean(g.map(r=>r.perHero[id].firstAbilityOffer).filter(x=>x!==null)),firstAbility:mean(g.map(r=>r.perHero[id].firstAbility).filter(x=>x!==null)),abilityObserved:g.filter(r=>r.perHero[id].firstAbility!==null).length,investment:mean(g.map(r=>r.perHero[id].investment))}])),...Object.fromEntries(['unlocks','economy','range','damage','sets','jobs','unclassified','longestDrought','terminalUnlocks','abilityExposure','actualExposure','jobBossOpportunities','firstBossJobOffer','capabilityStages','campAcquisitions'].map(k=>[k,mean(g.map(r=>r[k]))])),uniqueBuilds:new Set(g.map(r=>r.finalBuild.join('|'))).size});
 }
 console.log('S05_E5A '+JSON.stringify(grouped));
 cache.clear();
});

test('E5C experimental first boss Job reservation preserves offer count and hero coverage',()=>{
 for(const length of [12,24,36])for(const seed of Array.from({length:32},(_,i)=>i+1)){
  const r=newExpedition(seed,null,length);assert.equal(r.firstBossJob,1);delete r.firstBossJob;
  for(let i=0;i<4;i++){
   r.battle.outcome='victory';assert.ok(settleBattle(r));
   if(i===3)break;
   assert.ok(chooseReward(r,'skip'));if(campOptions(r).length)assert.ok(chooseCamp(r,'leave'));assert.ok(enterNode(r,routeOptions(r)[0]));
  }
  for(const hero of [null,'v','r','g']){
   const state=structuredClone(r);if(hero)state.hp[hero]=0;
   const baseline=rewardOptions(state);state.firstBossJob=1;const revised=rewardOptions(state);
   assert.equal(revised.length,baseline.length);assert.equal(new Set(revised).size,revised.length);
   assert.ok(revised.includes('skip')&&revised.includes('recover'));
   assert.ok(revised.some(id=>MODIFIERS[id]?.job));
   assert.ok(revised.filter(id=>MODIFIERS[id]).every(id=>state.hp[MODIFIERS[id].unit]>0));
   assert.deepEqual(revised.filter(id=>MODIFIERS[id]).map(id=>MODIFIERS[id].unit).sort(),baseline.filter(id=>MODIFIERS[id]).map(id=>MODIFIERS[id].unit).sort());
   assert.deepEqual(rewardOptions(state),revised);
   if(baseline.some(id=>MODIFIERS[id]?.job))assert.deepEqual(revised,baseline);
  }
  const job=rewardOptions({...r,firstBossJob:1}).find(id=>MODIFIERS[id]?.job);assert.ok(job);
  const selected={...structuredClone(r),firstBossJob:1};assert.ok(chooseReward(selected,job));assert.ok(selected.modifiers.includes(job));assert.ok(validExpedition(selected));
  const owned={...structuredClone(r),modifiers:[job]};assert.deepEqual(rewardOptions({...owned,firstBossJob:1}),rewardOptions(owned));
 }
});
test('E5C matched first boss specialization experiment',()=>{
 const rows=[];
 for(const length of [12,24,36])for(const policy of ['general','ability','specialize']){
  const pairs=[7,17,43,79].map(seed=>[sample(length,seed,policy),sample(length,seed,policy,true)]);
  const summarize=index=>{const g=pairs.map(p=>p[index]);return {firstBossJobOffer:mean(g.map(r=>r.firstBossJobOffer)),jobAcquired:g.filter(r=>r.first.job!==null).length,firstJob:mean(g.map(r=>r.first.job).filter(v=>v!==null)),unlocks:mean(g.map(r=>r.unlocks)),sets:mean(g.map(r=>r.sets)),actualExposure:mean(g.map(r=>r.actualExposure)),drought:mean(g.map(r=>r.longestDrought))};};
  assert.ok(pairs.every(p=>p[1].firstBossJobOffer));
  rows.push({length,policy,baseline:summarize(0),experiment:summarize(1)});
 }
 console.log('S05_E5C '+JSON.stringify(rows));cache.clear();
});

test('E5D explicit Job branches and set pacing diagnostic',()=>{
 const rows=[];
 for(const length of [12,24,36])for(const policy of ['general','ability','specialize']){
  const runs=[7,17,43,79].map(seed=>sample(length,seed,policy,true)),jobs=runs.flatMap(r=>r.jobPaths.map(p=>({...p,length}))),sets=runs.flatMap(r=>r.setPaths.map(p=>({...p,length})));
  for(const j of jobs){if(j.firstClaim!==null)assert.ok(j.firstOffer!==null&&j.acquired<=j.firstOffer&&j.firstOffer<=j.firstClaim);assert.ok(j.branches.every(id=>rootJob(id)===j.id));}
  for(const p of sets)if(p.completed!==null)assert.ok(p.completed>=p.started&&p.completed<=length);
  const offered=jobs.filter(j=>j.firstOffer!==null),claimed=jobs.filter(j=>j.firstClaim!==null),completed=sets.filter(p=>p.completed!==null);
  rows.push({length,policy,jobs:jobs.length,branchOffered:offered.length,branchClaimed:claimed.length,offerDelay:mean(offered.map(j=>j.firstOffer-j.acquired)),claimDelay:mean(claimed.map(j=>j.firstClaim-j.acquired)),branchExposure:mean(claimed.map(j=>length-j.firstClaim)),paidFirstOffers:offered.filter(j=>j.offerSource==='paid').length,setsStarted:sets.length,setsCompleted:completed.length,setDelay:mean(completed.map(p=>p.completed-p.started)),setExposure:mean(completed.map(p=>length-p.completed)),terminalSets:completed.filter(p=>p.completed===length).length,unfinishedNearSets:sets.filter(p=>p.completed===null&&p.remaining===1).length});
 }
 console.log('S05_E5D '+JSON.stringify(rows));cache.clear();
});

test('E5E reviewed conditional families and AP capacity contracts',()=>{
 for(const id of heroes){
  assert.equal(delta([],['tempo-'+id]).economy,1);
  assert.equal(delta([],['reserve-'+id]).economy,1);
 }
 assert.deepEqual(conditionalDelta([],['pursuit']),['lethalRefund']);
 assert.deepEqual(conditionalDelta(['pursuit'],['pursuit','frenzy']),[]);
 assert.deepEqual(conditionalDelta([],['faultstrike','followthrough','markedearth']).sort(),['displacedTargetCombo','loweredTargetCombo','shotTargetCombo'].sort());
 assert.deepEqual(conditionalDelta([],['edge']),[]);
 for(const ids of Object.values(conditionalFamilies))for(const id of ids)assert.ok(MODIFIERS[id]);
});
test('E5E action economy opportunity and conditional capability audit',()=>{
 const rows=[],unknown=new Map();
 for(const length of [12,24,36])for(const policy of ['general','ability','specialize','economy']){
  const g=[7,17,43,79].map(seed=>sample(length,seed,policy,true));
  for(const r of g){
   assert.equal(r.firstAPOffer,8);assert.equal(r.apOffers,2);assert.ok(r.apClaims<=1);
   if(policy==='economy')assert.equal(r.firstAPClaim,8);
   assert.ok(r.expandedLongest<=r.longestDrought);
   for(const [id,n] of r.unresolved)unknown.set(id,(unknown.get(id)??0)+n);
  }
  rows.push({length,policy,...Object.fromEntries(['apOffers','apClaims','apDeclined','conditionalGains','conditionalOnlyStages','longestDrought','expandedLongest'].map(k=>[k,mean(g.map(r=>r[k]))])),firstAPClaim:mean(g.map(r=>r.firstAPClaim).filter(x=>x!==null))});
 }
 console.log('S05_E5E '+JSON.stringify({rows,unresolved:[...unknown].sort((a,b)=>b[1]-a[1])}));cache.clear();
});

test('E5F progression concentration and interbattle drought diagnostic',()=>{
 const rows=[];
 for(const length of [12,24,36])for(const policy of ['general','ability','specialize','economy']){
  const runs=[7,17,43,79].map(seed=>sample(length,seed,policy,true));
  const summaries=runs.map(r=>{
   // Terminal rewards can affect collections, but not subsequent combat.
   const playable=r.stageEvents.filter(e=>e.stage<length);
   let longest=0,current=0,opportunityStages=0;
   for(const e of playable){if(e.capability){opportunityStages++;current=0;}else{current++;longest=Math.max(longest,current);}}
   const unlockTotal=playable.reduce((n,e)=>n+e.unlocks,0);
   const bossUnlocks=playable.filter(e=>e.stage%4===0).reduce((n,e)=>n+e.unlocks,0);
   const bossStages=playable.filter(e=>e.stage%4===0).length;
   const third=t=>playable.filter(e=>Math.floor(3*(e.stage-1)/length)===t);
   const phaseRates=[0,1,2].map(t=>{const a=third(t);return a.filter(e=>e.capability).length/a.length;});
   assert.equal(playable.length,length-1);assert.ok(longest<=length-1);
   return {longest,opportunityStages,unlockTotal,bossUnlocks,bossStages,phaseRates,multiUnlock:playable.filter(e=>e.unlocks>=2).length,maxUnlocks:Math.max(...playable.map(e=>e.unlocks)),multiAcquisitions:playable.filter(e=>e.acquisitions>=2).length,netLossStages:playable.filter(e=>e.lostActions||e.lostSets).length,terminalUnlocks:r.stageEvents.at(-1).unlocks};
  });
  const sum=k=>summaries.reduce((n,r)=>n+r[k],0);
  rows.push({length,policy,...Object.fromEntries(['longest','opportunityStages','multiUnlock','maxUnlocks','multiAcquisitions','netLossStages','terminalUnlocks'].map(k=>[k,mean(summaries.map(r=>r[k]))])),worstDrought:Math.max(...summaries.map(r=>r.longest)),phaseRates:[0,1,2].map(i=>mean(summaries.map(r=>r.phaseRates[i]))),bossUnlockShare:sum('unlockTotal')?Math.round(1000*sum('bossUnlocks')/sum('unlockTotal'))/10:null,bossStageShare:Math.round(1000*sum('bossStages')/(runs.length*(length-1)))/10});
 }
 console.log('S05_E5F '+JSON.stringify(rows));cache.clear();
});

// Compare functional signatures rather than merely counting distinct Stone lists.
// These signatures capture the reviewed dimensions, not every conditional effect.
function buildSignature(mods){
 const x=snapshot(mods);
 return {actions:heroes.flatMap(id=>Object.keys(x.heroes[id].actions).map(a=>id+':'+a)).sort(),
  capabilities:heroes.flatMap(id=>{const h=x.heroes[id];return [id+':ap:'+h.ap,id+':reserve:'+h.reserve,...Object.entries(h.actions).map(([a,v])=>id+':'+a+':'+JSON.stringify(v))];}).sort(),
  conditional:conditionalKeys(mods).sort(),sets:[...x.sets].sort(),jobs:mods.filter(id=>MODIFIERS[id]?.job).sort()};
}
function jaccard(a,b){const x=new Set(a),y=new Set(b),union=new Set([...x,...y]);return union.size? [...x].filter(k=>y.has(k)).length/union.size:1;}
function functionalTokens(sig){return [...sig.capabilities,...sig.conditional.map(k=>'effect:'+k),...sig.sets.map(k=>'set:'+k)];}
test('E5G build diversity signature contracts',()=>{
 assert.equal(jaccard([],[]),1);assert.equal(jaccard(['a'],['b']),0);
 assert.deepEqual(buildSignature(['edge','sight']),buildSignature(['sight','edge']));
 assert.notDeepEqual(buildSignature([]).capabilities,buildSignature(['tempo-v']).capabilities);
 assert.deepEqual(buildSignature(['pursuit']).actions,buildSignature(['frenzy']).actions);
 assert.deepEqual(buildSignature(['pursuit']).conditional,buildSignature(['frenzy']).conditional);
 assert.notDeepEqual(buildSignature([]).conditional,buildSignature(['pursuit']).conditional);
});
test('E5G build diversity diagnostic across acquisition policies and seeds',()=>{
 const rows=[];
 for(const length of [12,24,36]){
  const runs=['general','ability','specialize','economy'].flatMap(policy=>[7,17,43,79].map(seed=>sample(length,seed,policy,true)));
  const signed=runs.map(r=>({...r,sig:buildSignature(r.finalBuild)}));
  for(const policy of ['general','ability','specialize','economy']){
   const g=signed.filter(r=>r.policy===policy),pairs=g.flatMap((a,i)=>g.slice(i+1).map(b=>[a,b]));
   const sameSeed=g.flatMap(a=>signed.filter(b=>b.seed===a.seed&&b.policy!==a.policy).map(b=>[a,b]));
   const unique=fn=>new Set(g.map(fn)).size;
   rows.push({length,policy,uniqueStoneLists:unique(r=>r.finalBuild.join('|')),uniqueActionSets:unique(r=>r.sig.actions.join('|')),uniqueFunctionalSignatures:unique(r=>JSON.stringify(functionalTokens(r.sig))),withinPolicyStoneSimilarity:mean(pairs.map(([a,b])=>jaccard(a.finalBuild,b.finalBuild))),withinPolicyActionSimilarity:mean(pairs.map(([a,b])=>jaccard(a.sig.actions,b.sig.actions))),withinPolicyFunctionalSimilarity:mean(pairs.map(([a,b])=>jaccard(functionalTokens(a.sig),functionalTokens(b.sig)))),sameSeedCrossPolicyFunctionalSimilarity:mean(sameSeed.map(([a,b])=>jaccard(functionalTokens(a.sig),functionalTokens(b.sig)))),jobSignatures:unique(r=>r.sig.jobs.join('|'))});
  }
 }
 console.log('S05_E5G '+JSON.stringify(rows));cache.clear();
});

test('E5G2 acquired-only playable build diversity excludes shared base and terminal rewards',()=>{
 const base=buildSignature([]),baseActions=new Set(base.actions),baseTokens=new Set(functionalTokens(base));
 const earned=mods=>{const sig=buildSignature(mods);return {actions:sig.actions.filter(a=>!baseActions.has(a)),tokens:functionalTokens(sig).filter(a=>!baseTokens.has(a))};};
 assert.deepEqual(earned([]),{actions:[],tokens:[]});
 assert.deepEqual(earned(['tempo-v']).actions,[]);
 assert.ok(earned(['tempo-v']).tokens.includes('v:ap:3'));
 const rows=[];
 for(const length of [12,24,36])for(const policy of ['general','ability','specialize','economy']){
  const g=[7,17,43,79].map(seed=>sample(length,seed,policy,true));
  const pairs=g.flatMap((a,i)=>g.slice(i+1).map(b=>[a,b]));
  const signed=g.map(r=>earned(r.preFinalBuild));
  const similarities=fn=>mean(pairs.map(([a,b])=>fn(a,b)));
  rows.push({length,policy,uniquePlayableSignatures:new Set(signed.map(x=>JSON.stringify(x))).size,
   playableAcquiredActionSimilarity:similarities((a,b)=>jaccard(earned(a.preFinalBuild).actions,earned(b.preFinalBuild).actions)),
   playableAcquiredFunctionalSimilarity:similarities((a,b)=>jaccard(earned(a.preFinalBuild).tokens,earned(b.preFinalBuild).tokens)),
   terminalAcquiredFunctionalSimilarity:similarities((a,b)=>jaccard(earned(a.finalBuild).tokens,earned(b.finalBuild).tokens)),
   acquiredActions:mean(signed.map(x=>x.actions.length)),
   terminalOnlyDistinctions:g.filter(r=>JSON.stringify(earned(r.preFinalBuild))!==JSON.stringify(earned(r.finalBuild))).length});
 }
 console.log('S05_E5G2 '+JSON.stringify(rows));cache.clear();
});

test('E5H matched attrition and survival-priority progression diagnostic',()=>{
 const rows=[];
 for(const length of [12,24,36])for(const policy of ['general','specialize']){
  const pairs=[7,17,43,79].map(seed=>[sample(length,seed,policy,true),sample(length,seed,policy,true,true)]);
  for(const [a,b] of pairs){assert.equal(a.actualExposure,a.usableExposure);assert.ok(b.usableExposure<=b.actualExposure);assert.ok(b.casualtyStages>0);assert.ok(b.injuredStages>0);}
  const summary=i=>{const g=pairs.map(p=>p[i]);return {...Object.fromEntries(['recoveryClaims','restClaims','rescueClaims','casualtyStages','injuredStages','unlocks','sets','jobs','actualExposure','usableExposure','expandedLongest'].map(k=>[k,mean(g.map(r=>r[k]))])),worstDrought:Math.max(...g.map(r=>r.expandedLongest)),firstBossJobOffer:mean(g.map(r=>r.firstBossJobOffer)),firstJob:mean(g.map(r=>r.first.job).filter(x=>x!==null))};};
  rows.push({length,policy,baseline:summary(0),attrition:summary(1)});
 }
 console.log('S05_E5H '+JSON.stringify(rows));cache.clear();
});

test('E5I2 recovery availability and casualty timing across expedition lengths',()=>{
 const rows=[];
 for(const length of [12,24,36])for(const lossStage of [1,2,3])for(const hero of heroes){
  const r=newExpedition(17,null,length),trace=[];delete r.classicRecoveryCamp;
  for(let stage=1;stage<=4;stage++){
   if(stage===lossStage)r.battle.units.find(u=>u.id===hero).hp=0;
   r.battle.outcome='victory';assert.ok(settleBattle(r));
   const before=r.hp[hero];assert.ok(chooseReward(r,'skip'));
   const afterReward=r.hp[hero],offers=campOptions(r),rescue=offers.some(o=>o.id==='rescue-'+hero);
   if(stage===lossStage){assert.equal(before,0);assert.equal(afterReward,0);assert.equal(rescue,length>=24);}
   if(stage===4){assert.equal(afterReward,length===12?Math.ceil(full[hero]/2):full[hero]);assert.equal(offers.length,0);}
   if(offers.length)assert.ok(chooseCamp(r,rescue?'rescue-'+hero:'leave'));
   const afterCamp=r.hp[hero];if(stage===lossStage&&length>=24)assert.equal(afterCamp,Math.ceil(full[hero]/2));
   trace.push({stage,before,afterReward,rescue,afterCamp});
   assert.ok(enterNode(r,routeOptions(r)[0]));assert.ok(validExpedition(r));
  }
  rows.push({length,lossStage,hero,absentEncounters:trace.filter(x=>x.stage<4&&x.afterCamp===0).length,trace});
 }
 console.log('S05_E5I2 '+JSON.stringify(rows));
});

test('E5I3 historical V14 Classic recovery-only camp contracts',()=>{
 for(const hero of heroes)for(const lossStage of [1,2,3]){
  const r=newExpedition(17,null,12);r.layoutVersion=14;assert.equal(r.classicRecoveryCamp,1);
  for(let stage=1;stage<=4;stage++){
   if(stage===lossStage)r.battle.units.find(u=>u.id===hero).hp=0;
   r.battle.outcome='victory';assert.ok(settleBattle(r));assert.ok(chooseReward(r,'skip'));
   const offers=campOptions(r);assert.ok(offers.every(o=>/^(rescue-|rest-|leave$)/.test(o.id)));
   if(stage===lossStage){
    assert.ok(offers.some(o=>o.id==='rescue-'+hero));
    const mods=[...r.modifiers],salvage=r.salvage;
    assert.ok(!enterNode(r,routeOptions(r)[0]));
    assert.ok(chooseCamp(r,'rescue-'+hero));assert.equal(r.hp[hero],Math.ceil(full[hero]/2));
    assert.deepEqual(r.modifiers,mods);assert.equal(r.salvage,salvage);assert.equal(campOptions(r).length,0);
    assert.equal(chooseCamp(r,'rescue-'+hero),false);
   }else if(offers.length)assert.ok(chooseCamp(r,'leave'));
   if(stage===4)assert.equal(offers.length,0);
   assert.ok(enterNode(r,routeOptions(r)[0]));assert.ok(validExpedition(r));
  }
 }
 const healthy=newExpedition(17,null,12);healthy.layoutVersion=14;healthy.classicRecoveryCamp=1;healthy.battle.outcome='victory';assert.ok(settleBattle(healthy));assert.ok(chooseReward(healthy,'skip'));assert.equal(campOptions(healthy).length,0);
 const ordinary=newExpedition(17,null,12);assert.equal(ordinary.classicRecoveryCamp,1);for(const length of [24,36])assert.equal(newExpedition(17,null,length).classicRecoveryCamp,undefined);
});
test('E5I3 matched Classic recovery opportunity experiment',()=>{
 const rows=[];
 for(const policy of ['general','specialize']){
  const pairs=[7,17,43,79,101,211,307,401].map(seed=>[sample(12,seed,policy,true,true),sample(12,seed,policy,true,true,true)]);
  for(const [a,b] of pairs){assert.equal(a.rescueClaims,0);assert.ok(b.rescueClaims>0);assert.equal(b.usableExposure,b.actualExposure);}
  const summary=i=>Object.fromEntries(['rescueClaims','restClaims','recoveryClaims','casualtyStages','unlocks','sets','jobs','actualExposure','usableExposure','expandedLongest'].map(k=>[k,mean(pairs.map(p=>p[i][k]))]));
  rows.push({policy,baseline:summary(0),experiment:summary(1)});
 }
 console.log('S05_E5I3 '+JSON.stringify(rows));cache.clear();
});

test('E5I4 Classic recovery camp presentation and checkpoint round trip',async()=>{
 const {expeditionCheckpoint}=await import('../hex-expedition.mjs');
 const {campGroups,campCardData,departEmptyCamp}=await import('../hex-camp-presentation.mjs');
 const r=newExpedition(17,null,12);r.classicRecoveryCamp=1;
 r.battle.units.find(u=>u.id==='v').hp=0;
 r.battle.units.find(u=>u.id==='r').hp=1;
 r.battle.outcome='victory';assert.ok(settleBattle(r));assert.ok(chooseReward(r,'skip'));
 const restored=JSON.parse(JSON.stringify(expeditionCheckpoint(r)));
 assert.ok(validExpedition(restored));assert.equal(restored.classicRecoveryCamp,1);
 assert.deepEqual(campOptions(restored),campOptions(r));
 assert.deepEqual(campGroups(restored).map(g=>g.id),['hearth','departure']);
 assert.equal(departEmptyCamp(restored),false);
 const rescue=campCardData(restored,'rescue-v'),treat=campCardData(restored,'rest-r');
 assert.deepEqual(rescue.health.map(h=>[h.id,h.before,h.after]),[['v',0,6]]);
 assert.deepEqual(treat.health.map(h=>[h.id,h.before,h.after]),[['r',4,8]]);
 for(const card of [rescue,treat]){assert.deepEqual(card.gained,[]);assert.deepEqual(card.lost,[]);assert.equal(card.salvage.before,card.salvage.after);}
 const legacy=structuredClone(restored);delete legacy.classicRecoveryCamp;assert.ok(validExpedition(legacy));assert.deepEqual(campOptions(legacy),[]);
 const declined=structuredClone(restored);assert.ok(chooseCamp(declined,'leave'));assert.equal(declined.hp.v,0);assert.deepEqual(campOptions(declined),[]);
 const treated=structuredClone(restored);assert.ok(chooseCamp(treated,'rest-r'));assert.equal(treated.hp.r,8);assert.equal(treated.hp.v,0);assert.deepEqual(campOptions(treated),[]);
 assert.ok(chooseCamp(restored,'rescue-v'));const resumed=JSON.parse(JSON.stringify(expeditionCheckpoint(restored)));
 assert.ok(validExpedition(resumed));assert.equal(resumed.hp.v,6);assert.deepEqual(campOptions(resumed),[]);assert.equal(chooseCamp(resumed,'rescue-v'),false);
 assert.ok(enterNode(resumed,routeOptions(resumed)[0]));assert.ok(validExpedition(resumed));
});
