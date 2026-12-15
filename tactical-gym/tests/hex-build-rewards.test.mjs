import test from 'node:test';import assert from 'node:assert/strict';import {buildAwareOffers,eligibleBuildReward,setAffinity} from '../hex-build-rewards.mjs';import {newExpedition,rewardOptions,chooseReward,settleBattle} from '../hex-expedition.mjs';
test('set-aware offer replaces at most one same-hero slot and respects rarity',()=>{const r=newExpedition(17,'lancer',36);r.status='reward';r.stage=5;r.modifiers=['lancer','longlance'];const offers=['recover','edge','sight','reach','skip'];const result=buildAwareOffers(r,offers);assert.equal(result.length,offers.length);assert.equal(result[1],eligibleBuildReward(r,'piercinglance')?'piercinglance':'edge');r.stage=7;const next=buildAwareOffers(r,offers);assert.equal(next[1],'piercinglance');assert.equal(next[2],'sight');assert.equal(next[3],'reach');assert.equal(setAffinity('piercinglance',r.modifiers),100);delete r.buildRewards;assert.deepEqual(buildAwareOffers(r,offers),offers);});
test('new classic reward contract accepts its own offers and settles once',()=>{const r=newExpedition(17,'lancer',12);r.battle.outcome='victory';assert.ok(settleBattle(r));const offer=rewardOptions(r).find(id=>id!=='recover'&&id!=='skip');assert.ok(chooseReward(r,offer));assert.ok(r.modifiers.includes(offer));assert.equal(r.rewards.length,1);assert.equal(chooseReward(r,offer),false);});

import {MODIFIERS,STONE_SETS,activeStoneSets,AP_STONES} from '../hex-combat.mjs';
import {campOptions,chooseCamp,routeOptions,enterNode} from '../hex-expedition.mjs';
// Synthetic victory paths isolate reward accessibility from combat skill.
function studyBuild(seed,length,target,aware){
 const set=STONE_SETS[target],job=set.requires.find(id=>MODIFIERS[id]?.job)??null;
 const r=newExpedition(seed,job,length);if(!aware)delete r.buildRewards;
 const seen=new Set(),first={},selected=[],missing=()=>set.requires.filter(id=>!r.modifiers.includes(id));let completion=0;
 for(let i=0;i<length;i++){
  r.battle.outcome='victory';assert.ok(settleBattle(r));
  const offers=rewardOptions(r);assert.deepEqual(offers,rewardOptions(r));assert.equal(new Set(offers).size,offers.length);
  for(const id of offers){seen.add(id);first[id]??=i+1;}
  const priority=offers.find(id=>missing().includes(id))??offers.find(id=>missing().some(k=>MODIFIERS[k]?.requires===id))??offers.find(id=>MODIFIERS[id]&&!MODIFIERS[id].curse&&setAffinity(id,r.modifiers)>0)??offers.find(id=>MODIFIERS[id]&&!MODIFIERS[id].curse)??'skip';
  assert.ok(chooseReward(r,priority));selected.push(priority);
  if(!completion&&activeStoneSets(r.modifiers).includes(target))completion=i+1;
  if(r.status==='victory')break;
  const camps=campOptions(r);if(camps.length)assert.ok(chooseCamp(r,'leave'));
  const routes=routeOptions(r);assert.ok(routes.length);assert.ok(enterNode(r,routes[(seed+i)%routes.length]));
 }
 return {target,seed,length,aware,completion,missing:missing(),offered:set.requires.filter(id=>seen.has(id)),first:Object.fromEntries(set.requires.filter(id=>first[id]).map(id=>[id,first[id]])),selected:selected.filter(id=>set.requires.includes(id))};
}
test('matched set pursuit measures accessibility across expedition lengths',()=>{
 const rows=[];
 for(const target of Object.keys(STONE_SETS))for(const length of [12,24,36])for(const seed of [1,43,211])for(const aware of [false,true])rows.push(studyBuild(seed,length,target,aware));
 assert.equal(rows.length,21*3*3*2);
 // Keep each log line below runner truncation limits; preserve the full comparison.
 for(const target of Object.keys(STONE_SETS)){
  const sample=rows.filter(r=>r.target===target);
  const groups=[];
  for(const length of [12,24,36])for(const aware of [false,true]){
   const group=sample.filter(r=>r.length===length&&r.aware===aware),wins=group.filter(r=>r.completion),missing={};
   for(const row of group)for(const id of row.missing)missing[id]=(missing[id]??0)+1;
   groups.push({length,aware,n:group.length,completed:wins.length,completionStages:wins.map(r=>r.completion),remainingBattles:wins.map(r=>length-r.completion),missing});
  }
  console.log('HEX134_SET '+JSON.stringify({target,groups}));
 }
 for(const length of [12,24,36])for(const aware of [false,true]){
  const group=rows.filter(r=>r.length===length&&r.aware===aware),wins=group.filter(r=>r.completion);
  console.log('HEX134_TOTAL '+JSON.stringify({length,aware,n:group.length,completed:wins.length,usable:wins.filter(r=>r.completion<length).length,remaining:wins.reduce((n,r)=>n+length-r.completion,0)}));
 }
});


// Hex-139B: matched seeded routes, no combat skill or reward-selection confound.
import {routePreview,objectiveEligible} from '../hex-expedition.mjs';
import {encounterState,ENCOUNTERS} from '../hex-encounters.mjs';
const routeKindCache=new Map();
function routeKind(id){if(!routeKindCache.has(id))routeKindCache.set(id,encounterState(id).objective?.kind??'elimination');return routeKindCache.get(id);}
function studyRouteVariety(seed,length,variety,policy){
 const r=newExpedition(seed,null,length);if(!variety){delete r.routeVariety;delete r.classicVariety;delete r.routeFreshness;}
 const visited=new Set([r.node]),offered=new Set(),missions=[],missionKinds={},conditions={},bosses=new Set();
 let repeats=0,adjacentMissionRepeats=0,recentMissionRepeats=0,missionOffers=0,missionKindTotal=0,choiceStages=0,choiceTotal=0,narrowChoices=0;
 for(let i=0;i<length;i++){
  r.battle.outcome='victory';assert.ok(settleBattle(r));assert.ok(chooseReward(r,'skip'));
  if(i===length-1){assert.equal(r.status,'victory');break;}
  if(campOptions(r).length)assert.ok(chooseCamp(r,'leave'));
  const next=i+1,offers=routeOptions(r);
  assert.ok(offers.length,'Empty route: '+seed+'/'+length+'/'+next);
  assert.deepEqual(routeOptions(r),offers);assert.equal(new Set(offers).size,offers.length);
  for(const id of offers){offered.add(id);assert.ok(objectiveEligible(id,r.hp));}
  if(next%4!==3){choiceStages++;choiceTotal+=offers.length;if(offers.length<3)narrowChoices++;}
  const id=offers[policy==='first'?0:(seed+next)%offers.length],preview=routePreview(r,id);
  assert.ok(preview);assert.equal(preview.stage,next);
  if(next%4===1){
   const kind=routeKind(id);missionOffers++;missionKindTotal+=new Set(offers.map(routeKind)).size;
   if(missions.at(-1)===kind)adjacentMissionRepeats++;
   if(missions.slice(-2).includes(kind))recentMissionRepeats++;
   missions.push(kind);missionKinds[kind]=(missionKinds[kind]??0)+1;
  }
  if(next%4===3)bosses.add(id);
  if(visited.has(id))repeats++;visited.add(id);
  const condition=preview.condition??'none';conditions[condition]=(conditions[condition]??0)+1;
  assert.ok(enterNode(r,id));assert.equal(r.battle.encounter,id);assert.equal(r.condition??null,preview.condition??null);
 }
 assert.equal(r.history.length,length);
 return {seed,length,variety,policy,repeats,adjacentMissionRepeats,recentMissionRepeats,missionOffers,missionKindTotal,choiceStages,choiceTotal,narrowChoices,missionKinds,conditions,offered:[...offered],visited:[...visited],bosses:[...bosses]};
}
test('matched expedition route variety and condition exposure across lengths',()=>{
 const rows=[];
 for(const length of [12,24,36])for(const seed of [1,7,17,29,43,61,83,107,149,211,307,509])for(const variety of [false,true])for(const policy of ['first','rotate'])rows.push(studyRouteVariety(seed,length,variety,policy));
 assert.equal(rows.length,144);
 const sum=(group,key)=>group.reduce((n,r)=>n+r[key],0);
 const histogram=(group,key)=>{const out={};for(const r of group)for(const [k,v] of Object.entries(r[key]))out[k]=(out[k]??0)+v;return out;};
 const coverage=(group,key)=>new Set(group.flatMap(r=>r[key])).size;
 for(const length of [12,24,36])for(const policy of ['first','rotate'])for(const variety of [false,true]){
  const g=rows.filter(r=>r.length===length&&r.policy===policy&&r.variety===variety);
  console.log('HEX139_VARIETY '+JSON.stringify({length,policy,variety,n:g.length,repeats:sum(g,'repeats'),adjacentMissionRepeats:sum(g,'adjacentMissionRepeats'),recentMissionRepeats:sum(g,'recentMissionRepeats'),missionOffers:sum(g,'missionOffers'),missionKindTotal:sum(g,'missionKindTotal'),choiceStages:sum(g,'choiceStages'),choiceTotal:sum(g,'choiceTotal'),narrowChoices:sum(g,'narrowChoices'),offeredCoverage:coverage(g,'offered'),playedCoverage:coverage(g,'visited'),bossCoverage:coverage(g,'bosses'),missionKinds:histogram(g,'missionKinds'),conditions:histogram(g,'conditions')}));
 }
 // Classic variety changes mission ordering only; preserves route counts and boss coverage.
 for(const a of rows.filter(r=>r.length===12&&!r.variety)){const b=rows.find(r=>r.length===12&&r.variety&&r.seed===a.seed&&r.policy===a.policy);assert.equal(a.choiceTotal,b.choiceTotal);assert.equal(a.missionKindTotal,b.missionKindTotal);if(a.policy==='first')assert.equal(b.recentMissionRepeats,0);}
});

 
// Boss encounter diagnostic: bounded deterministic combat, not forced victories.
// The policies intentionally differ in target priority and environmental awareness.
import {alive,unit,unitActions,targets,act,checkpoint,beginEnemy,enemyAction,distance,facing,orient,actionSpec} from '../hex-combat.mjs';
const bossStudyIds=['miresovereign','drownedcolossus','fallenarchitect','oathkeeper','rustwarden','titan'];
function bossStudy(id,health,policy,mods=[],trackPacing=false){
 const s=encounterState(id,health,mods),counts={},hazards={},blocked={},procs={},waits={},trace=[],initial=alive(s).filter(u=>u.team==='player').reduce((n,u)=>n+u.hp,0);
 const heroes=state=>alive(state).filter(u=>u.team==='player'),enemies=state=>alive(state).filter(u=>u.team==='enemy'),sum=xs=>xs.reduce((n,u)=>n+u.hp,0);
 function record(events){for(const e of events){if((policy==='specialized'||policy==='full'||(policy==='climbAware'||policy==='riskAware'))&&e.type==='action'&&unit(s,e.id)?.team==='player'){const key='player:'+e.action;counts[key]=(counts[key]??0)+1;}if(e.type==='action'&&unit(s,e.id)?.team==='enemy'){const key=(unit(s,e.id).role??unit(s,e.id).kind)+':'+e.action;counts[key]=(counts[key]??0)+1;}if(['fall','collision','edge'].includes(e.type)){const key=(unit(s,e.id)?.team??'unknown')+':'+e.type;hazards[key]=(hazards[key]??0)+1;}if(e.type==='damage')for(const b of e.breakdown??[]){if(b.amount<0&&['Mire armor','Architect armor','Oathbound protection','Brace'].includes(b.label))blocked[b.label]=(blocked[b.label]??0)-b.amount;if(b.amount>0&&['Fault Strike','Follow Through','Earth Shot','High Ground'].includes(b.label))procs[b.label]=(procs[b.label]??0)+b.amount;}}}
 function evaluate(next,actor,action,target){
  const old=unit(s,actor),u=unit(next,actor),foes=enemies(next),before=enemies(s);
  const dealt=sum(before)-sum(foes),lost=sum(heroes(s))-sum(heroes(next)),kills=before.length-foes.length;
  let value=dealt*4+kills*12-lost*8-actionSpec(s,actor,action).cost*.15;
  if(next.outcome==='victory')return 10000;if(next.outcome==='defeat')return -10000;
  const specialized=policy==='specialized'||policy==='full'||(policy==='climbAware'||policy==='riskAware');
  const dist=(state,v)=>Math.min(8,...enemies(state).map(w=>distance(state,v.pos,w.pos)));
  if(['move','reposition'].includes(action)||(specialized&&['leap','lunge','dash'].includes(action)&&old.pos!==u.pos)||((policy==='climbAware'||policy==='riskAware')&&action==='climb')){
   value+=(dist(s,old)-dist(next,u))*1.15;
   if(policy==='counterplay'||policy==='specialized'||policy==='full'||(policy==='climbAware'||policy==='riskAware')){
    value+=(next.tiles[u.pos].h-s.tiles[old.pos].h)*.65;
    if(next.tiles[u.pos].surface==='mud')value-=.8;
    for(const w of foes.filter(w=>w.role==='drownedcolossus'))if(distance(next,w.pos,u.pos)===1)value-=1;
   }
  }
  if(policy==='counterplay'||policy==='specialized'||policy==='full'||(policy==='climbAware'||policy==='riskAware')){
   const mender=before.find(w=>w.kind==='medic');
   if(mender&&before.some(w=>w.role==='oathkeeper'))value+=(mender.hp-unit(next,mender.id).hp)*2;
   const boss=before.find(w=>w.role==='miresovereign'||w.role==='fallenarchitect');
   if(boss){const v=unit(next,boss.id);if(v.hp>0){if(boss.role==='miresovereign'&&s.tiles[boss.pos].surface==='mud'&&next.tiles[v.pos].surface!=='mud')value+=3;if(boss.role==='fallenarchitect')value+=(s.tiles[boss.pos].h-next.tiles[v.pos].h)*1.6;}}
  }
  if((policy==='climbAware'||policy==='riskAware')&&old.kind==='geomancer'&&heroes(s).length===1){
   // Probe future attack availability with a replenished AP budget, not free actions in live combat.
   const laneCount=state=>{const probe=checkpoint(state),g=unit(probe,actor);g.ap=g.baseAP??2;return targets(probe,actor,'pebble').length;};
   value+=(laneCount(next)-laneCount(s))*3;
  }
  if(policy==='riskAware'&&old.pos!==u.pos){
   // Compare the same enemy phase after each candidate position. This is
   // diagnostic lookahead only; no enemy action mutates the live battle.
   const exposure=state=>{
    const probe=checkpoint(state),hp=sum(heroes(probe));
    if(!beginEnemy(probe))return 0;
    for(let i=0;i<32&&probe.phase==='enemy'&&!probe.outcome;i++)enemyAction(probe);
    return hp-sum(heroes(probe));
   };
   value-=(exposure(next)-exposure(s))*3;
  }
  return value;
 }
 const pacing={rounds:[],firstDamage:null,lastEnemy:null};
 function roundRecord(){
  let row=pacing.rounds.at(-1);
  if(!row||row.round!==s.round){
   row={round:s.round,playerAP:sumAP(heroes(s)),playerActions:0,playerSpent:0,unusedAP:0,unusedByHero:{},actionsByHero:{},movement:0,terrain:0,damage:0,healing:0,enemyActions:0,enemyWaits:0,enemyDamage:0,enemiesAtStart:enemies(s).length};
   pacing.rounds.push(row);
  }
  return row;
 }
 function sumAP(units){return units.reduce((n,u)=>n+u.ap,0);}
 let steps=0;
 while(!s.outcome&&s.round<=12&&steps<160){
  const pace=trackPacing?roundRecord():null;
  if(s.phase==='enemy'){const beforeHP=sum(heroes(s));s.events=[];const result=enemyAction(s);record(s.events);
   if(pace&&result){if(result.action==='wait')pace.enemyWaits++;else pace.enemyActions++;pace.enemyDamage+=Math.max(0,beforeHP-sum(heroes(s)));}
if(result?.action==='wait'){const w=unit(s,result.id);waits[w.role??w.kind]=(waits[w.role??w.kind]??0)+1;if(id==='titan')trace.push({round:s.round,id:w.id,pos:s.coordinates[w.pos],height:s.tiles[w.pos].h,heroes:heroes(s).map(v=>({id:v.id,pos:s.coordinates[v.pos],height:s.tiles[v.pos].h,hp:v.hp}))});}steps++;continue;}
  let best=null;
  for(const u of heroes(s))for(const a of unitActions(s,u.id)){
   if(policy!=='specialized'&&policy!=='full'&&policy!=='climbAware'&&policy!=='riskAware'&&!['move','reposition','strike','shoot','shove','raise','lower'].includes(a))continue;
   if(policy==='specialized'&&!['move','reposition','strike','shoot','shove','raise','lower','lunge','riposte','volley','leap','pinning','rune','pebble','excavate','cleave','snipe','dash','bulwark','fieldaid','siphon','pulse'].includes(a))continue;
   for(const target of targets(s,u.id,a)){
    const next=checkpoint(s);next.events=[];if(!act(next,u.id,a,target).ok)continue;
    const score=evaluate(next,u.id,a,target);
    if(!best||score>best.score)best={id:u.id,a,target,score};
   }
  }
  s.events=[];
  if(best&&best.score>.05){const cost=actionSpec(s,best.id,best.a).cost,beforeEnemy=sum(enemies(s)),beforeHero=sum(heroes(s));assert.ok(act(s,best.id,best.a,best.target).ok);record(s.events);if(pace){pace.playerActions++;pace.playerSpent+=cost;pace.actionsByHero[best.id]=(pace.actionsByHero[best.id]??0)+1;if(['move','reposition','leap','dash','climb'].includes(best.a))pace.movement++;if(['raise','lower','excavate','terraform','bog'].includes(best.a))pace.terrain++;const dealt=Math.max(0,beforeEnemy-sum(enemies(s)));pace.damage+=dealt;pace.healing+=Math.max(0,sum(heroes(s))-beforeHero);if(dealt&&pacing.firstDamage===null)pacing.firstDamage=s.round;if(enemies(s).length===1&&pacing.lastEnemy===null)pacing.lastEnemy=s.round;}}
  else {if(pace){pace.unusedAP=sumAP(heroes(s));pace.unusedByHero=Object.fromEntries(heroes(s).map(u=>[u.id,u.ap]));}if(policy==='counterplay'||policy==='specialized'||policy==='full'||(policy==='climbAware'||policy==='riskAware'))for(const u of heroes(s)){const w=enemies(s).sort((a,b)=>distance(s,u.pos,a.pos)-distance(s,u.pos,b.pos))[0];if(w)orient(s,u.id,facing(s,u.pos,w.pos));}assert.ok(beginEnemy(s));}
  steps++;
 }
 return {id,health,policy,mods,outcome:s.outcome??'timeout',round:s.round,steps,initial,remaining:sum(heroes(s)),survivors:heroes(s).length,enemyRemaining:sum(enemies(s)),counts,hazards,blocked,procs,waits,trace,...(trackPacing?{pacing}:{}),...(policy==='riskAware'&&s.outcome===null?{stalledState:checkpoint(s)}:{})};
}
test('boss combat diagnostic compares pressure and counterplay with bounded deterministic policies',()=>{
 for(const id of bossStudyIds)for(const health of [{v:12,r:8,g:9},{v:9,r:6,g:7},{v:6,r:4,g:5}])for(const policy of ['pressure','counterplay']){
  const row=bossStudy(id,health,policy);assert.ok(row.steps<=160);assert.ok(row.remaining>=0&&row.remaining<=29);console.log('HEX_BOSS_STUDY '+JSON.stringify(row));
 }
});

test('boss study compares representative three-stone builds with baseline attrition',()=>{
 const builds={reach:['edge','sight','reach'],terrain:['faultstrike','highground','tremor'],coordination:['faultstrike','followthrough','markedearth']};
 for(const [build,mods] of Object.entries(builds)){
  for(const id of mods){assert.ok(MODIFIERS[id],id);assert.ok(!MODIFIERS[id].requires,'Missing prerequisite for '+id);}assert.equal(new Set(mods.map(id=>MODIFIERS[id].unit)).size,3,'Expected one stone per hero');
  for(const id of bossStudyIds)for(const health of [{v:12,r:8,g:9},{v:9,r:6,g:7},{v:6,r:4,g:5}]){
   const row=bossStudy(id,health,'counterplay',mods);
   assert.ok(row.steps<=160);assert.ok(row.remaining>=0&&row.remaining<=29);
   console.log('HEX_BOSS_BUILD '+JSON.stringify({build,...row}));
  }
 }
});
test('Stone Titan modern layout retains depression with a legal first climbing step',()=>{
 const s=encounterState('titan'),at=(q,r)=>s.coordinates.findIndex(c=>c[0]===q&&c[1]===r);
 assert.equal(s.tiles[at(0,0)].h,-2);assert.equal(s.tiles[at(1,0)].h,-1);
 const old=encounterState('titan',null,[],2);assert.equal(old.tiles[at(1,0)].h,0);
});

import {combatCues,bossProtection} from '../hex-presentation.mjs';
test('Oathkeeper protection and persistent Brace report actual absorbed damage',()=>{
 const s=encounterState('oathkeeper'),at=(q,r)=>s.coordinates.findIndex(c=>c[0]===q&&c[1]===r);
 for(const tile of s.tiles){tile.h=0;tile.wall=false;tile.immutable=false;tile.surface='grass';}
 for(const [id,q,r] of [['v',-1,0],['r',-2,1],['g',-1,1],['b',0,0],['me',1,0],['b2',2,-1]])unit(s,id).pos=at(q,r);
 const boss=unit(s,'b');boss.face=(facing(s,boss.pos,unit(s,'v').pos)+3)%6;
 assert.deepEqual(bossProtection(s,boss).supporters,['me']);
 assert.ok(beginEnemy(s));assert.ok(act(s,'b','brace',boss.pos).ok);
 for(const u of alive(s).filter(u=>u.team==='enemy'))u.ap=0;
 enemyAction(s);assert.equal(s.phase,'player');assert.ok(s.braced.b);
 const before=checkpoint(s);assert.ok(act(s,'v','strike',boss.pos).ok);
 const cues=combatCues(before,s);assert.equal(unit(s,'b').hp,unit(before,'b').hp);
 assert.equal(cues.blocked.reduce((n,b)=>n+b.amount,0),3);
 assert.ok(!s.braced.b);
 unit(s,'me').pos=at(4,-1);assert.equal(bossProtection(s,boss),null);
 const next=checkpoint(s);assert.ok(act(s,'v','strike',boss.pos).ok);
 assert.equal(unit(next,'b').hp-boss.hp,3);assert.equal(combatCues(next,s).blocked.length,0);
});

test('fresh route fallback preserves all available unplayed options before repeats',()=>{
 for(const length of [24,36])for(const seed of [1,17,43,211]){
 const r=newExpedition(seed,null,length);
 for(let i=0;i<length-1;i++){
 r.battle.outcome='victory';assert.ok(settleBattle(r));assert.ok(chooseReward(r,'skip'));
 if(campOptions(r).length)assert.ok(chooseCamp(r,'leave'));
 const options=routeOptions(r),played=new Set(r.history.map(h=>h.node));
 assert.equal(new Set(options).size,options.length);
 if((i+1)%4!==3){assert.equal(options.length,3);let repeated=false;for(const id of options){if(played.has(id))repeated=true;else assert.ok(!repeated,'Unplayed route should precede repeated fallback');}}
 assert.ok(enterNode(r,options[(seed+i)%options.length]));
 }
 }
});

import {routeRewardIntel} from '../hex-expedition.mjs';
test('route reward intelligence distinguishes eligibility and act recovery without exposing specific offers',()=>{
 const r=newExpedition(17,null,24);
 assert.deepEqual(routeRewardIntel(r,2,null),{kind:'Standard',notes:[]});
 assert.equal(routeRewardIntel(r,5,'mire').kind,'Modified');
 assert.ok(routeRewardIntel(r,5,'mire').notes.includes('Epic Stones eligible'));
 const elite=routeRewardIntel(r,6,'elite');assert.equal(elite.kind,'Elite');assert.ok(elite.notes.includes('Epic / Legendary Stone opportunity'));assert.ok(!elite.notes.includes('Job Stone opportunity'));
 const boss=routeRewardIntel(r,7,null);assert.equal(boss.kind,'Boss');assert.ok(boss.notes.includes('Job Stone opportunity'));assert.ok(boss.notes.includes('AP Stone opportunity'));assert.ok(boss.notes.some(n=>n.startsWith('Act clear:')));
 assert.ok(!routeRewardIntel(r,3,null).notes.some(n=>n.includes('Legendary')));
 assert.ok(!routeRewardIntel(r,23,null).notes.some(n=>n.startsWith('Act clear:')));
 r.modifiers.push('tempo-v');assert.ok(!routeRewardIntel(r,7,null).notes.includes('AP Stone opportunity'));
 const classic=newExpedition(17,null,12);assert.ok(!routeRewardIntel(classic,7,null).notes.some(n=>n.startsWith('Act clear:')));
});

import {campPreview,validExpedition} from '../hex-expedition.mjs';
test('camp build affinity prioritizes affordable set progress and preserves old camp behavior',()=>{
 const r=newExpedition(2,null,24);r.stage=6;r.status='route';r.salvage=10;r.modifiers=['faultstrike','followthrough'];
 const legacy={...r};delete legacy.campBuildAffinity;delete legacy.independentMerchant;
 const offers=campOptions(r),buy=offers.filter(o=>o.id.startsWith('buy-'));
 assert.ok(buy.length>0&&buy.length<=3);
 assert.ok(buy.some(o=>o.id==='buy-markedearth'));
 assert.ok(offers.some(o=>o.id==='study-markedearth'));
 assert.deepEqual(campOptions(r),offers);
 for(const o of offers){const preview=campPreview(r,o.id);assert.ok(preview);assert.ok(preview.salvage>=0);assert.equal(new Set(preview.modifiers).size,preview.modifiers.length);}
 const before=r.salvage;assert.ok(chooseCamp(r,'buy-markedearth'));assert.ok(r.modifiers.includes('markedearth'));assert.ok(r.salvage<before);assert.ok(activeStoneSets(r.modifiers).includes('coordination'));assert.ok(campOptions(r).some(o=>o.id==='leave'));assert.ok(!campOptions(r).some(o=>o.id.startsWith('buy-')));assert.ok(chooseCamp(r,'leave'));assert.equal(campOptions(r).length,0);
 assert.deepEqual(campOptions(legacy),campOptions(legacy));
 const poor={...legacy,campBuildAffinity:1,salvage:2};for(const o of campOptions(poor).filter(o=>o.id.startsWith('buy-')))assert.ok(campPreview(poor,o.id).salvage>=0);
});

test('camp exchanges prioritize completing a set without consuming its existing pieces',()=>{
 const r=newExpedition(3,null,24);r.stage=6;r.status='route';r.salvage=10;r.modifiers=['faultstrike','followthrough','ability-anchor'];
 const options=campOptions(r).filter(o=>o.id.startsWith('swap-'));
 assert.ok(options.length>0&&options.length<=3);
 assert.equal(options[0].id,'swap-ability-anchor~markedearth');
 assert.ok(activeStoneSets(campPreview(r,options[0].id).modifiers).includes('coordination'));
 assert.deepEqual(campOptions(r),campOptions(r));
});
test('camp forge prefers spare ingredients to active set components',()=>{
 const r=newExpedition(4,null,24);r.stage=6;r.status='route';r.salvage=10;r.modifiers=['faultstrike','followthrough','markedearth','ability-hook','ability-brace'];
 const options=campOptions(r).filter(o=>o.id.startsWith('forge-'));
 assert.ok(options.length>0&&options.length<=3);
 for(const o of options){
  const preview=campPreview(r,o.id);assert.ok(preview);assert.equal(preview.modifiers.length,r.modifiers.length-1);
  assert.ok(activeStoneSets(preview.modifiers).includes('coordination'));
  assert.ok(preview.modifiers.every(id=>!MODIFIERS[id].requires||preview.modifiers.includes(MODIFIERS[id].requires)));
 }
 const legacy={...r};delete legacy.campTradeAffinity;
 assert.ok(campOptions(legacy).filter(o=>o.id.startsWith('forge-')).some(o=>!activeStoneSets(campPreview(legacy,o.id).modifiers).includes('coordination')));
 assert.ok(chooseCamp(r,options[0].id));assert.equal(campOptions(r).length,0);
});

 
// Matched synthetic victories isolate camp opportunity costs from combat skill.
// Apply identical authored attrition per stage; never infer human win rates from these paths.
function studyCampEconomy(seed,length,policy,attrition,independent,medical,valuation='flat',trackProgress=false){
 const r=newExpedition(seed,null,length);if(!independent)delete r.independentMerchant;if(!medical)delete r.medicalSupplies;
 const counts={},opportunities={},metrics={earned:0,spent:0,vaultIncome:0,merchantVisits:0,affordableVisits:0,merchantChoices:0,healingAvailable:0,healingForgone:0,hpRestored:0,hpSacrificed:0,setsCompleted:0,setsBroken:0,peakSalvage:0};
 const sumHP=hp=>Object.values(hp).reduce((a,b)=>a+b,0);
 const maxHP={v:12,r:8,g:9};
 const milestones=[],firstSet={},setBattleExposure={},firstJob={},firstBranch={};
 const trainingAudit={visits:0,noPrerequisite:0,exhausted:0,healthBlocked:0,eligible:0,afterMerchantNewlyEligible:0};
 function auditTraining(){
  if(!trackProgress||!r.events||r.stage<4||(r.seed+r.stage)%3!==1)return false;
  trainingAudit.visits++;
  const pool=Object.entries(MODIFIERS).filter(([id,m])=>m.requires&&(m.rarity==='epic'||r.advancedTraining===1&&r.trainingChoice===1&&r.stage>=12&&m.rarity==='legendary'&&MODIFIERS[m.requires]?.job)&&!m.curse&&!m.job&&!AP_STONES[id]);
  const unlocked=pool.filter(([,m])=>r.modifiers.includes(m.requires));
  const unowned=unlocked.filter(([id])=>!r.modifiers.includes(id));
  const eligible=unowned.some(([,m])=>r.hp[m.unit]>=4);
  if(!unlocked.length)trainingAudit.noPrerequisite++;
  else if(!unowned.length)trainingAudit.exhausted++;
  else if(!eligible)trainingAudit.healthBlocked++;
  else trainingAudit.eligible++;
  assert.equal(campOptions(r).some(o=>o.id.startsWith('train-')),eligible);
  return eligible;
 }

 function recordProgress(battles){
  if(!trackProgress)return;
  const sets=activeStoneSets(r.modifiers),jobs=r.modifiers.filter(id=>MODIFIERS[id].job);
  const branches=r.modifiers.filter(id=>MODIFIERS[id].requires&&!MODIFIERS[id].curse&&jobs.includes(MODIFIERS[id].requires));
  for(const id of sets)firstSet[id]??=battles;
  for(const id of jobs)firstJob[id]??=battles;
  for(const id of branches)firstBranch[id]??=battles;
  if(battles<length)for(const id of sets)setBattleExposure[id]=(setBattleExposure[id]??0)+1;
  if(battles%4===0||battles===length){
   const rarity={};for(const id of r.modifiers){const tier=MODIFIERS[id].rarity??'common';rarity[tier]=(rarity[tier]??0)+1;}
   milestones.push({modifiers:[...r.modifiers],battles,remainingBattles:length-battles,hp:sumHP(r.hp),salvage:r.salvage,stones:r.modifiers.length,sets:sets.length,jobs:jobs.length,branches:branches.length,curses:r.modifiers.filter(id=>MODIFIERS[id].curse).length,rarity,counts:{...counts},spent:metrics.spent});
  }
 }
 for(let stage=0;stage<length;stage++){
  for(const u of alive(r.battle).filter(u=>u.team==='player')){
   const damage=attrition==='light'?2+(stage+seed)%3:4+(stage+seed+u.id.charCodeAt(0))%4;
   u.hp=Math.max(1,u.hp-damage);
  }
  const balance=r.salvage;r.battle.outcome='victory';assert.ok(settleBattle(r));
  metrics.earned+=r.salvage-balance;
  const offers=rewardOptions(r),reward=offers.filter(id=>MODIFIERS[id]&&(!MODIFIERS[id].curse||policy==='risk')).sort((a,b)=>{
   const score=id=>setAffinity(id,r.modifiers)+(policy==='specialist'?(MODIFIERS[id].job?30:MODIFIERS[id].requires?15:0):0)+(policy==='risk'&&MODIFIERS[id].curse?35:0);
   return score(b)-score(a);
  })[0]??'skip';
  assert.ok(chooseReward(r,reward));metrics.peakSalvage=Math.max(metrics.peakSalvage,r.salvage);
  if(stage===length-1){assert.equal(r.status,'victory');recordProgress(stage+1);break;}
  const options=campOptions(r);
  if(options.length){
   const trainingInitiallyEligible=auditTraining();
   let beforeSets=new Set(activeStoneSets(r.modifiers)),hp=sumHP(r.hp),balance=r.salvage;
   let entries=options.map(o=>({id:o.id,kind:o.id.split('-')[0],next:campPreview(r,o.id)}));
   assert.ok(entries.every(e=>e.next&&e.next.salvage>=0));
   for(const kind of new Set(entries.map(e=>e.kind)))opportunities[kind]=(opportunities[kind]??0)+1;
   const healing=entries.filter(e=>e.kind==='rest'||e.kind==='rescue');
   const merchant=entries.filter(e=>e.kind==='buy'||e.kind==='medic');
   if(stage>=4&&(seed+stage)%4===0){metrics.merchantVisits++;if(merchant.length)metrics.affordableVisits++;metrics.merchantChoices+=merchant.length;}
   if(healing.length)metrics.healingAvailable++;
   const value=e=>{
    const next=e.next,added=next.modifiers.filter(id=>!r.modifiers.includes(id)),lost=r.modifiers.filter(id=>!next.modifiers.includes(id)),sets=new Set(activeStoneSets(next.modifiers));
    const completed=[...sets].filter(id=>!beforeSets.has(id)).length,broken=[...beforeSets].filter(id=>!sets.has(id)).length;
    const gain=sumHP(next.hp)-hp,price=balance-next.salvage;
    const weight=id=>({common:1,uncommon:2,rare:3,epic:5,legendary:8,god:12})[MODIFIERS[id].rarity??'common']??1;
    const build=completed*24-broken*35+(valuation==='rarity'?added.reduce((n,id)=>n+weight(id)+setAffinity(id,r.modifiers.filter(m=>!lost.includes(m)))*.08,0)-lost.reduce((n,id)=>n+weight(id),0):added.reduce((n,id)=>n+2+setAffinity(id,r.modifiers)*.08,0)-lost.length*2);
    // Integrated policies are diagnostic preferences, not estimates of combat power.
    if(['survivalist','specialist','collector','forgemaster','risk','adaptive'].includes(policy)){
     const healthRatio=hp/29;
     const curseAdded=added.filter(id=>MODIFIERS[id].curse).length,curseLost=lost.filter(id=>MODIFIERS[id].curse).length;
     const curseValue=policy==='risk'?4:policy==='adaptive'?(healthRatio>.65?1:-4):-8;
     const training=e.kind==='train'?1:0,forge=e.kind==='forge'?1:0;
     const jobGain=added.filter(id=>MODIFIERS[id].job||MODIFIERS[id].requires&&!MODIFIERS[id].curse).length;
     const healingWeight={survivalist:6,specialist:1.2,collector:1,forgemaster:1,risk:1,adaptive:healthRatio<.55?6:healthRatio<.8?2.5:1}[policy];
     const buildWeight=policy==='collector'?1.5:1;
     return gain*healingWeight+build*buildWeight-price*.65+curseAdded*curseValue-curseLost*curseValue+
      (policy==='specialist'?training*12+jobGain*3:0)+(policy==='forgemaster'?forge*10:0);
    }
    if(policy==='hoard')return price>0?-1000:gain*2+build+(-price)*3;
    if(policy==='recovery')return gain*5+build-price*.5;
    return gain*.8+build-price*.65;
   };
   if(independent){const purchase=merchant.filter(e=>value(e)>0).sort((a,b)=>value(b)-value(a))[0];if(purchase){assert.ok(chooseCamp(r,purchase.id));metrics.spent+=balance-r.salvage;counts[purchase.kind]=(counts[purchase.kind]??0)+1;metrics.hpRestored+=Math.max(0,sumHP(r.hp)-hp);hp=sumHP(r.hp);const after=activeStoneSets(r.modifiers);metrics.setsCompleted+=after.filter(id=>!beforeSets.has(id)).length;beforeSets=new Set(after);balance=r.salvage;entries=campOptions(r).map(o=>({id:o.id,kind:o.id.split('-')[0],next:campPreview(r,o.id)}));assert.ok(!entries.some(e=>e.kind==='buy'||e.kind==='medic'));}else entries=entries.filter(e=>e.kind!=='buy'&&e.kind!=='medic');}
   if(trackProgress&&r.events&&r.stage>=4&&(r.seed+r.stage)%3===1&&!trainingInitiallyEligible&&entries.some(e=>e.kind==='train'))trainingAudit.afterMerchantNewlyEligible++;
   entries.sort((a,b)=>value(b)-value(a));
   const chosen=entries[0];assert.ok(chooseCamp(r,chosen.id));assert.equal(campOptions(r).length,0);
   counts[chosen.kind]=(counts[chosen.kind]??0)+1;
   if(healing.length&&!healing.some(e=>e.id===chosen.id))metrics.healingForgone++;
   const delta=sumHP(r.hp)-hp;metrics.hpRestored+=Math.max(0,delta);metrics.hpSacrificed+=Math.max(0,-delta);
   metrics.spent+=Math.max(0,balance-r.salvage);metrics.vaultIncome+=Math.max(0,r.salvage-balance);
   const afterSets=activeStoneSets(r.modifiers);metrics.setsCompleted+=afterSets.filter(id=>!beforeSets.has(id)).length;metrics.setsBroken+=[...beforeSets].filter(id=>!afterSets.includes(id)).length;
   metrics.peakSalvage=Math.max(metrics.peakSalvage,r.salvage);
   assert.ok(r.modifiers.every(id=>!MODIFIERS[id].requires||r.modifiers.includes(MODIFIERS[id].requires)));
  }
  recordProgress(stage+1);
  const routes=routeOptions(r);assert.ok(routes.length);assert.ok(enterNode(r,routes[(seed+stage)%routes.length]));
 }
 assert.equal(r.salvage,metrics.earned+metrics.vaultIncome-metrics.spent);
 return {seed,length,policy,attrition,valuation,counts,opportunities,...(trackProgress?{milestones,firstSet,firstJob,firstBranch,setBattleExposure,trainingAudit}:{}),...metrics,remaining:r.salvage,stones:r.modifiers.length,activeSets:activeStoneSets(r.modifiers).length,finalHP:sumHP(r.hp),finalCurses:r.modifiers.filter(id=>MODIFIERS[id].curse).length,finalJobs:r.modifiers.filter(id=>MODIFIERS[id].job).length};
}
test('camp economy compares matched spending and recovery policies',()=>{
 for(const [independent,medical] of [[false,false],[true,false],[true,true]])for(const length of [24,36])for(const attrition of ['light','heavy'])for(const policy of ['hoard','recovery','build']){
  const rows=[1,2,3,4,17,43,211,999].map(seed=>studyCampEconomy(seed,length,policy,attrition,independent,medical));
  const totals=Object.fromEntries(Object.keys(rows[0]).filter(k=>typeof rows[0][k]==='number'&&!['seed','length'].includes(k)).map(k=>[k,rows.reduce((n,r)=>n+r[k],0)]));
  const counts={},opportunities={};for(const row of rows){for(const [k,v] of Object.entries(row.counts))counts[k]=(counts[k]??0)+v;for(const [k,v] of Object.entries(row.opportunities))opportunities[k]=(opportunities[k]??0)+v;}
  console.log('HEX_CAMP_ECONOMY '+JSON.stringify({independent,medical,length,attrition,policy,n:rows.length,...totals,counts,opportunities}));
 }
});

 test('independent merchant purchase persists without consuming recovery and cannot repeat',()=>{
 const r=newExpedition(2,null,24);r.stage=6;r.status='route';r.salvage=10;r.hp.v=8;
 const legacy=structuredClone(r);delete legacy.independentMerchant;
 const id=campOptions(r).find(o=>o.id.startsWith('buy-')).id;
 assert.ok(chooseCamp(r,id));assert.equal(r.merchantHistory.length,1);assert.ok(!chooseCamp(r,id));assert.ok(!campOptions(r).some(o=>o.id.startsWith('buy-')));
 const saved=JSON.parse(JSON.stringify(r));assert.ok(chooseCamp(saved,'rest-v'));assert.equal(saved.hp.v,12);assert.equal(campOptions(saved).length,0);
 assert.ok(chooseCamp(legacy,id));assert.equal(campOptions(legacy).length,0);
 });

test('paid medical supplies share purchase allowance and leave normal camp activity available',()=>{
 const r=newExpedition(2,null,24);r.stage=6;r.status='route';r.salvage=10;r.hp={v:6,r:0,g:8};
 assert.ok(campOptions(r).some(o=>o.id==='medic-v'));assert.ok(!campOptions(r).some(o=>o.id==='medic-r'||o.id==='medic-g'));
 const legacy=structuredClone(r);delete legacy.medicalSupplies;assert.ok(!campOptions(legacy).some(o=>o.id.startsWith('medic-')));
 const poor={...r,salvage:2};assert.ok(!campOptions(poor).some(o=>o.id.startsWith('medic-')));
 const preview=campPreview(r,'medic-v');assert.equal(preview.hp.v,8);assert.equal(preview.salvage,7);assert.deepEqual(preview.modifiers,r.modifiers);
 assert.ok(chooseCamp(r,'medic-v'));assert.ok(!campOptions(r).some(o=>o.id.startsWith('buy-')||o.id.startsWith('medic-')));
 const saved=JSON.parse(JSON.stringify(r));assert.ok(chooseCamp(saved,'rest-v'));assert.equal(saved.hp.v,12);assert.equal(saved.salvage,7);assert.equal(campOptions(saved).length,0);
 const buyer=structuredClone(legacy);buyer.medicalSupplies=1;const buy=campOptions(buyer).find(o=>o.id.startsWith('buy-'));assert.ok(buy);assert.ok(chooseCamp(buyer,buy.id));assert.ok(!campOptions(buyer).some(o=>o.id.startsWith('medic-')));
});

test('forge opportunity sensitivity compares flat and rarity-weighted valuation',()=>{
 for(const length of [24,36])for(const attrition of ['light','heavy'])for(const valuation of ['flat','rarity']){
  const rows=[1,2,3,4,17,43,211,999].map(seed=>studyCampEconomy(seed,length,'build',attrition,true,true,valuation));
  const sum=key=>rows.reduce((n,r)=>n+r[key],0);
  const counts={},opportunities={};for(const row of rows){for(const [k,v] of Object.entries(row.counts))counts[k]=(counts[k]??0)+v;for(const [k,v] of Object.entries(row.opportunities))opportunities[k]=(opportunities[k]??0)+v;}
  console.log('HEX_FORGE_SENSITIVITY '+JSON.stringify({length,attrition,valuation,n:rows.length,counts,opportunities,stones:sum('stones'),activeSets:sum('activeSets'),spent:sum('spent'),remaining:sum('remaining'),hpRestored:sum('hpRestored'),finalHP:sum('finalHP'),setsBroken:sum('setsBroken')}));
 }
});

test('training offers one eligible specialization per hero and preserves the activity cost',()=>{
 const r=newExpedition(1,null,24);r.stage=6;r.status='route';r.modifiers=['guardian','sniper','earthshaper'];r.hp={v:12,r:8,g:9};
 const offers=campOptions(r).filter(o=>o.id.startsWith('train-'));
 assert.equal(offers.length,3);
 assert.equal(new Set(offers.map(o=>MODIFIERS[o.id.slice(6)].unit)).size,3);
 for(const o of offers){const id=o.id.slice(6),m=MODIFIERS[id],next=campPreview(r,o.id);assert.ok(r.modifiers.includes(m.requires));assert.equal(m.rarity,'epic');assert.equal(next.hp[m.unit],r.hp[m.unit]-3);assert.ok(next.modifiers.includes(id));assert.equal(next.salvage,r.salvage);}
 const legacy=structuredClone(r);delete legacy.trainingChoice;assert.equal(campOptions(legacy).filter(o=>o.id.startsWith('train-')).length,1);
 const injured=structuredClone(r);injured.hp.v=3;assert.ok(!campOptions(injured).filter(o=>o.id.startsWith('train-')).some(o=>MODIFIERS[o.id.slice(6)].unit==='v'));
 assert.deepEqual(campOptions(r),campOptions(r));assert.ok(chooseCamp(r,offers[0].id));assert.equal(campOptions(r).length,0);
});

test('shrine offers distinct eligible heroes and purification removes the selected curse',()=>{
 const r=newExpedition(2,null,24);r.stage=6;r.status='route';r.hp={v:12,r:8,g:9};
 const offers=campOptions(r).filter(o=>o.id.startsWith('shrine-'));assert.equal(offers.length,3);
 assert.equal(new Set(offers.map(o=>MODIFIERS[o.id.slice(7)].unit)).size,3);
 for(const o of offers){const id=o.id.slice(7),m=MODIFIERS[id],next=campPreview(r,o.id);assert.ok(m.curse);assert.ok(!m.requires||r.modifiers.includes(m.requires));assert.equal(next.hp[m.unit],r.hp[m.unit]-4);assert.ok(next.modifiers.includes(id));}
 const legacy=structuredClone(r);delete legacy.shrineChoice;assert.equal(campOptions(legacy).filter(o=>o.id.startsWith('shrine-')).length,1);
 const injured=structuredClone(r);injured.hp.v=4;assert.ok(!campOptions(injured).filter(o=>o.id.startsWith('shrine-')).some(o=>MODIFIERS[o.id.slice(7)].unit==='v'));
 const id=offers[0].id.slice(7);assert.ok(chooseCamp(r,offers[0].id));assert.equal(campOptions(r).length,0);
 r.stage=7;assert.equal(campOptions(r).length,0);r.stage=10;r.seed=2;
 r.modifiers.push('edge');const purify=campPreview(r,'purify-'+id);assert.ok(purify);assert.ok(!purify.modifiers.includes(id));assert.ok(purify.modifiers.includes('edge'));assert.deepEqual(purify.hp,r.hp);
 assert.ok(chooseCamp(r,'purify-'+id));assert.equal(campOptions(r).length,0);
});


// Matched curse studies preserve legal prerequisites and isolate shrine health cost.
test('curse combat diagnostic compares matched builds before and after acquisition',()=>{
 const curses=Object.entries(MODIFIERS).filter(([,m])=>m.curse);
 assert.ok(curses.length>0);
 const baseline=new Map();
 for(const [id,m] of curses){
  const prerequisites=[];let requirement=m.requires;
  while(requirement){assert.ok(MODIFIERS[requirement]);assert.ok(!prerequisites.includes(requirement));prerequisites.unshift(requirement);requirement=MODIFIERS[requirement].requires;}
  for(const encounter of ['titan','miresovereign']){
   const health={v:12,r:8,g:9},paid={...health,[m.unit]:health[m.unit]-4};
   const key=JSON.stringify([encounter,prerequisites]);
   if(!baseline.has(key))baseline.set(key,bossStudy(encounter,health,'counterplay',prerequisites));
   const summarize=row=>({outcome:row.outcome,round:row.round,steps:row.steps,initial:row.initial,remaining:row.remaining,survivors:row.survivors,enemyRemaining:row.enemyRemaining});
   const normal=baseline.get(key);
   const cursed=bossStudy(encounter,health,'counterplay',[...prerequisites,id]);
   const acquired=bossStudy(encounter,paid,'counterplay',[...prerequisites,id]);
   for(const row of [normal,cursed,acquired]){assert.ok(row.steps<=160);assert.ok(row.remaining>=0&&row.remaining<=29);}
   console.log('HEX_CURSE_STUDY '+JSON.stringify({id,hero:m.unit,prerequisites,encounter,normal:summarize(normal),cursed:summarize(cursed),acquired:summarize(acquired)}));
  }
 }
});


// Compare the three Job-dependent curses against their own prerequisite-only controls.
// The original policy remains intact for historical comparisons.
test('specialized curse policy exercises Job-specific damage and recovery',()=>{
 for(const id of ['mudbound','heavycrystal','slowmend']){
  const m=MODIFIERS[id];assert.ok(m?.curse&&m.requires);
  for(const encounter of ['titan','miresovereign'])for(const policy of ['counterplay','specialized']){
   const health={v:9,r:6,g:7};
   const baseline=bossStudy(encounter,health,policy,[m.requires]);
   const cursed=bossStudy(encounter,health,policy,[m.requires,id]);
   for(const row of [baseline,cursed])assert.ok(row.steps<=160);
   console.log('HEX_CURSE_SPECIALIZED '+JSON.stringify({id,encounter,policy,baseline,cursed}));
  }
 }
});


// Factorial comparison: distinguish the independent value of compensation from interaction.
test('curse compensation compares four matched legal builds',()=>{
 const pairs=[['bloodedge','rangerward'],['bloodedge','earthward'],['heavyblade','ironstep'],['glassbow','longstride'],['unstableearth','reach'],['heavyarrow','sight']];
 for(const [curse,compensation] of pairs){
  assert.ok(MODIFIERS[curse]?.curse);assert.ok(MODIFIERS[compensation]&&!MODIFIERS[compensation].curse);
  for(const id of [curse,compensation])assert.ok(!MODIFIERS[id].requires,'Unexpected prerequisite: '+id);
  for(const encounter of ['titan','miresovereign']){
   const health={v:12,r:8,g:9};
   const builds={baseline:[],curse:[curse],compensation:[compensation],combined:[curse,compensation]};
   const results={};
   for(const [name,mods] of Object.entries(builds)){
    const row=bossStudy(encounter,health,'specialized',mods);
    assert.ok(row.steps<=160);assert.ok(row.remaining>=0&&row.remaining<=29);
    results[name]={outcome:row.outcome,remaining:row.remaining,survivors:row.survivors,round:row.round,enemyRemaining:row.enemyRemaining,actions:row.counts};
   }
   // HP interaction is meaningful only when all four builds complete the encounter.
   const hpInteraction=Object.values(results).every(r=>r.outcome==='victory')?results.combined.remaining-results.curse.remaining-results.compensation.remaining+results.baseline.remaining:null;
   console.log('HEX_CURSE_COMPENSATION '+JSON.stringify({curse,compensation,encounter,results,hpInteraction}));
  }
 }
});


// Use real camp offers and previews so purification competes with actual recovery.
test('purification opportunity cost compares keeping, treating and removing curses',()=>{
 const builds=[
  {kind:'uncompensated',curse:'bloodedge',mods:['bloodedge']},
  {kind:'compensated',curse:'heavyarrow',mods:['heavyarrow','sight']},
  {kind:'specialized',curse:'unstableearth',mods:['unstableearth']},
  {kind:'developed',curse:'heavycrystal',mods:['geomagus','heavycrystal','magusreach','maguspower']}
 ];
 for(const {kind,curse,mods} of builds){
  for(const id of mods){assert.ok(MODIFIERS[id]);assert.ok(!MODIFIERS[id].requires||mods.includes(MODIFIERS[id].requires));}
  for(const health of [{v:12,r:8,g:9},{v:8,r:4,g:5}]){
   const r=newExpedition(2,null,24);r.stage=10;r.status='route';r.hp={...health};r.modifiers=[...mods];
   const purify='purify-'+curse,hero=MODIFIERS[curse].unit;
   const offers=campOptions(r).map(o=>o.id);assert.ok(offers.includes(purify));
   const actions=['leave',purify,...offers.filter(id=>id.startsWith('rest-'))];
   for(const encounter of ['titan','miresovereign']){
    const results={};
    for(const action of actions){
     const copy=structuredClone(r),preview=campPreview(copy,action);
     assert.ok(preview,action);assert.ok(chooseCamp(copy,action));
     assert.deepEqual(copy.hp,preview.hp);assert.deepEqual(copy.modifiers,preview.modifiers);
     assert.equal(campOptions(copy).length,0);
     if(action===purify){assert.ok(!copy.modifiers.includes(curse));assert.deepEqual(copy.hp,health);}
     const row=bossStudy(encounter,copy.hp,'specialized',copy.modifiers);
     assert.ok(row.steps<=160);assert.ok(row.remaining>=0&&row.remaining<=29);
     results[action]={outcome:row.outcome,initial:row.initial,remaining:row.remaining,survivors:row.survivors,round:row.round,enemyRemaining:row.enemyRemaining,mods:copy.modifiers,hp:copy.hp};
    }
    console.log('HEX_PURIFICATION_STUDY '+JSON.stringify({kind,curse,hero,encounter,health,results}));
   }
  }
 }
});


// Integrated policies use matched seeds and synthetic attrition; results describe
// economy choices, not survival probability or actual player combat performance.
test('integrated camp economy compares six distinct expedition policies',()=>{
 for(const length of [24,36])for(const attrition of ['light','heavy'])for(const policy of ['survivalist','specialist','collector','forgemaster','risk','adaptive']){
  const rows=[1,2,3,4,17,43,211,999].map(seed=>studyCampEconomy(seed,length,policy,attrition,true,true,'rarity',true));
  const totals=Object.fromEntries(Object.keys(rows[0]).filter(k=>typeof rows[0][k]==='number'&&!['seed','length'].includes(k)).map(k=>[k,rows.reduce((n,r)=>n+r[k],0)]));
  const counts={},opportunities={};
  for(const row of rows){
   assert.ok(row.remaining>=0);assert.ok(row.finalHP>=0&&row.finalHP<=29);
   for(const [k,v] of Object.entries(row.counts))counts[k]=(counts[k]??0)+v;
   for(const [k,v] of Object.entries(row.opportunities))opportunities[k]=(opportunities[k]??0)+v;
  }
  console.log('HEX_CAMP_INTEGRATED '+JSON.stringify({length,attrition,policy,n:rows.length,...totals,counts,opportunities}));
  for(const row of rows){
   assert.equal(row.milestones.length,length/4);
   assert.equal(row.milestones.at(-1).stones,row.stones);
   assert.equal(row.milestones.at(-1).hp,row.finalHP);
   assert.equal(row.milestones.at(-1).sets,row.activeSets);
   for(const [id,first] of Object.entries(row.firstSet))assert.ok((row.setBattleExposure[id]??0)<=length-first);
  }
  for(let battles=4;battles<=length;battles+=4){
   const sample=rows.map(row=>row.milestones.find(m=>m.battles===battles));
   const sums=Object.fromEntries(['hp','salvage','stones','sets','jobs','branches','curses','spent'].map(k=>[k,sample.reduce((n,m)=>n+m[k],0)]));
   const rarity={},activities={};
   for(const m of sample){for(const [k,v] of Object.entries(m.rarity))rarity[k]=(rarity[k]??0)+v;for(const [k,v] of Object.entries(m.counts))activities[k]=(activities[k]??0)+v;}
   console.log('HEX_EXPEDITION_MILESTONE '+JSON.stringify({length,attrition,policy,battles,n:sample.length,...sums,rarity,activities}));
  }
  const training=Object.fromEntries(Object.keys(rows[0].trainingAudit).map(k=>[k,rows.reduce((n,row)=>n+row.trainingAudit[k],0)]));
  assert.equal(training.visits,training.noPrerequisite+training.exhausted+training.healthBlocked+training.eligible);
  console.log('HEX_TRAINING_AVAILABILITY '+JSON.stringify({length,attrition,policy,n:rows.length,...training}));
  const exposure=rows.reduce((n,row)=>n+Object.values(row.setBattleExposure).reduce((a,b)=>a+b,0),0);
  const timing=key=>rows.flatMap(row=>Object.values(row[key])).sort((a,b)=>a-b);
  console.log('HEX_EXPEDITION_TIMING '+JSON.stringify({length,attrition,policy,n:rows.length,firstSet:timing('firstSet'),firstJob:timing('firstJob'),firstBranch:timing('firstBranch'),setBattleExposure:exposure}));

 }
});


// Exercise real progression states, not fabricated stage/history combinations.
test('expedition round trips preserve camp transactions and prevent repeat claims',()=>{
 for(const length of [24,36])for(const seed of [2,3]){
  let run=newExpedition(seed,null,length),purchases=0,activities=0;
  const roundTrip=()=>{assert.ok(validExpedition(run));const saved=JSON.parse(JSON.stringify(run));assert.ok(validExpedition(saved));assert.deepEqual(saved.hp,run.hp);assert.deepEqual(saved.modifiers,run.modifiers);assert.equal(saved.salvage,run.salvage);run=saved;};
  for(let stage=0;stage<length;stage++){
   roundTrip();
   for(const u of alive(run.battle).filter(u=>u.team==='player'))u.hp=Math.max(1,u.hp-2);
   run.battle.outcome='victory';assert.ok(settleBattle(run));roundTrip();
   assert.ok(chooseReward(run,rewardOptions(run).find(id=>id!=='skip'&&id!=='recover')??'skip'));roundTrip();
   if(run.status==='victory')break;
   const paid=campOptions(run).find(o=>o.id.startsWith('medic-')||o.id.startsWith('buy-'));
   if(paid){
    const preview=campPreview(run,paid.id);assert.ok(chooseCamp(run,paid.id));purchases++;roundTrip();
    assert.deepEqual(run.hp,preview.hp);assert.deepEqual(run.modifiers,preview.modifiers);assert.equal(run.salvage,preview.salvage);
    assert.ok(!chooseCamp(run,paid.id));assert.ok(!campOptions(run).some(o=>o.id.startsWith('buy-')||o.id.startsWith('medic-')));
   }
   const options=campOptions(run);
   if(options.length){
    const choice=options.find(o=>!['leave','rest','rescue'].includes(o.id.split('-')[0]))??options.find(o=>o.id.startsWith('rest-'))??options[0];
    const preview=campPreview(run,choice.id);assert.ok(chooseCamp(run,choice.id));activities++;roundTrip();
    assert.deepEqual(run.hp,preview.hp);assert.deepEqual(run.modifiers,preview.modifiers);assert.equal(run.salvage,preview.salvage);
    assert.ok(!chooseCamp(run,choice.id));assert.equal(campOptions(run).length,0);
   }
   assert.ok(enterNode(run,routeOptions(run)[0]));
  }
  assert.equal(run.status,'victory');roundTrip();assert.ok(purchases>0);assert.ok(activities>0);
  console.log('HEX_SAVE_ROUNDTRIP '+JSON.stringify({length,seed,purchases,activities}));
 }
});


test('advanced training preserves Epic priority and legacy rules',()=>{
 const r=newExpedition(1,null,24);r.stage=12;r.status='route';r.hp={v:12,r:8,g:9};r.modifiers=['geomagus','magusreach'];
 const offers=run=>campOptions(run).filter(o=>o.id.startsWith('train-'));
 assert.deepEqual(offers(r).map(o=>o.id),['train-maguspower']);
 const preview=campPreview(r,'train-maguspower');assert.equal(preview.hp.g,6);assert.ok(preview.modifiers.includes('maguspower'));assert.equal(preview.salvage,r.salvage);
 const legacy=structuredClone(r);delete legacy.advancedTraining;assert.equal(offers(legacy).length,0);
 const early=structuredClone(r);early.stage=6;assert.equal(offers(early).length,0);
 const injured=structuredClone(r);injured.hp.g=3;assert.equal(offers(injured).length,0);
 const epic=structuredClone(r);epic.modifiers=['geomagus'];assert.deepEqual(offers(epic).map(o=>o.id),['train-magusreach']);
 const exhausted=structuredClone(r);exhausted.modifiers.push('maguspower');assert.equal(offers(exhausted).length,0);
 assert.ok(chooseCamp(r,'train-maguspower'));assert.equal(campOptions(r).length,0);
});


// C01: measure base-hero cooperation without upgrades or forced victories.
// Compare legal attack opportunities before and after each setup action;
// a newly available target is an opportunity, not guaranteed damage or a win.
test('base hero identity measures cross-hero tactical setup opportunities',()=>{
 const scenarios=['ridge','titan','miresovereign','fallenarchitect'];
 const attacks={v:['strike','shove'],r:['shoot'],g:[]};
 function opportunities(state,hero){
  const u=unit(state,hero);if(!u||u.hp<=0)return new Set();
  return new Set(attacks[hero].flatMap(a=>targets(state,hero,a).flatMap(pos=>{
   const foe=alive(state).find(w=>w.team==='enemy'&&w.pos===pos);
   return foe?[a+':'+foe.id]:[];
  })));
 }
 for(const id of scenarios){
  const s=encounterState(id,{v:12,r:8,g:9},[]);
  const counts={},samples={};
  // Examine starting position and each legal single movement by a hero.
  const states=[{state:s,setup:'start'}];
  for(const hero of ['v','r','g'])for(const action of unitActions(s,hero).filter(a=>a==='move'||a==='reposition')){
   for(const pos of targets(s,hero,action)){
    const next=checkpoint(s);if(act(next,hero,action,pos).ok&&!next.outcome)states.push({state:next,setup:hero+':'+action});
   }
  }
  for(const {state,setup} of states){
   for(const [hero,actions] of Object.entries({v:['shove'],g:['raise','lower']})){
    const others=['v','r','g'].filter(h=>h!==hero&&attacks[h].length);
    const before=Object.fromEntries(others.map(h=>[h,opportunities(state,h)]));
    for(const action of actions){
     const key=hero+':'+action;
     const row=counts[key]??={legal:0,created:0,removed:0,positiveActions:0,negativeActions:0,displaced:0,damage:0};
     for(const pos of targets(state,hero,action)){
      const next=checkpoint(state);next.events=[];if(!act(next,hero,action,pos).ok)continue;
      row.legal++;
      if(next.outcome)continue;
      let created=0,removed=0;
      for(const h of others){
       const after=opportunities(next,h);
       created+=[...after].filter(x=>!before[h].has(x)).length;
       removed+=[...before[h]].filter(x=>!after.has(x)).length;
      }
      const foes=alive(state).filter(w=>w.team==='enemy');
      row.displaced+=foes.filter(w=>unit(next,w.id)?.pos!==w.pos).length;
      row.damage+=foes.reduce((n,w)=>n+Math.max(0,w.hp-(unit(next,w.id)?.hp??0)),0);
      row.created+=created;row.removed+=removed;
      if(created){row.positiveActions++;samples[key]??={setup,target:state.coordinates[pos],created,removed};}
      if(removed)row.negativeActions++;
     }
    }
   }
  }
  assert.ok(states.length>0);assert.ok(Object.values(counts).some(x=>x.legal>0));
  console.log('HEX_HERO_IDENTITY '+JSON.stringify({id,states:states.length,counts,samples}));
 }
});


// C02: compare Job action access, legal opportunities and action specs against the base hero.
// Identical board positions isolate the Job from movement policy and reward acquisition.
test('Job identity audit compares all Jobs on matched tactical configurations',()=>{
 const jobs=Object.entries(MODIFIERS).filter(([,m])=>m.job);
 assert.equal(jobs.length,18);
 for(const [job,m] of jobs){
  const reports=[];
  for(const encounter of ['ridge','titan','miresovereign','fallenarchitect']){
   const base=encounterState(encounter,{v:12,r:8,g:9},[]);
   const states=[base];
   for(const action of unitActions(base,m.unit).filter(a=>a==='move'||a==='reposition')){
    for(const pos of targets(base,m.unit,action)){
     const next=checkpoint(base);
     if(act(next,m.unit,action,pos).ok&&!next.outcome)states.push(next);
    }
   }
   const actions={},effects={};
   for(const state of states){
    // Keep the exact position and AP; Job unlocks do not grant additional AP.
    const upgraded=checkpoint(state);upgraded.modifiers=[job];
    const before=unitActions(state,m.unit),after=unitActions(upgraded,m.unit);
    for(const action of new Set([...before,...after])){
     const old=before.includes(action)?actionSpec(state,m.unit,action):null;
     const spec=after.includes(action)?actionSpec(upgraded,m.unit,action):null;
     const a=old?targets(state,m.unit,action):[],b=spec?targets(upgraded,m.unit,action):[];
     const row=actions[action]??={unlocked:!old&&!!spec,baseTargets:0,jobTargets:0,newTargets:0,lostTargets:0,baseStates:0,jobStates:0};
     row.baseTargets+=a.length;row.jobTargets+=b.length;row.newTargets+=b.filter(x=>!a.includes(x)).length;row.lostTargets+=a.filter(x=>!b.includes(x)).length;
     if(a.length)row.baseStates++;if(b.length)row.jobStates++;
     if(old&&spec)for(const field of ['cost','range','damage'])if(old[field]!==spec[field])effects[action+':'+field]={before:old[field],after:spec[field]};
    }
   }
   reports.push({encounter,states:states.length,actions,effects});
  }
  console.log('HEX_JOB_IDENTITY '+JSON.stringify({job,hero:m.unit,description:m.description,reports}));
 }
});


// C03: compare same-target action outcomes and two basic actions against a
// two-AP alternative. No heuristic combat policy selects the winning action.
test('ability redundancy audit compares legal actions at equal AP budgets',()=>{
 const pairs=[['lancer','strike','lunge'],['duelist','strike','riposte'],['pathfinder','reposition','leap'],['scout','move','reposition'],['volleyjob','shoot','volley'],['riftwalker','lower','excavate'],['geomagus','raise','terraform']];
 const health={v:12,r:8,g:9};
 const snapshot=s=>JSON.stringify({units:s.units.map(u=>[u.id,u.pos,u.hp,u.ap,u.facing]),tiles:s.tiles.map(t=>[t.h,t.surface,t.wall]),outcome:s.outcome});
 const hp=(s,team)=>s.units.filter(u=>u.team===team).reduce((n,u)=>n+u.hp,0);
 for(const [job,basic,alternative] of pairs){
  const hero=MODIFIERS[job].unit;
  for(const encounter of ['ridge','titan','miresovereign','fallenarchitect']){
   const initial=encounterState(encounter,health,[job]),states=[initial];
   for(const move of unitActions(initial,hero).filter(a=>['move','reposition'].includes(a))){
    for(const pos of targets(initial,hero,move)){
     const next=checkpoint(initial);
     if(act(next,hero,move,pos).ok&&!next.outcome)states.push(next);
    }
   }
   const result={states:states.length,basicOnly:0,alternativeOnly:0,shared:0,identical:0,different:0,alternativeMoreDamage:0,basicMoreDamage:0,alternativeMoreAP:0,basicMoreAP:0,twoActionComparisons:0,alternativeBeatsTwoDamage:0,twoBeatAlternativeDamage:0,equalDamage:0};
   for(const state of states){
    const a=targets(state,hero,basic),b=targets(state,hero,alternative);
    result.basicOnly+=a.filter(p=>!b.includes(p)).length;result.alternativeOnly+=b.filter(p=>!a.includes(p)).length;
    for(const pos of a.filter(p=>b.includes(p))){
     const x=checkpoint(state),y=checkpoint(state);
     if(!act(x,hero,basic,pos).ok||!act(y,hero,alternative,pos).ok)continue;
     result.shared++;
     if(snapshot(x)===snapshot(y))result.identical++;else result.different++;
     const dx=hp(state,'enemy')-hp(x,'enemy'),dy=hp(state,'enemy')-hp(y,'enemy');
     if(dy>dx)result.alternativeMoreDamage++;if(dx>dy)result.basicMoreDamage++;
     if(unit(y,hero).ap>unit(x,hero).ap)result.alternativeMoreAP++;
     if(unit(x,hero).ap>unit(y,hero).ap)result.basicMoreAP++;
     // Compare the best legal second basic action only if the AP budgets match.
     if(actionSpec(state,hero,alternative).cost!==2*actionSpec(state,hero,basic).cost)continue;
     let best=null;
     for(const p of targets(x,hero,basic)){
      const z=checkpoint(x);if(!act(z,hero,basic,p).ok)continue;
      const damage=hp(state,'enemy')-hp(z,'enemy');
      best=best===null?damage:Math.max(best,damage);
     }
     if(best!==null){result.twoActionComparisons++;if(dy>best)result.alternativeBeatsTwoDamage++;else if(best>dy)result.twoBeatAlternativeDamage++;else result.equalDamage++;}
    }
   }
   assert.equal(result.shared,result.identical+result.different);
   console.log('HEX_ABILITY_REDUNDANCY '+JSON.stringify({job,hero,basic,alternative,encounter,...result}));
  }
 }
});


// C04: sample terrain investments with actual legal follow-up attacks and movement.
// Bound the sample to nearby occupied tiles and their immediate neighbors.
test('terrain manipulation changes allied damage, mobility and enemy exposure',()=>{
 const hp=(s,team)=>s.units.filter(u=>u.team===team).reduce((n,u)=>n+u.hp,0);
 function evaluate(state,team){
  const other=team==='player'?'enemy':'player',result={damage:0,attacks:0,movement:0};
  const actors=alive(state).filter(u=>u.team===team&&(team!=='player'||u.id!=='g'));
  for(const u of actors){
   const moves=new Set();let best=0;
   for(const a of unitActions(state,u.id)){
    if(['move','reposition','leap'].includes(a)){for(const p of targets(state,u.id,a))moves.add(p);continue;}
    if(!['strike','shoot','shove','lunge','pebble','pinning','volley'].includes(a))continue;
    for(const p of targets(state,u.id,a)){
     const foe=alive(state).find(v=>v.team===other&&v.pos===p);if(!foe)continue;
     const next=checkpoint(state);if(!act(next,u.id,a,p).ok)continue;
     result.attacks++;best=Math.max(best,hp(state,other)-hp(next,other));
    }
   }
   result.movement+=moves.size;result.damage+=best;
  }
  return result;
 }
 for(const encounter of ['ridge','titan','miresovereign','fallenarchitect']){
  const initial=encounterState(encounter,{v:12,r:8,g:9},[]),states=[initial];
  // Deterministically sample near, middle and far destinations for each hero.
  for(const hero of ['v','r','g']){
   const ps=targets(initial,hero,hero==='r'?'reposition':'move').sort((a,b)=>distance(initial,unit(initial,hero).pos,a)-distance(initial,unit(initial,hero).pos,b)||a-b);
   for(const p of new Set([ps[0],ps[Math.floor(ps.length/2)],ps.at(-1)].filter(x=>x!==undefined))){
    const next=checkpoint(initial);if(act(next,hero,hero==='r'?'reposition':'move',p).ok&&!next.outcome)states.push(next);
   }
  }
  const results={};
  for(const state of states){
   const allied=evaluate(state,'player'),enemy=checkpoint(state);assert.ok(beginEnemy(enemy));const threat=evaluate(enemy,'enemy');
   for(const action of ['raise','lower']){
    const row=results[action]??={tested:0,damageImproved:0,damageReduced:0,mobilityImproved:0,mobilityReduced:0,threatReduced:0,threatIncreased:0,attackAccessImproved:0,attackAccessReduced:0,examples:{}};
    for(const p of targets(state,'g',action)){
     if(!alive(state).some(u=>distance(state,u.pos,p)<=1))continue;
     const next=checkpoint(state);if(!act(next,'g',action,p).ok||next.outcome)continue;
     const a=evaluate(next,'player'),e=checkpoint(next);assert.ok(beginEnemy(e));const t=evaluate(e,'enemy');
     row.tested++;
     const checks={damageImproved:a.damage>allied.damage,damageReduced:a.damage<allied.damage,mobilityImproved:a.movement>allied.movement,mobilityReduced:a.movement<allied.movement,threatReduced:t.damage<threat.damage,threatIncreased:t.damage>threat.damage,attackAccessImproved:a.attacks>allied.attacks,attackAccessReduced:a.attacks<allied.attacks};
     for(const [k,v] of Object.entries(checks))if(v){row[k]++;row.examples[k]??={target:state.coordinates[p],alliedBefore:allied,alliedAfter:a,enemyBefore:threat,enemyAfter:t};}
    }
   }
  }
  assert.ok(Object.values(results).some(r=>r.tested>0));
  console.log('HEX_TERRAIN_OPPORTUNITY '+JSON.stringify({encounter,states:states.length,results}));
 }
});


// C05: inspect actual enemy choices on matched boards, including player-created terrain.
// Report missed immediate attacks and safe movement alternatives, not presumed optimal play.
test('enemy tactical behavior audits waits and alternative legal attacks',()=>{
 const hp=(s,team)=>s.units.filter(u=>u.team===team).reduce((n,u)=>n+u.hp,0);
 const offensive=['strike','shoot','shove','lunge','pebble','pinning','volley','lower'];
 const movement=['move','reposition','leap'];
 for(const encounter of ['ridge','titan','miresovereign','fallenarchitect']){
  const initial=encounterState(encounter,{v:12,r:8,g:9},[]),states=[{state:initial,label:'initial'}];
  for(const action of ['raise','lower']){
   const candidates=targets(initial,'g',action).filter(p=>alive(initial).some(u=>distance(initial,u.pos,p)<=1));
   for(const p of candidates.slice(0,8)){
    const next=checkpoint(initial);if(act(next,'g',action,p).ok&&!next.outcome)states.push({state:next,label:action});
   }
  }
  const roles={};
  for(const {state,label} of states){
   const battle=checkpoint(state);assert.ok(beginEnemy(battle));
   for(let step=0;step<40&&battle.phase==='enemy'&&!battle.outcome;step++){
    const before=checkpoint(battle),result=enemyAction(battle);if(!result)break;
    const u=unit(before,result.id);assert.ok(u&&u.team==='enemy'&&u.ap>0);
    const key=u.role??u.kind,row=roles[key]??={decisions:0,actions:{},waits:0,waitWithDamage:0,waitWithSafeMove:0,waitWithCloserMove:0,damageBelowAlternative:0,examples:{}};
    row.decisions++;row.actions[result.action]=(row.actions[result.action]??0)+1;
    const foes=alive(before).filter(v=>v.team==='player');
    const nearest=(s,p)=>Math.min(...foes.map(v=>distance(s,p,v.pos)));
    let bestDamage=0,safeMove=false,closerMove=false;
    for(const action of unitActions(before,u.id)){
     if(!offensive.includes(action)&&!movement.includes(action))continue;
     for(const p of targets(before,u.id,action)){
      if(offensive.includes(action)&&!foes.some(v=>v.pos===p))continue;
      const next=checkpoint(before);if(!act(next,u.id,action,p).ok)continue;
      if(offensive.includes(action))bestDamage=Math.max(bestDamage,hp(before,'player')-hp(next,'player'));
      if(movement.includes(action)&&unit(next,u.id).hp===u.hp){
       safeMove=true;if(nearest(next,unit(next,u.id).pos)<nearest(before,u.pos))closerMove=true;
      }
     }
    }
    const damage=hp(before,'player')-hp(battle,'player');
    if(damage<bestDamage){row.damageBelowAlternative++;row.examples.damage??={label,action:result.action,damage,bestDamage};}
    if(result.action==='wait'){
     row.waits++;if(bestDamage>0)row.waitWithDamage++;
     if(safeMove)row.waitWithSafeMove++;if(closerMove)row.waitWithCloserMove++;
     if(bestDamage>0||closerMove)row.examples.wait??={label,pos:before.coordinates[u.pos],bestDamage,closerMove};
    }
   }
  }
  assert.ok(Object.values(roles).some(r=>r.decisions>0));
  console.log('HEX_ENEMY_BEHAVIOR '+JSON.stringify({encounter,states:states.length,roles}));
 }
});


// C06: factorial enemy-composition audit. Disable pair members individually,
// retaining the third enemy, identical terrain and hero positions. Synthetic
// wounds and elimination-only objectives isolate immediate cooperation.
test('enemy composition measures paired pressure and support against matched controls',()=>{
 const pairs=[['siegekeeper','b','me'],['stormcourt','m','sh'],['sluice','m','sb'],['faultmonument','sb','bo'],['stonealley','b','as']];
 const hp=(s,team)=>s.units.filter(u=>u.team===team).reduce((n,u)=>n+u.hp,0);
 for(const [encounter,a,b] of pairs){
  const initial=encounterState(encounter,{v:12,r:8,g:9},[]);
  initial.objective=null;
  assert.ok(unit(initial,a)?.team==='enemy'&&unit(initial,b)?.team==='enemy');
  assert.ok(alive(initial).some(u=>u.team==='enemy'&&u.id!==a&&u.id!==b));
  const states=[{name:'initial',state:initial}];
  for(const hero of ['v','r','g']){
   const move=hero==='r'?'reposition':'move';
   const foes=alive(initial).filter(u=>u.team==='enemy');
   const nearest=p=>Math.min(...foes.map(u=>distance(initial,p,u.pos)));
   const ps=targets(initial,hero,move).sort((x,y)=>nearest(x)-nearest(y)||x-y);
   if(ps.length){const next=checkpoint(initial);if(act(next,hero,move,ps[0]).ok&&!next.outcome)states.push({name:hero+' advance',state:next});}
  }
  for(const {name,state} of states)for(const wounded of [false,true]){
   const results={};
   for(const [key,disabled] of Object.entries({neither:[a,b],first:[b],second:[a],both:[]})){
    const next=checkpoint(state);
    for(const u of next.units.filter(u=>u.team==='enemy')){
     if(disabled.includes(u.id)){u.hp=0;u.ap=0;}
     else if(wounded&&u.kind!=='medic')u.hp=Math.max(1,u.hp-3);
    }
    const before=hp(next,'player'),actions={},actorDamage={},actorHealing={};
    assert.ok(beginEnemy(next));let steps=0;
    while(next.phase==='enemy'&&!next.outcome&&steps++<40){
     const p=hp(next,'player'),e=hp(next,'enemy');
     const result=enemyAction(next);if(!result)break;
     const label=result.id+':'+result.action;
     actions[label]=(actions[label]??0)+1;
     actorDamage[result.id]=(actorDamage[result.id]??0)+Math.max(0,p-hp(next,'player'));
     actorHealing[result.id]=(actorHealing[result.id]??0)+Math.max(0,hp(next,'enemy')-e);
    }
    assert.ok(next.phase!=='enemy'||next.outcome,'Enemy phase exceeded diagnostic bound');
    results[key]={damage:before-hp(next,'player'),healing:Object.values(actorHealing).reduce((n,v)=>n+v,0),actions,actorDamage,actorHealing,outcome:next.outcome};
   }
   const interaction=field=>results.both[field]-results.first[field]-results.second[field]+results.neither[field];
   console.log('HEX_ENEMY_SYNERGY '+JSON.stringify({encounter,pair:[a,b],configuration:name,wounded,results,damageInteraction:interaction('damage'),healingInteraction:interaction('healing')}));
  }
 }
});


// C07: compare damage-first and objective-aware policies on real authored layouts.
// Both policies share identical action enumeration, enemy AI and AP budgets.
test('objective quality compares damage pressure with objective-directed play',()=>{
 const cases=['ridge',...Object.keys(ENCOUNTERS).filter(id=>encounterState(id).objective)];
 const hp=(s,team)=>s.units.filter(u=>u.team===team).reduce((n,u)=>n+u.hp,0);
 const living=s=>alive(s).filter(u=>u.team==='player');
 const distanceTo=(s,u,zone)=>Math.min(12,...zone.map(p=>distance(s,u.pos,p)));
 function progress(s){
  const o=s.objective;if(!o)return 0;
  const heroes=living(s),foes=alive(s).filter(u=>u.team==='enemy');
  const on=(p,team)=>s.units.some(u=>u.hp>0&&u.team===team&&u.pos===p);
  if(['construct','demolish'].includes(o.kind))return -o.zone.reduce((n,p)=>n+Math.max(0,o.kind==='construct'?o.height-s.tiles[p].h:s.tiles[p].h-o.height),0)*5;
  if(['escort','rescue'].includes(o.kind)){const u=unit(s,o.escort);return u?.hp>0?-distanceTo(s,u,o.zone)*4:-100;}
  if(o.kind==='rallypoint')return -heroes.reduce((n,u)=>n+distanceTo(s,u,o.zone),0)*4;
  if(o.kind==='patrol')return o.zone.reduce((n,p)=>n+((o.visited??[]).includes(p)?10:on(p,'player')?8:-Math.min(12,...heroes.map(u=>distance(s,u.pos,p)))),0);
  if(['capture','dominion'].includes(o.kind))return o.zone.reduce((n,p)=>n+(on(p,'player')?8:on(p,'enemy')?-8:-Math.min(12,...heroes.map(u=>distance(s,u.pos,p)))),0);
  if(o.kind==='assassinate')return -(unit(s,o.target)?.hp??0)*4;
  if(o.kind==='defend')return Math.min(12,...foes.map(u=>distanceTo(s,u,o.zone)))*3;
  if(o.kind==='survive')return heroes.reduce((n,u)=>n+Math.min(4,...foes.map(v=>distance(s,u.pos,v.pos))),0);
  return 0;
 }
 // S03-F: matched escort and pressure cases use a third policy that evaluates
 // the actual enemy response to a candidate action. This is diagnostic only.
 const protectedCases=new Set(['escort','pilgrim','longroad','citadelgate','oraclehunt','triad','threepaths','lastbridge']);
 function response(s){
  if(s.outcome)return 0;
  const n=checkpoint(s),before=hp(n,'player'),courier=n.objective?.escort;
  if(!beginEnemy(n))return 0;
  for(let i=0;i<40&&n.phase==='enemy'&&!n.outcome;i++)if(!enemyAction(n))break;
  const loss=before-hp(n,'player');
  return loss*4+(courier?(unit(s,courier).hp-unit(n,courier).hp)*8:0)+(n.outcome==='defeat'?100:0);
 }
 for(const encounter of cases)for(const policy of protectedCases.has(encounter)?['damage','objective','protected']:['damage','objective']){
  const s=encounterState(encounter,{v:12,r:8,g:9},[]),counts={};let steps=0,spent=0;
  while(!s.outcome&&s.round<=12&&steps++<160){
   if(s.phase==='enemy'){enemyAction(s);continue;}
   let best=null;
   const baseline=policy==='protected'?response(s):0;
   for(const u of living(s))for(const a of unitActions(s,u.id))for(const p of targets(s,u.id,a)){
    const next=checkpoint(s);if(!act(next,u.id,a,p).ok)continue;
    const cost=actionSpec(s,u.id,a).cost;
    let value=(hp(s,'enemy')-hp(next,'enemy'))*4+(hp(next,'player')-hp(s,'player'))*8-cost*.2;
    if(['move','reposition'].includes(a)&&!s.objective?.zone.includes(p)){
     const nearest=(state,actor)=>Math.min(12,...alive(state).filter(w=>w.team==='enemy').map(w=>distance(state,actor.pos,w.pos)));
     value+=(nearest(s,u)-nearest(next,unit(next,u.id)))*.8;
    }
    if(policy!=='damage'&&s.objective){
     value+=(progress(next)-progress(s))*2;
     if(['defend','survive'].includes(s.objective.kind)&&hp(next,'player')<hp(s,'player'))value-=10;
    }
    if(policy==='protected'&&!next.outcome)value+=baseline-response(next);
    if(next.outcome==='victory')value=10000;if(next.outcome==='defeat')value=-10000;
    if(!best||value>best.value)best={id:u.id,a,p,value,cost};
   }
   if(best&&best.value>0){assert.ok(act(s,best.id,best.a,best.p).ok);counts[best.a]=(counts[best.a]??0)+1;spent+=best.cost;}
   else assert.ok(beginEnemy(s));
  }
  const initial=encounterState(encounter),o=initial.objective;
  console.log('HEX_OBJECTIVE_QUALITY '+JSON.stringify({encounter,objective:o?.kind??'elimination',boardSize:initial.tiles.length,enemyHP:hp(initial,'enemy'),limit:o?.limit??null,sites:o?.zone.length??0,terrainWork:o&&['construct','demolish'].includes(o.kind)?o.zone.reduce((n,p)=>n+Math.max(0,o.kind==='construct'?o.height-initial.tiles[p].h:initial.tiles[p].h-o.height),0):null,policy,outcome:s.outcome??'timeout',reason:s.resultReason,round:s.round,spent,counts,remainingHP:hp(s,'player'),enemiesRemaining:alive(s).filter(u=>u.team==='enemy').length,steps}));
 }
});


test('Fallen Architect spends remaining AP on legal damaging Lower below its elevation',()=>{
 const s=encounterState('fallenarchitect',{v:12,r:8,g:9},[]);
 const boss=alive(s).find(u=>u.role==='fallenarchitect');assert.ok(boss);
 assert.ok(beginEnemy(s));
 for(const u of alive(s).filter(u=>u.team==='enemy'))u.ap=u.id===boss.id?1:0;
 s.tiles[boss.pos].h=2;
 const heroes=alive(s).filter(u=>u.team==='player');
 for(const u of heroes){if(!s.tiles[u.pos].immutable)s.tiles[u.pos].h=0;}
 const legal=targets(s,boss.id,'lower').filter(p=>heroes.some(u=>u.pos===p)&&s.tiles[p].h<s.tiles[boss.pos].h);
 assert.ok(legal.length>0,'Expected a legal lower-elevation target');
 const before=heroes.reduce((n,u)=>n+u.hp,0);
 const result=enemyAction(s);assert.equal(result?.id,boss.id);assert.equal(result?.action,'lower');
 assert.equal(boss.ap,0);assert.equal(heroes.reduce((n,u)=>n+u.hp,0),before-1);
});


// C09: use inventories actually earned through the existing synthetic expedition
// economy, rather than hand-picked maximal stacks. Equal HP isolates build power.
test('late game Stone scaling compares earned inventories at matched milestones',()=>{
 for(const policy of ['specialist','collector','risk']){
  const run=studyCampEconomy(43,36,policy,'light',true,true,'rarity',true);
  for(const battles of [0,12,24,36]){
   const mods=battles?run.milestones.find(m=>m.battles===battles).modifiers:[];
   assert.ok(mods.every(id=>!MODIFIERS[id].requires||mods.includes(MODIFIERS[id].requires)));
   for(const encounter of ['titan','fallenarchitect']){
    const state=encounterState(encounter,{v:12,r:8,g:9},mods);
    const heroes=alive(state).filter(u=>u.team==='player');
    const specs=Object.fromEntries(heroes.map(u=>[u.id,{ap:u.ap,reserveCapacity:u.reserveCapacity??0,actions:Object.fromEntries(unitActions(state,u.id).map(a=>{const spec=actionSpec(state,u.id,a);return [a,{cost:spec.cost,range:spec.range,damage:spec.damage}];}))}]));
    const row=bossStudy(encounter,{v:12,r:8,g:9},'specialized',mods);
    assert.ok(row.steps<=160);
    console.log('HEX_LATE_POWER '+JSON.stringify({policy,battles,encounter,stones:mods.length,sets:activeStoneSets(mods),mods,specs,outcome:row.outcome,round:row.round,steps:row.steps,remaining:row.remaining,enemyRemaining:row.enemyRemaining,counts:row.counts,hazards:row.hazards,blocked:row.blocked,procs:row.procs}));
   }
  }
 }
});


// C10: measure pacing in actual combat trajectories, not hypothetical available actions.
test('combat pacing measures opening engagement, unused AP and cleanup rounds',()=>{
 const builds={base:[],terrain:['faultstrike','highground','tremor'],coordination:['faultstrike','followthrough','markedearth']};
 for(const [build,mods] of Object.entries(builds)){
  for(const encounter of ['ridge','titan','miresovereign','fallenarchitect']){
   const row=bossStudy(encounter,{v:12,r:8,g:9},'specialized',mods,true);
   const rounds=row.pacing.rounds;
   assert.ok(rounds.length>0&&rounds.length<=12);
   for(const r of rounds){assert.ok(r.playerSpent>=0&&r.unusedAP>=0);assert.equal(r.playerActions,Object.values(r.actionsByHero).reduce((n,v)=>n+v,0));}
   const totals=Object.fromEntries(['playerAP','playerActions','playerSpent','unusedAP','movement','terrain','damage','healing','enemyActions','enemyWaits','enemyDamage'].map(k=>[k,rounds.reduce((n,r)=>n+r[k],0)]));
   const idleHeroRounds={v:0,r:0,g:0};
   for(const r of rounds)for(const h of Object.keys(r.unusedByHero))if(!r.actionsByHero[h])idleHeroRounds[h]++;
   console.log('HEX_COMBAT_PACING '+JSON.stringify({encounter,build,outcome:row.outcome,round:row.round,remaining:row.remaining,firstDamage:row.pacing.firstDamage,lastEnemy:row.pacing.lastEnemy,cleanupRounds:row.pacing.lastEnemy===null?null:Math.max(0,row.round-row.pacing.lastEnemy),idleHeroRounds,totals,rounds}));
  }
 }
});


import {abilityHUD as consolidationHUD} from '../hex-hud-presentation.mjs';
import {reachable as consolidationRoutes} from '../hex-combat.mjs';
test('Ranger movement consolidation preserves distinct routes and training commands',()=>{
 const s=encounterState('ridge',{v:12,r:8,g:9},[]);
 for(const t of s.tiles){t.h=0;t.surface='grass';}
 const names=(state,enabled)=>consolidationHUD(state,'r',false,enabled).map(a=>a.action);
 assert.ok(names(s,false).includes('move'));
 assert.ok(names(s,false).includes('reposition'));
 const basic=consolidationRoutes(s,unit(s,'r'),'move'),advanced=consolidationRoutes(s,unit(s,'r'),'reposition');
 assert.ok(basic.size>0);
 const equivalent=[...basic].every(([p,path])=>JSON.stringify(path)===JSON.stringify(advanced.get(p)));
 assert.equal(names(s,true).includes('move'),!equivalent);
 assert.ok(names(s,true).includes('reposition'));
 // Retain Move when stacking movement bonuses and reducing Reposition.
 s.modifiers=['glassbow','mudbound','disruptor','trailblazer','ironstep'];
 const m=consolidationRoutes(s,unit(s,'r'),'move'),r=consolidationRoutes(s,unit(s,'r'),'reposition');
 if([...m].some(([p,path])=>JSON.stringify(path)!==JSON.stringify(r.get(p))))assert.ok(names(s,true).includes('move'));
 assert.ok(unitActions(s,'r').includes('move'),'Presentation must not remove engine commands');
});


// I03: retain historical layouts and require additional terrain investment.
test('version four objective layouts preserve legacy routes and increase terrain work',()=>{
 for(const id of ['stoneworks','hillfort']){
  const old=encounterState(id,{v:12,r:8,g:9},[],3),next=encounterState(id,{v:12,r:8,g:9},[],4);
  const work=s=>s.objective.zone.reduce((n,p)=>n+Math.abs(s.tiles[p].h-s.objective.height),0);
  assert.equal(work(old),2);assert.equal(work(next),4);
  assert.equal(next.objective.limit,old.objective.limit);
  assert.equal(next.objective.kind,old.objective.kind);
  assert.equal(next.units.filter(u=>u.team==='enemy').length,old.units.filter(u=>u.team==='enemy').length);
  // Isolate objective completion from enemy pressure; actual legal terrain commands
  // still have to complete both targets, not an elimination shortcut.
  let actions=0;
  const action=id==='stoneworks'?'lower':'raise';
  for(let round=0;round<4&&!next.outcome;round++){
   for(const p of next.objective.zone){
    while(next.tiles[p].h!==next.objective.height&&targets(next,'g',action).includes(p)){
     assert.ok(act(next,'g',action,p).ok);actions++;
     if(next.outcome)break;
    }
   }
   if(!next.outcome)unit(next,'g').ap=2;
  }
  assert.equal(actions,4);assert.equal(next.outcome,'victory');
  assert.ok(alive(next).some(u=>u.team==='enemy'));
 }
 const old=encounterState('escort',null,[],3),next=encounterState('escort',null,[],4);
 assert.deepEqual(old.coordinates[old.objective.zone[0]],[3,-1]);
 assert.deepEqual(next.coordinates[next.objective.zone[0]],[4,-2]);
 assert.equal(next.objective.limit,4);
 assert.equal(newExpedition(1,null,24).layoutVersion,11);
});


// I04: assess inventories available BEFORE the final battle, across matched seeds.
// Full policy permits all engine-legal actions; still a greedy one-action heuristic.
test('final act bosses face earned pre-finale builds across matched seeds',()=>{
 for(const seed of [17,43,211])for(const policy of ['specialist','risk']){
  const run=studyCampEconomy(seed,36,policy,'light',true,true,'rarity',true);
  const mods=run.milestones.find(m=>m.battles===32).modifiers;
  for(const encounter of ['worldbreaker','lasttitan']){
   const row=bossStudy(encounter,{v:12,r:8,g:9},'full',mods,true);
   assert.ok(row.steps<=160);
   console.log('HEX_FINAL_BOSS_POWER '+JSON.stringify({seed,policy,encounter,battles:32,mods,sets:activeStoneSets(mods),outcome:row.outcome,round:row.round,remaining:row.remaining,enemyRemaining:row.enemyRemaining,counts:row.counts,pacing:row.pacing,blocked:row.blocked,procs:row.procs}));
  }
 }
});


// I05: controlled formations reveal niches that incidental encounter samples miss.
test('situational attack niches compare clustered Volley and health-sensitive Riposte',()=>{
 function fixture(mods){
  const s=encounterState('titan',{v:12,r:8,g:9},mods);
  for(const t of s.tiles){t.h=0;t.wall=false;t.immutable=false;t.surface='grass';}
  const at=(q,r)=>s.coordinates.findIndex(c=>c[0]===q&&c[1]===r);
  for(const [id,q,r] of [['v',-1,0],['r',-2,0],['g',-2,1],['b',0,0],['m',1,-1],['b2',1,0]]){
   const u=unit(s,id);assert.ok(u,id);u.pos=at(q,r);if(u.team==='enemy')u.hp=8;
  }
  // Isolate raw attack damage from frontal protection. The Ranger and Vanguard
  // are on the same side of the primary target; face the target away from them.
  for(const u of alive(s).filter(u=>u.team==='enemy'))u.face=(facing(s,u.pos,unit(s,'r').pos)+3)%6;
  return s;
 }
 const hp=s=>s.units.filter(u=>u.team==='enemy').reduce((n,u)=>n+u.hp,0);
 function perform(s,id,a,p){const n=checkpoint(s);assert.ok(act(n,id,a,p).ok,a);return n;}
 for(const mods of [['volleyjob'],['volleyjob','widevolley','stormvolley']]){
  for(const count of [1,2,3]){
   const s=fixture(mods);
   if(count<3)unit(s,'b2').hp=0;
   if(count<2)unit(s,'m').hp=0;
   const p=unit(s,'b').pos,volley=perform(s,'r','volley',p);
   let best=0;
   for(const a of targets(s,'r','shoot')){
    const first=perform(s,'r','shoot',a);
    best=Math.max(best,hp(s)-hp(first));
    for(const b of targets(first,'r','shoot'))best=Math.max(best,hp(s)-hp(perform(first,'r','shoot',b)));
   }
   const dealt=hp(s)-hp(volley);
   assert.equal(dealt,count*(mods.includes('stormvolley')?4:3));
   if(count===3)assert.ok(dealt>best);
   console.log('HEX_SITUATIONAL_ATTACK '+JSON.stringify({ability:'volley',mods,count,damage:dealt,alternative:best,cost:actionSpec(s,'r','volley').cost}));
  }
 }
 for(const mods of [['duelist'],['duelist','duelistedge','duelistmaster']]){
  for(const health of [4,8,12]){
   const s=fixture(mods);unit(s,'v').hp=health;
   const p=unit(s,'b').pos;
   const strike=hp(s)-hp(perform(s,'v','strike',p)),riposte=hp(s)-hp(perform(s,'v','riposte',p));
   if(health<8)assert.ok(riposte>strike);
   console.log('HEX_SITUATIONAL_ATTACK '+JSON.stringify({ability:'riposte',mods,heroHP:health,targetHP:8,damage:riposte,alternative:strike,cost:actionSpec(s,'v','riposte').cost}));
  }
 }
});


test('Guardian gains cooperative Strike damage while Sentinel retains formation defense identity',()=>{
 const s=encounterState('titan',{v:12,r:8,g:9},['guardian']);
 for(const t of s.tiles){t.h=0;t.wall=false;t.immutable=false;t.surface='grass';}
 const at=(q,r)=>s.coordinates.findIndex(c=>c[0]===q&&c[1]===r);
 for(const [id,q,r] of [['v',-1,0],['r',0,-1],['g',-2,1],['b',0,0],['m',2,-1],['b2',1,1]])unit(s,id).pos=at(q,r);
 unit(s,'b').hp=9;unit(s,'b').face=0;
 const hit=mods=>{const n=checkpoint(s);n.modifiers=mods;assert.ok(act(n,'v','strike',unit(n,'b').pos).ok);return 9-unit(n,'b').hp;};
 assert.equal(hit(['guardian']),hit(['sentineljob'])+1);
 unit(s,'r').pos=at(-2,-1);
 assert.equal(hit(['guardian']),hit(['sentineljob']));
 assert.ok(unitActions(s,'v').includes('guard'));
});

test('Scout specializes in conventional movement while Pathfinder unlocks Leap',()=>{
 const s=encounterState('ridge',{v:12,r:8,g:9},[]);
 const base=actionSpec(s,'r','move').range;
 s.modifiers=['scout'];assert.equal(actionSpec(s,'r','move').range,base+1);assert.ok(!unitActions(s,'r').includes('leap'));
 s.modifiers=['scout','trailblazer'];assert.equal(actionSpec(s,'r','move').range,base+2);
 s.modifiers=['pathfinder'];assert.equal(actionSpec(s,'r','move').range,base);assert.ok(unitActions(s,'r').includes('leap'));
 s.modifiers=['pathfinder','pathfinderstride'];assert.equal(actionSpec(s,'r','move').range,base+1);
});


import {previewAction as cooperationPreview} from '../hex-combat.mjs';
test('terrain cooperation preview predicts legal follow-up and matches committed Strike bonus',()=>{
 const s=encounterState('titan',{v:12,r:8,g:9},['faultstrike']);
 for(const t of s.tiles){t.h=0;t.wall=false;t.immutable=false;t.surface='grass';}
 const at=(q,r)=>s.coordinates.findIndex(c=>c[0]===q&&c[1]===r);
 for(const [id,q,r] of [['v',-1,0],['r',-2,0],['g',-2,1],['b',0,0],['m',2,-1],['b2',1,1]])unit(s,id).pos=at(q,r);
 unit(s,'b').hp=9;unit(s,'b').face=0;
 const p=unit(s,'b').pos,preview=cooperationPreview(s,'g','lower',p);
 assert.ok(preview.ok);assert.ok(!s.combo?.b?.lowered);
 assert.deepEqual(preview.cooperation.find(c=>c.hero==='v'&&c.target==='b'),{hero:'v',action:'strike',target:'b',targetName:preview.cooperation.find(c=>c.hero==='v'&&c.target==='b').targetName,bonus:2,ready:true});
 assert.ok(act(s,'g','lower',p).ok);
 const strike=cooperationPreview(s,'v','strike',p);
 assert.ok(strike.damageDetails.some(d=>d.breakdown.some(b=>b.label==='Fault Strike'&&b.amount===2)));
 assert.ok(!cooperationPreview(s,'g','lower',p).cooperation.some(c=>c.hero==='v'&&c.target==='b'));
 assert.ok(beginEnemy(s));assert.ok(!s.combo.b);
});


test('Courier Crossing requires more than two base Geomancer moves',()=>{
 const s=encounterState('escort',null,[],4),exit=s.objective.zone[0];
 assert.ok(!targets(s,'g','move').includes(exit));
 for(const p of targets(s,'g','move')){
  const n=checkpoint(s);assert.ok(act(n,'g','move',p).ok);
  assert.ok(!targets(n,'g','move').includes(exit),'Two-action shortcut via '+n.coordinates[p]);
 }
 // No artificial objective delay: arrival still completes the encounter.
 const n=checkpoint(s);unit(n,'g').pos=n.coordinates.findIndex(c=>c[0]===3&&c[1]===-2);
 assert.ok(act(n,'g','move',exit).ok);assert.equal(n.outcome,'victory');
});


test('Volley improves the entry Job without raising completed specialization damage or enemy damage',()=>{
 const s=encounterState('titan',null,['volleyjob']);
 assert.equal(actionSpec(s,'r','volley').damage,3);
 assert.equal(actionSpec(s,'r','volley').range,4);
 assert.equal(actionSpec(s,'r','volley').cost,2);
 s.modifiers.push('stormvolley');assert.equal(actionSpec(s,'r','volley').damage,4);
 s.modifiers.push('widevolley');assert.equal(actionSpec(s,'r','volley').damage,4);
 assert.equal(actionSpec(s,'r','volley').range,6);
 assert.equal(actionSpec(s,'b','volley').damage,2);
});

test('advancing enemy takes a safe detour where direct progress is blocked; sentinel holds',()=>{
 const s=encounterState('titan',null,[]);
 for(const t of s.tiles){t.h=0;t.wall=true;t.immutable=true;t.surface='grass';}
 const at=(q,r)=>s.coordinates.findIndex(c=>c[0]===q&&c[1]===r);
 // A narrow corridor begins with a lateral step and then turns toward the hero.
 const corridor=[[-2,0],[-2,1],[-2,2],[-1,2],[0,2],[1,1],[2,0],[3,0]];
 for(const [q,r] of corridor){const t=s.tiles[at(q,r)];t.wall=false;t.immutable=false;}
 for(const u of s.units){if(!['v','b'].includes(u.id)){u.hp=0;u.ap=0;}}
 const e=unit(s,'b');e.pos=at(-2,0);e.role='breaker';e.ap=1;
 unit(s,'v').pos=at(3,0);
 s.phase='enemy';
 // Restrict initial movement budget to the first two cells with mud.
 s.tiles[at(-2,1)].surface='mud';s.tiles[at(-2,2)].surface='mud';
 const before=checkpoint(s),start=e.pos;
 const result=enemyAction(s);
 assert.equal(result.action,'move');assert.notEqual(e.pos,start);assert.equal(e.hp,unit(before,'b').hp);
 const hold=checkpoint(before);unit(hold,'b').role='sentinel';
 assert.equal(enemyAction(hold).action,'wait');assert.equal(unit(hold,'b').pos,start);
});


// Q05: the signature move must be considered even without a fall or collision.
test('Worldbreaker uses superior signature displacement on flat open terrain',()=>{
 const s=encounterState('worldbreaker',{v:12,r:8,g:9},[]);
 for(const t of s.tiles){t.h=0;t.wall=false;t.immutable=false;t.surface='grass';}
 const at=(q,r)=>s.coordinates.findIndex(c=>c[0]===q&&c[1]===r);
 for(const [id,q,r] of [['b',0,0],['v',-1,0],['r',-3,1],['g',-3,2],['sh',2,-1],['bo',2,1]])unit(s,id).pos=at(q,r);
 assert.ok(beginEnemy(s));for(const u of alive(s).filter(u=>u.team==='enemy'))u.ap=u.id==='b'?1:0;
 assert.ok(targets(s,'b','shove').includes(unit(s,'v').pos));
 const before=unit(s,'v').hp,result=enemyAction(s);
 assert.deepEqual(result,{id:'b',action:'shove'});
 assert.equal(unit(s,'v').pos,at(-2,0));assert.equal(before-unit(s,'v').hp,4);
});

test('Q05 boss roster reports signature actions across matched base and developed squads',()=>{
 const acts=[['warden','rustwarden'],['oracle','glassoracle','miresovereign'],['titan','gravelord','fallenarchitect'],['marshal','siegekeeper'],['tempest','thunderhand','drownedcolossus'],['colossus','riftwarden','oathkeeper'],['obsidian','ashmarshal'],['ashqueen','voidoracle'],['worldbreaker','lasttitan']];
 // Keep inventories matched within an act. These are diagnostic snapshots,
 // not claims of typical rewards earned by a human player.
 for(const [index,ids] of acts.entries()){
  const build=index===0?[]:index<3?['edge','sight','reach']:['edge','sight','reach','faultstrike','followthrough','markedearth'];
  for(const id of ids){
   const initial=encounterState(id),enemies=alive(initial).filter(u=>u.team==='enemy');
   for(const [label,mods] of [['base',[]],['stageSnapshot',build]]){
    const row=bossStudy(id,{v:12,r:8,g:9},'full',mods,true);
    assert.ok(row.steps<=160);assert.ok(row.remaining>=0&&row.remaining<=29);
    console.log('HEX_BOSS_CATALOG '+JSON.stringify({act:index+1,id,build:label,mods,roles:enemies.map(u=>({id:u.id,role:u.role??u.kind,kind:u.kind,hp:u.hp,height:initial.tiles[u.pos].h,actions:unitActions(initial,u.id)})),outcome:row.outcome,round:row.round,remaining:row.remaining,counts:row.counts,waits:row.waits,hazards:row.hazards,blocked:row.blocked,pacing:row.pacing}));
   }
  }
 }
});


// S04-C: a boss can follow a legal multi-action route out of a depression,
// even when the first movement increases distance. Sealed terrain still wins.
test('signature bosses recover through legal climbing routes but respect sealed depressions',()=>{
 for(const role of ['gravelord','lasttitan','worldbreaker','riftwarden','obsidian']){
  const s=encounterState('worldbreaker',null,[]);
  const at=(q,r)=>s.coordinates.findIndex(c=>c[0]===q&&c[1]===r);
  for(const t of s.tiles){t.h=0;t.wall=true;t.immutable=true;t.surface='grass';}
  const corridor=[[-2,0,-2],[-2,1,-1],[-2,2,0],[-1,2,0],[0,2,0],[1,1,0],[2,0,0],[3,0,0]];
  for(const [q,r,h] of corridor){const t=s.tiles[at(q,r)];t.wall=false;t.immutable=false;t.h=h;}
  for(const u of s.units)if(!['b','v'].includes(u.id)){u.hp=0;u.ap=0;}
  const b=unit(s,'b'),v=unit(s,'v');b.role=role;b.pos=at(-2,0);v.pos=at(3,0);
  s.phase='enemy';b.ap=1;
  const sealed=checkpoint(s);sealed.tiles[at(-2,1)].wall=true;
  const start=b.pos,health=b.hp,legal=targets(s,'b','move');
  const result=enemyAction(s);
  assert.equal(result.action,'move',role);
  assert.ok(legal.includes(b.pos),role);
  assert.notEqual(b.pos,start,role);
  assert.equal(b.hp,health,role);
  assert.equal(b.ap,0,role);
  assert.equal(enemyAction(sealed).action,'wait',role);
  assert.equal(unit(sealed,'b').pos,start,role);
  let attacks=0;
  for(let i=0;i<8&&!s.outcome;i++){
   b.ap=1;
   const choice=enemyAction(s);
   if(['strike','shove'].includes(choice?.action)){attacks++;break;}
  }
  assert.ok(attacks,role+' should eventually engage');
 }
});

// S04-E: a cliff is expensive, not an impassable wall.
test('universal Climb crosses one uphill hex at two AP without fall damage',()=>{
 const s=encounterState('worldbreaker',null,[]);
 const at=(q,r)=>s.coordinates.findIndex(c=>c[0]===q&&c[1]===r);
 for(const t of s.tiles){t.h=0;t.wall=true;t.immutable=true;t.surface='grass';}
 for(const u of s.units)if(!['b','v'].includes(u.id)){u.hp=0;u.ap=0;}
 const b=unit(s,'b'),v=unit(s,'v');b.pos=at(0,0);v.pos=at(2,0);
 const landing=at(1,0),other=at(0,1);
 for(const p of [b.pos,v.pos,landing,other])s.tiles[p].wall=false;
 s.tiles[b.pos].h=-2;s.tiles[landing].h=2;s.tiles[landing].surface='mud';s.tiles[other].h=-2;
 s.phase='enemy';b.ap=1;assert.ok(!targets(s,b.id,'climb').includes(landing));
 b.ap=2;assert.deepEqual(targets(s,b.id,'climb'),[landing]);
 assert.ok(!targets(s,b.id,'move').includes(landing));
 const before=b.hp;assert.ok(act(s,b.id,'climb',landing).ok);assert.equal(b.ap,0);assert.equal(b.hp,before);assert.equal(b.pos,landing);
});
test('trapped bosses and sentinels can spend two AP escaping a steep depression',()=>{
 for(const role of ['worldbreaker','sentinel','glassoracle']){
  const s=encounterState('worldbreaker',null,[]),at=(q,r)=>s.coordinates.findIndex(c=>c[0]===q&&c[1]===r);
  for(const t of s.tiles){t.h=0;t.wall=true;t.immutable=true;t.surface='grass';}
  for(const u of s.units)if(!['b','v'].includes(u.id)){u.hp=0;u.ap=0;}
  const b=unit(s,'b'),v=unit(s,'v');b.role=role;b.pos=at(0,0);v.pos=at(2,0);const landing=at(1,0);
  for(const p of [b.pos,v.pos,landing])s.tiles[p].wall=false;
  s.tiles[b.pos].h=-2;s.tiles[landing].h=2;s.phase='enemy';b.ap=2;
  assert.equal(enemyAction(s).action,'climb',role);assert.equal(b.pos,landing,role);assert.equal(b.ap,0,role);
 }
});

// S04-G: prefer a cheaper normal route to engagement over an expensive cliff.
test('boss engagement compares normal movement and Climb by AP cost',()=>{
 for(const shortcut of [true,false]){
  const s=encounterState('worldbreaker',null,[]),at=(q,r)=>s.coordinates.findIndex(c=>c[0]===q&&c[1]===r);
  for(const t of s.tiles){t.h=0;t.wall=true;t.immutable=true;t.surface='grass';}
  for(const u of s.units)if(!['b','v'].includes(u.id)){u.hp=0;u.ap=0;}
  const b=unit(s,'b'),v=unit(s,'v');b.pos=at(0,0);v.pos=at(2,0);b.role='worldbreaker';
  const landing=at(1,0),ramp=at(0,1);
  for(const p of [b.pos,v.pos,landing,ramp])s.tiles[p].wall=false;
  s.tiles[b.pos].h=-2;s.tiles[ramp].h=-1;s.tiles[landing].h=shortcut?0:2;s.tiles[v.pos].h=shortcut?0:2;
  s.phase='enemy';b.ap=2;
  const choice=enemyAction(s);
  assert.equal(choice.action,shortcut?'move':'climb');assert.equal(b.pos,landing);assert.equal(b.ap,shortcut?1:0);
 }
});

// S04-H: terrain denial exchanges AP; banked AP can preserve an attack.
test('two legal Lower actions force Climb but a banked AP enables a follow-up attack',()=>{
 for(const banked of [0,1]){
  const s=encounterState('worldbreaker',null,[]),at=(q,r)=>s.coordinates.findIndex(c=>c[0]===q&&c[1]===r);
  for(const t of s.tiles){t.h=0;t.wall=true;t.immutable=true;t.surface='grass';}
  for(const u of s.units)if(!['b','g'].includes(u.id)){u.hp=0;u.ap=0;}
  const b=unit(s,'b'),g=unit(s,'g'),landing=at(1,0);
  b.pos=at(0,0);g.pos=at(2,0);b.role='worldbreaker';b.reserve=banked;g.ap=2;
  for(const p of [b.pos,g.pos,landing]){s.tiles[p].wall=false;s.tiles[p].immutable=false;}
  s.phase='player';
  assert.ok(act(s,g.id,'lower',b.pos).ok);assert.ok(act(s,g.id,'lower',b.pos).ok);
  assert.equal(g.ap,0);assert.equal(s.tiles[b.pos].h,-2);
  assert.ok(beginEnemy(s));assert.equal(b.ap,2+banked);assert.equal(b.reserve,0);
  assert.equal(enemyAction(s).action,'climb');assert.equal(b.pos,landing);assert.equal(b.ap,banked);
  if(banked){assert.ok(['strike','shove'].includes(enemyAction(s).action));assert.equal(b.ap,0);}
  else{enemyAction(s);assert.ok(s.outcome||s.phase==='player');}
 }
});

// S04-J: preserve the original policy as a matched control; only the new
// diagnostic values Climb and future Stone Toss firing opportunities.
test('post-Climb stalemate diagnostic compares original and climb-aware player policies',()=>{
 for(const id of ['glassoracle','colossus','worldbreaker','lasttitan'])for(const mods of [[],['edge','sight','reach','faultstrike','followthrough','markedearth']])for(const policy of ['full','climbAware']){
  const row=bossStudy(id,{v:12,r:8,g:9},policy,mods,true);
  assert.ok(row.steps<=160);assert.ok(row.remaining>=0&&row.remaining<=29);
  console.log('HEX_CLIMB_REASSESS '+JSON.stringify({id,mods,policy,outcome:row.outcome,round:row.round,remaining:row.remaining,enemyRemaining:row.enemyRemaining,counts:row.counts,waits:row.waits,pacing:row.pacing}));
 }
});

// S04-K: distinguish productive movement from exposure to retaliation.
test('risk-aware diagnostic compares threatened movement across stalled encounters',()=>{
 for(const id of ['glassoracle','colossus','lasttitan'])for(const mods of [[],['edge','sight','reach','faultstrike','followthrough','markedearth']]){
  const row=bossStudy(id,{v:12,r:8,g:9},'riskAware',mods,true);
  assert.ok(row.steps<=160);assert.ok(row.remaining>=0&&row.remaining<=29);
  console.log('HEX_RISK_REASSESS '+JSON.stringify({id,mods,outcome:row.outcome,round:row.round,remaining:row.remaining,enemyRemaining:row.enemyRemaining,counts:row.counts,waits:row.waits}));
 }
});

// S04-L: search the actual stalled state, rather than an invented fixture.
import {plan as recoverabilityPlan,replay as recoverabilityReplay} from '../hex-planner.mjs';
test('bounded recoverability search probes actual risk-aware stalemates',()=>{
 for(const [id,mods] of [['glassoracle',[]],['glassoracle',['edge','sight','reach','faultstrike','followthrough','markedearth']],['colossus',[]]]){
  const row=bossStudy(id,{v:12,r:8,g:9},'riskAware',mods);
  if(!row.stalledState){console.log('HEX_RECOVERY '+JSON.stringify({id,mods,initialOutcome:row.outcome}));continue;}
  const state=row.stalledState;
  const result=recoverabilityPlan(state,{width:10,maxDepth:24,maxNodes:4500,policy:'baseline'});
  if(result.status==='victory')assert.equal(recoverabilityReplay(state,result.steps).outcome,'victory');
  console.log('HEX_RECOVERY '+JSON.stringify({id,mods,initialRound:state.round,phase:state.phase,units:alive(state).map(u=>({id:u.id,kind:u.kind,role:u.role,hp:u.hp,ap:u.ap,pos:state.coordinates[u.pos],height:state.tiles[u.pos].h})),result}));
 }
});

// S04-M: retain the verified cooperative solutions as permanent regression contracts.
// A lone, critically wounded survivor is a separate question from squad accessibility.
test('Glass Oracle and Colossus stalled squads retain verified same-turn recovery',()=>{
 for(const [id,expected] of [['glassoracle',['move','raise','strike','strike']],['colossus',['reposition','shoot','shoot']]]){
  const row=bossStudy(id,{v:12,r:8,g:9},'riskAware',[]);
  if(row.outcome==='victory')continue;
  assert.ok(row.stalledState,id+' must remain recoverable');
  const state=row.stalledState,initialHP=alive(state).filter(u=>u.team==='player').reduce((n,u)=>n+u.hp,0);
  const result=recoverabilityPlan(state,{width:10,maxDepth:24,maxNodes:4500,policy:'baseline'});
  assert.equal(result.status,'victory',id);
  const after=recoverabilityReplay(state,result.steps);
  assert.equal(after.outcome,'victory',id);assert.equal(after.round,state.round,id);
  assert.equal(alive(after).filter(u=>u.team==='player').reduce((n,u)=>n+u.hp,0),initialHP,id);
  console.log('HEX_RECOVERY_CONTRACT '+JSON.stringify({id,expected,actual:result.steps.map(c=>c.action??c.kind)}));
 }
});

// S04-O: mobile ranged roles can seek a firing lane via a lateral route.
test('mobile ranged enemies pursue legal firing lanes around obstructions',()=>{
 for(const [kind,role,attack] of [['marksman','marksman','shoot'],['marksman','glassoracle','shoot'],['saboteur','saboteur','pinning']]){
  const s=encounterState('worldbreaker',null,[]),at=(q,r)=>s.coordinates.findIndex(c=>c[0]===q&&c[1]===r);
  for(const t of s.tiles){t.h=0;t.wall=true;t.immutable=true;t.surface='grass';}
  for(const u of s.units)if(!['b','v'].includes(u.id)){u.hp=0;u.ap=0;}
  const b=unit(s,'b'),v=unit(s,'v');b.kind=kind;b.role=role;b.hp=5;b.pos=at(-2,0);v.pos=at(2,0);
  for(const [q,r] of [[-2,0],[-2,1],[-2,2],[-1,2],[0,2],[1,1],[2,0]])s.tiles[at(q,r)].wall=false;
  s.phase='enemy';b.ap=2;
  assert.equal(targets(s,b.id,attack).length,0,role);
  const sealed=checkpoint(s);sealed.tiles[at(-2,1)].wall=true;
  assert.equal(enemyAction(sealed).action,'wait',role);
  const stationary=checkpoint(s);unit(stationary,b.id).role='sentinel';
  assert.equal(enemyAction(stationary).action,'wait',role+' stationary');
  let fired=false;
  for(let i=0;i<8&&!s.outcome;i++){
   b.ap=2;const choice=enemyAction(s);
   if(choice.action===attack){fired=true;break;}
   assert.ok(['reposition','climb'].includes(choice.action),role+' '+choice.action);
  }
  assert.ok(fired,role+' should establish a firing lane');
 }
});

// S04-P: distinguish inaccessible firing lanes from a policy that refuses a damaging descent.
import {routes as pursuitRoutes,reason as pursuitReason,clearLine as pursuitLine} from '../hex-combat.mjs';
test('stalled ranged encounter reports safe and damaging engagement routes',()=>{
 for(const [id,mods] of [['glassoracle',[]],['glassoracle',['edge','sight','reach','faultstrike','followthrough','markedearth']],['colossus',[]]]){
  const row=bossStudy(id,{v:12,r:8,g:9},'riskAware',mods);if(!row.stalledState)continue;
  const s=checkpoint(row.stalledState);assert.ok(beginEnemy(s));
  for(const u of alive(s).filter(u=>u.team==='enemy'&&u.kind==='marksman')){
   const foes=alive(s).filter(v=>v.team==='player'),queue=[{pos:u.pos,cost:0,damage:0,path:[]}],best=new Map([[u.pos,0]]),firing=[];
   const probe=checkpoint(s),actor=unit(probe,u.id);actor.ap=3;
   while(queue.length){queue.sort((a,b)=>a.cost-b.cost||a.pos-b.pos);const n=queue.shift();if(n.cost!==best.get(n.pos))continue;actor.pos=n.pos;
    if(foes.some(v=>!pursuitReason(probe,u.id,'shoot',v.pos)))firing.push(n);
    for(const action of ['reposition','climb'])for(const [p,r] of pursuitRoutes(probe,actor,action)){
     const damage=n.damage+r.damage;if(damage>=u.hp)continue;
     const cost=n.cost+actionSpec(probe,u.id,action).cost+damage*10-n.damage*10;
     if(cost>=(best.get(p)??Infinity))continue;best.set(p,cost);queue.push({pos:p,cost,damage,path:[...n.path,{action,target:p,damage:r.damage}]});
    }
   }
   const choice=enemyAction(checkpoint(s));
   console.log('HEX_RANGED_ROUTE '+JSON.stringify({id,mods,actor:u.id,position:s.coordinates[u.pos],hp:u.hp,ap:u.ap,foes:foes.map(v=>({id:v.id,pos:s.coordinates[v.pos],line:pursuitLine(s,u.pos,v.pos)})),reachable:best.size,safeFiring:firing.filter(n=>!n.damage).length,damagingFiring:firing.filter(n=>n.damage).length,bestFiring:firing[0]??null,choice}));
   assert.ok(best.size<=s.tiles.length);
  }
 }
});

// S04-Q: a minor descent is worthwhile only with a legal follow-up shot.
test('ranged descent accepts one damage only when a same-turn shot is possible',()=>{
 const fixture=encounterState('glassoracle',null,[]);for(const u of fixture.units)if(!['m','v'].includes(u.id)){u.hp=0;u.ap=0;}
 const fm=unit(fixture,'m'),fv=unit(fixture,'v');fm.pos=fixture.coordinates.findIndex(c=>c[0]===2&&c[1]===-1);fv.pos=fixture.coordinates.findIndex(c=>c[0]===-1&&c[1]===0);fm.hp=6;fm.ap=3;fixture.phase='enemy';
 assert.equal(targets(fixture,'m','shoot').length,0);
 const low=checkpoint(fixture);unit(low,'m').hp=1;assert.equal(enemyAction(low).action,'wait');
 const short=checkpoint(fixture);unit(short,'m').ap=1;assert.equal(enemyAction(short).action,'wait');
 assert.equal(enemyAction(fixture).action,'reposition');assert.equal(fm.hp,5);let next=enemyAction(fixture);if(next.action==='reposition'){assert.equal(fm.hp,5);next=enemyAction(fixture);}assert.equal(next.action,'shoot');assert.equal(fm.hp,5);
});


// S05-A: shared recovery must not erase base squad mechanical identity.
test('base squad preserves distinct combat tools alongside universal Climb',()=>{
 const s=encounterState('ridge',null,[]);
 for(const [id,expected] of [['v',['move','strike','shove','climb']],['r',['move','shoot','reposition','climb']],['g',['move','raise','lower','climb']]]){
  assert.deepEqual([...unitActions(s,id)].sort(),expected.sort());
  assert.equal(actionSpec(s,id,'climb').cost,2);
  assert.equal(actionSpec(s,id,'climb').range,1);
 }
 assert.equal(actionSpec(s,'r','reposition').cost,1);
 assert.ok(actionSpec(s,'r','reposition').range>actionSpec(s,'r','move').range);
 assert.equal(actionSpec(s,'v','strike').range,1);
 assert.ok(actionSpec(s,'r','shoot').range>actionSpec(s,'v','strike').range);
 assert.equal(actionSpec(s,'g','raise').delta,1);
 assert.equal(actionSpec(s,'g','lower').delta,-1);
 const solo=checkpoint(s);solo.campaignRules=14;unit(solo,'v').hp=0;unit(solo,'r').hp=0;
 assert.ok(unitActions(solo,'g').includes('pebble'));
 assert.ok(!unitActions(s,'g').includes('pebble'));
});


// S05-B3: Lunge is reach, Strike is close-range exploitation. Keep both
// available even when their unmodified damage matches.
test('Lancer retains distinct reach, terrain cooperation and lethal Strike refund',()=>{
 const base=encounterState('ridge',null,['lancer']);
 for(const t of base.tiles){t.h=0;t.wall=false;t.immutable=false;t.surface='grass';}
 const at=(q,r)=>base.coordinates.findIndex(c=>c[0]===q&&c[1]===r);
 const v=unit(base,'v'),foe=alive(base).find(u=>u.team==='enemy');
 for(const u of base.units)if(u.id!==v.id&&u.id!==foe.id&&u.id!=='g'){u.hp=0;u.ap=0;}
 v.pos=at(-1,0);v.ap=2;foe.pos=at(1,0);foe.hp=6;unit(base,'g').pos=at(-1,1);
 assert.ok(targets(base,'v','lunge').includes(foe.pos));
 assert.ok(!targets(base,'v','strike').includes(foe.pos));
 foe.pos=at(0,0);
 const damageWith=(state,action)=>{const n=checkpoint(state),before=unit(n,foe.id).hp;assert.ok(act(n,'v',action,foe.pos).ok);return before-unit(n,foe.id).hp;};
 assert.equal(damageWith(base,'strike'),damageWith(base,'lunge'));
 const lowered=checkpoint(base);assert.ok(act(lowered,'g','lower',foe.pos).ok);
 assert.equal(damageWith(lowered,'strike'),damageWith(lowered,'lunge')+1);
 lowered.modifiers.push('faultstrike');
 assert.equal(damageWith(lowered,'strike'),damageWith(lowered,'lunge')+2);
 const lethal=checkpoint(base);lethal.modifiers.push('pursuit');unit(lethal,foe.id).hp=1;
 const strike=checkpoint(lethal),lunge=checkpoint(lethal);
 assert.ok(act(strike,'v','strike',foe.pos).ok);assert.ok(act(lunge,'v','lunge',foe.pos).ok);
 assert.equal(unit(strike,'v').ap,2);assert.equal(unit(lunge,'v').ap,1);
 assert.ok(unitActions(base,'v').includes('strike')&&unitActions(base,'v').includes('lunge'));
});
