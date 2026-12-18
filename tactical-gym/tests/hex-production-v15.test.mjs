import {routeIntelligence} from '../hex-route-intelligence.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {newExpedition,routeOptions,routePreview,objectiveEligible,settleBattle,chooseReward,rewardOptions,campOptions,chooseCamp,enterNode,validExpedition,encounterEntry} from '../hex-expedition.mjs';
import {encounterState,V15_ENCOUNTER_IDS,ENCOUNTERS,encounterMetadata} from '../hex-encounters.mjs';
import {PRODUCTION_LAYOUTS_V15,FORMATION_CANDIDATES_V15} from '../hex-production-layouts-v15.mjs';
import {GEOMETRY_CANDIDATES_A5,DEPLOYMENT_DRAFTS_A5,ENEMY_DEPLOYMENT_DRAFTS_A5,MISSION_DRAFTS_A5} from '../hex-geometry-candidates-a5.mjs';
import {validState,distance,unitActions,actionSpec,reason,routes,targets,beginEnemy} from '../hex-combat.mjs';

test('V15 static encounters preserve screened geometry and historical gating',()=>{
 for(const row of [...PRODUCTION_LAYOUTS_V15,...FORMATION_CANDIDATES_V15,...GEOMETRY_CANDIDATES_A5,...DEPLOYMENT_DRAFTS_A5,...ENEMY_DEPLOYMENT_DRAFTS_A5,...MISSION_DRAFTS_A5]){
  const id='v15-'+row.id;
  assert.throws(()=>encounterState(id,null,[],14));
  const s=encounterState(id,null,[],15);
  const expected=encounterState(row.base,null,[],14,row.layout);
  assert.deepEqual(s,{...expected,encounter:id});
  assert.ok(validState(s));
 }
});
test('V15 seeded route pool coverage, eligibility and previews',()=>{
 const offered=new Set(),counts={mission:0,combat:0};
 for(let seed=1;seed<=48;seed++){
  const r=newExpedition(seed,null,36);
  r.status='route';
  for(let stage=0;stage<35;stage++){
   r.stage=stage;r.layoutVersion=14;
   const old=routeOptions(r);
   r.layoutVersion=15;
   const options=routeOptions(r),next=stage+1;
   assert.deepEqual(routeOptions(r),options);
   if(next%4===3)assert.deepEqual(options,old);
   if(next<4&&next%4===1)for(const id of options)assert.ok(!['construct','demolish','rescue','patrol'].includes(routePreview(r,id).battle.objective?.kind));
   for(const id of options.filter(id=>V15_ENCOUNTER_IDS.includes(id))){
    offered.add(id);counts[next%4===1?'mission':'combat']++;
    assert.ok(objectiveEligible(id,r.hp));
    const p=routePreview(r,id);
    assert.ok(validState(p.battle),id);
    assert.equal(p.battle.encounter,id);
    assert.equal(p.stage,next);
   }
   const hp=r.hp;r.hp={...hp,g:0};
   for(const id of routeOptions(r))assert.ok(objectiveEligible(id,r.hp),id);
   r.hp=hp;
  }
 }
 console.log('S05_E7E5_COVERAGE '+JSON.stringify({offered:offered.size,total:V15_ENCOUNTER_IDS.length,counts,missing:V15_ENCOUNTER_IDS.filter(id=>!offered.has(id))}));
 assert.ok(counts.mission>0&&counts.combat>0);
 assert.deepEqual(V15_ENCOUNTER_IDS.filter(id=>!offered.has(id)),[],'Registered encounters never offered in seeded campaign routes');
});

test('V15 full expedition progression and JSON save round trips',()=>{
 const entered=new Set();let transitions=0;
 for(let seed=1;seed<=24;seed++){
  let r=newExpedition(seed,null,36);r.layoutVersion=15;
  for(let stage=0;stage<36;stage++){
   assert.equal(r.stage,stage);
   assert.ok(validExpedition(r));
   r.battle.outcome='victory';
   assert.ok(settleBattle(r));
   const rewards=rewardOptions(r);
   assert.ok(chooseReward(r,rewards.includes('recover')?'recover':rewards[0]));
   if(stage===35){assert.equal(r.status,'victory');break;}
   for(let i=0;campOptions(r).length&&i<4;i++){
    const offers=campOptions(r);
    assert.ok(chooseCamp(r,offers.find(o=>o.id==='leave')?.id??offers[0].id));
   }
   assert.equal(campOptions(r).length,0);
   const options=routeOptions(r);
   assert.ok(options.length);
   const fresh=options.filter(id=>V15_ENCOUNTER_IDS.includes(id)&&!entered.has(id));
   const id=fresh[0]??options[(seed+stage)%options.length];
   const preview=routePreview(r,id);
   assert.ok(enterNode(r,id));
   assert.deepEqual(r.battle,preview.battle);
   if(V15_ENCOUNTER_IDS.includes(id))entered.add(id);
   const restored=JSON.parse(JSON.stringify(r));
   assert.ok(validExpedition(restored));
   assert.deepEqual(restored.battle,encounterEntry(restored));
   r=restored;transitions++;
  }
 }
 assert.equal(transitions,840);
 assert.deepEqual(V15_ENCOUNTER_IDS.filter(id=>!entered.has(id)),[],'Registered encounters never entered during sampled progression');
 console.log('S05_E7E8_PROGRESSION '+JSON.stringify({transitions,entered:entered.size,missing:V15_ENCOUNTER_IDS.filter(id=>!entered.has(id))}));
});

test('V15 production activation covers every new expedition length',()=>{
 for(const length of [12,24,36]){
  const r=newExpedition(17,null,length);
  assert.equal(r.layoutVersion,15);
  assert.ok(validExpedition(r));
  assert.deepEqual(r.battle,encounterEntry(r));
  assert.deepEqual(r.battle.tiles,encounterState('ridge',null,[],14).tiles);
 }
});

test('A3 production battlefield footprint and route exposure across expedition lengths',()=>{
 const ids=[...V15_ENCOUNTER_IDS],sources=new Map([...PRODUCTION_LAYOUTS_V15,...FORMATION_CANDIDATES_V15,...GEOMETRY_CANDIDATES_A5,...DEPLOYMENT_DRAFTS_A5,...ENEMY_DEPLOYMENT_DRAFTS_A5,...MISSION_DRAFTS_A5].map(row=>['v15-'+row.id,row]));
 const library=ids.map(id=>{
  const row=sources.get(id)??sources.get(id.replace(/-elimination$/,''));
  assert.ok(row,'No source geometry for '+id);
  const {radius,omit=[]}=row.layout;
  const distance=([q,r])=>Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r));
  const state=encounterState(id,null,[],15);
  assert.ok(validState(state),id);
  assert.equal(Object.keys(state.tiles).length,1+3*radius*(radius+1)-omit.length,id);
  return {id,archetype:row.archetype,objective:state.objective?.kind??'elimination',adaptation:id.endsWith('-elimination'),tiles:Object.keys(state.tiles).length,interior:omit.some(p=>distance(p)<radius),perimeter:omit.some(p=>distance(p)===radius)};
 });
 const byId=new Map(library.map(row=>[row.id,row]));
 assert.equal(byId.size,ids.length);
 const exposure=[];
 for(const length of [12,24,36]){
  const counts={},sizes={};let offers=0;
  for(let seed=1;seed<=32;seed++){
   const r=newExpedition(seed,null,length);r.status='route';
   for(let stage=0;stage<length-1;stage++){
    r.stage=stage;
    for(const id of routeOptions(r)){
     if(!id.startsWith('v15-'))continue;
     const row=byId.get(id);assert.ok(row,'Offered expanded encounter missing from audit: '+id);
     assert.equal(row.objective==='elimination',(stage+1)%4!==1,'Wrong slot type for '+id);
     counts[id]=(counts[id]??0)+1;sizes[row.tiles]=(sizes[row.tiles]??0)+1;offers++;
    }
   }
  }
  assert.ok(offers>0);
  assert.ok(Object.keys(counts).length>=20,'Expanded library coverage regressed for '+length);
  const missing=ids.filter(id=>!counts[id]);
  const missingAdaptations=library.filter(row=>row.adaptation&&!counts[row.id]).map(row=>row.id);
  assert.deepEqual(missingAdaptations,[],'Elimination adaptations missing from expedition length '+length);
  if(length>=24)assert.deepEqual(missing,[],'Expanded encounters missing from expedition length '+length);
  const newSeen=library.filter(row=>row.adaptation&&counts[row.id]).length;
  const topTwo=Object.values(counts).sort((a,b)=>b-a).slice(0,2).reduce((n,x)=>n+x,0)/offers;
  exposure.push({length,offers,distinct:Object.keys(counts).length,newSeen,topTwo,sizes,counts,missing});
 }
 console.log('A3_BATTLEFIELD_EXPOSURE '+JSON.stringify({library,exposure}));
});

test('A4 formation inventory measures authored player and enemy spacing',()=>{
 const distance=(a,b)=>Math.max(Math.abs(a[1]-b[1]),Math.abs(a[2]-b[2]),Math.abs(a[1]+a[2]-b[1]-b[2]));
 const pairs=units=>units.flatMap((a,i)=>units.slice(i+1).map(b=>distance(a,b)));
 const rows=PRODUCTION_LAYOUTS_V15.map(row=>{
  const {players,enemies}=row.layout;
  assert.equal(players.length,3,row.id);
  assert.ok(enemies.length>0,row.id);
  const positions=[...players,...enemies].map(u=>u.slice(1,3).join(','));
  assert.equal(new Set(positions).size,positions.length,row.id);
  const p=pairs(players),e=pairs(enemies);
  return {id:row.id,opening:row.opening,playerSpacing:p,enemySpacing:e.sort((a,b)=>a-b),nearest:Math.min(...players.flatMap(p=>enemies.map(e=>distance(p,e))))};
 });
 const openings={};
 for(const row of rows)openings[row.opening]=(openings[row.opening]??0)+1;
 console.log('A4_FORMATION_INVENTORY '+JSON.stringify({rows,openings,playerSignatures:new Set(rows.map(r=>r.playerSpacing.join(','))).size,enemySignatures:new Set(rows.map(r=>r.enemySpacing.join(','))).size}));
});

test('A4 runtime deployment audit measures opening pressure and cohesion',()=>{
 // Full health, no stones, starting tiles only. Enemy opportunities are
 // legal actions on an unchanged board, not predictions of AI decisions.
 const measure=id=>{
  const s=encounterState(id,null,[],15);
  assert.ok(validState(s),id);
  const players=s.units.filter(u=>u.team==='player'&&u.hp>0);
  const enemies=s.units.filter(u=>u.team==='enemy'&&u.hp>0);
  const heroes=['v','r','g'].map(id=>players.find(u=>u.id===id));
  assert.ok(heroes.every(Boolean)&&enemies.length,id);
  const d=(a,b)=>distance(s,a.pos,b.pos);
  const h=u=>s.tiles[u.pos].h;
  const nearest=(u,others)=>Math.min(...others.map(v=>d(u,v)));
  const cohesion=units=>{
   const pairs=units.flatMap((a,i)=>units.slice(i+1).map(b=>d(a,b)));
   return {span:Math.max(0,...pairs),adjacent:pairs.filter(n=>n===1).length,
    isolated:units.filter(u=>nearest(u,units.filter(v=>v!==u))>2).map(u=>u.id)};
  };
  const pressure=(state,actors,opponents)=>actors.map(u=>{
   const actions=unitActions(state,u.id);
   const attacks=actions.filter(a=>{
    const spec=actionSpec(state,u.id,a);
    return a==='lower'||(spec.target==='enemy'&&spec.damage>0);
   });
   const threatened=opponents.filter(v=>attacks.some(a=>reason(state,u.id,a,v.pos)===null));
   const safe=new Set();
   for(const a of actions.filter(a=>['move','reposition','climb','leap','dash'].includes(a))){
    if(actionSpec(state,u.id,a).cost>u.ap)continue;
    if(a==='leap'||a==='dash'){for(const p of targets(state,u.id,a))safe.add(p);}
    else for(const [p,r] of routes(state,u,a))if(!r.damage)safe.add(p);
   }
   return {id:u.id,targets:threatened.map(v=>v.id),safe:safe.size};
  });
  const playerPressure=pressure(s,heroes,enemies);
  const enemyState=structuredClone(s);
  assert.ok(beginEnemy(enemyState),id);
  const enemyPressure=pressure(enemyState,enemyState.units.filter(u=>u.team==='enemy'&&u.hp>0),heroes);
  const engagement=heroes.map(u=>nearest(u,enemies));
  const meanHeight=units=>units.reduce((n,u)=>n+h(u),0)/units.length;
  return {id,objective:s.objective?.kind??'elimination',players:cohesion(heroes),enemies:cohesion(enemies),
   engagement,playerHeight:meanHeight(heroes),enemyHeight:meanHeight(enemies),playerPressure,enemyPressure};
 };
 const expanded=V15_ENCOUNTER_IDS.map(measure);
 const unique=expanded.filter(r=>!r.id.endsWith('-elimination'));
 const legacy=Object.keys(ENCOUNTERS).map(measure);
 for(const r of expanded.filter(r=>r.id.endsWith('-elimination'))){
  const source=unique.find(u=>u.id===r.id.replace(/-elimination$/,''));
  assert.ok(source,r.id);
  // Removing a defend objective also removes its tile protection.
  // All other terrain and deployed forces must remain unchanged.
  const a=encounterState(r.id,null,[],15),b=encounterState(source.id,null,[],15);
  for(const key of ['coordinates','units'])assert.deepEqual(a[key],b[key],r.id+' '+key);
  const expected=b.tiles.map((t,i)=>b.objective?.kind==='defend'&&b.objective.zone.includes(i)?{...t,immutable:false}:t);
  assert.deepEqual(a.tiles,expected,r.id+' tiles');
 }
 const summarize=(rows,includeIds=true)=>{
  const matching=fn=>{const ids=rows.filter(fn).map(r=>r.id);return includeIds?ids:ids.length;};
  return {total:rows.length,
   compactSquad:matching(r=>r.players.span<=2),
   adjacentSquad:matching(r=>r.players.adjacent>0),
   isolatedHero:matching(r=>r.players.isolated.length>0),
   isolatedEnemy:matching(r=>r.enemies.isolated.length>0),
   vanguardStrictlyAhead:matching(r=>r.engagement[0]<Math.min(...r.engagement.slice(1))),
   playerHeightAdvantage:matching(r=>r.playerHeight>r.enemyHeight),
   enemyHeightAdvantage:matching(r=>r.enemyHeight>r.playerHeight),
   noImmediatePlayerAttack:matching(r=>r.playerPressure.every(p=>!p.targets.length)),
   noImmediateEnemyAttack:matching(r=>r.enemyPressure.every(p=>!p.targets.length)),
   allHeroesImmediateAttack:matching(r=>r.playerPressure.every(p=>p.targets.length>0)),
   isolatedByHero:Object.fromEntries(['v','r','g'].map(id=>[id,matching(r=>r.players.isolated.includes(id))])),
   immediateAttackByHero:Object.fromEntries(['v','r','g'].map(id=>[id,matching(r=>r.playerPressure.some(p=>p.id===id&&p.targets.length>0))])),
   heroUnderMultipleThreats:matching(r=>r.playerPressure.some(p=>r.enemyPressure.filter(e=>e.targets.includes(p.id)).length>=2)),
   heroWithoutSafeMove:matching(r=>r.playerPressure.some(p=>!p.safe)),
   enemyWithoutSafeMove:matching(r=>r.enemyPressure.some(p=>!p.safe))};
 };
 console.log('A4_RUNTIME_FORMATIONS '+JSON.stringify({unique:summarize(unique),expanded:summarize(expanded),legacy:summarize(legacy,false),rows:unique}));
});

test('A4 screened formations share the production registry and have unique display names',()=>{
 const formationIds=FORMATION_CANDIDATES_V15.map(row=>'v15-'+row.id);
 assert.equal(formationIds.length,60);
 assert.equal(V15_ENCOUNTER_IDS.length,100+GEOMETRY_CANDIDATES_A5.length+DEPLOYMENT_DRAFTS_A5.length+ENEMY_DEPLOYMENT_DRAFTS_A5.length+MISSION_DRAFTS_A5.length);
 assert.equal(new Set(V15_ENCOUNTER_IDS).size,V15_ENCOUNTER_IDS.length);
 const names=V15_ENCOUNTER_IDS.map(id=>encounterMetadata(id).name);
 assert.ok(names.every(name=>typeof name==='string'&&name.length&&!name.includes('undefined')));
 assert.equal(new Set(names).size,names.length);
 const counts={};
 for(const row of FORMATION_CANDIDATES_V15){
  const id='v15-'+row.id;
  assert.ok(V15_ENCOUNTER_IDS.includes(id));
  const meta=encounterMetadata(id),s=encounterState(id,null,[],15);
  assert.equal(meta.formation,row.formation,id);
  assert.ok(meta.goal&&meta.brief,id);
  assert.equal(s.objective?.kind??'elimination',row.objective,id);
  counts[row.objective]=(counts[row.objective]??0)+1;
 }
 assert.deepEqual(counts,{elimination:48,defend:3,survive:4,capture:5});
});

test('A5 full expedition geometry and objective variety audit',()=>{
 const cache=new Map();
 const info=id=>{
  if(!cache.has(id)){
   const s=encounterState(id,null,[],V15_ENCOUNTER_IDS.includes(id)?15:10);
   cache.set(id,{geometry:JSON.stringify(s.coordinates.map(([q,r],i)=>[q,r,s.tiles[i].h,!!s.tiles[i].wall,s.tiles[i].surface??null]).sort((a,b)=>a[0]-b[0]||a[1]-b[1])),kind:s.objective?.kind??'elimination'});
  }
  return cache.get(id);
 };
 const results=[];
 for(const length of [12,24,36]){
  const stats={length,choices:0,duplicateOffers:0,selected:0,adjacentRepeats:0,recentRepeats:0,missionChoices:0,missionKinds:{},missionRepeat:0};
  for(let seed=1;seed<=32;seed++){
   const r=newExpedition(seed,null,length);r.layoutVersion=15;
   const played=[];let lastMission=null;
   for(let stage=0;stage<length;stage++){
    if(stage%4!==3){
     const g=info(r.node).geometry;
     if(played.at(-1)===g)stats.adjacentRepeats++;
     if(played.slice(-3).includes(g))stats.recentRepeats++;
     played.push(g);stats.selected++;
     if(stage%4===1){const k=info(r.node).kind;stats.missionKinds[k]=(stats.missionKinds[k]??0)+1;if(k===lastMission)stats.missionRepeat++;lastMission=k;}
    }
    r.battle.outcome='victory';assert.ok(settleBattle(r));
    const rewards=rewardOptions(r);assert.ok(chooseReward(r,rewards.includes('recover')?'recover':rewards[0]));
    if(stage===length-1)break;
    for(let i=0;campOptions(r).length&&i<4;i++){const offers=campOptions(r);assert.ok(chooseCamp(r,offers.find(o=>o.id==='leave')?.id??offers[0].id));}
    const options=routeOptions(r);assert.ok(options.length);
    if((stage+1)%4!==3){const gs=options.map(id=>info(id).geometry);stats.choices+=gs.length;stats.duplicateOffers+=gs.length-new Set(gs).size;if((stage+1)%4===1)stats.missionChoices+=options.length;}
    assert.ok(enterNode(r,options[(seed+stage)%options.length]));
   }
  }
  results.push(stats);
 }
 console.log('A5_FULL_VARIETY '+JSON.stringify(results));
 assert.ok(results.every(r=>r.duplicateOffers===0),'Duplicate geometry in route choices');
});

test('A6 expedition stage exposure and progression baseline',()=>{
 const results=[];
 for(const length of [12,24,36]){
  const stages=Array.from({length},(_,stage)=>({stage,offers:{},offerSets:[],selected:{},squadHP:0,enemyHP:0,samples:0}));
  for(let seed=1;seed<=32;seed++){
   const r=newExpedition(seed,null,length);r.layoutVersion=15;
   for(let stage=0;stage<length;stage++){
    const row=stages[stage],b=r.battle;
    row.selected[r.node]=(row.selected[r.node]??0)+1;
    row.squadHP+=b.units.filter(u=>u.team==='player').reduce((n,u)=>n+u.hp,0);
    row.enemyHP+=b.units.filter(u=>u.team==='enemy').reduce((n,u)=>n+u.hp,0);
    row.samples++;
    b.outcome='victory';assert.ok(settleBattle(r));
    const rewards=rewardOptions(r);assert.ok(chooseReward(r,rewards.includes('recover')?'recover':rewards[0]));
    if(stage===length-1)break;
    for(let i=0;campOptions(r).length&&i<4;i++){const offers=campOptions(r);assert.ok(chooseCamp(r,offers.find(o=>o.id==='leave')?.id??offers[0].id));}
    const options=routeOptions(r);assert.ok(options.length);
    for(const id of options)stages[stage+1].offers[id]=(stages[stage+1].offers[id]??0)+1;
    stages[stage+1].offerSets.push([...options]);
    assert.ok(enterNode(r,options[(seed+stage)%options.length]));
   }
  }
  assert.ok(stages.every(s=>s.samples===32));
  results.push({length,stages});
 }
 // Keep each stage independently parseable within CI log line limits.
 for(const {length,stages} of results)for(const stage of stages)
  console.log('A6_STAGE_EXPOSURE_ROW '+JSON.stringify({length,...stage}));
 console.log('A6_STAGE_EXPOSURE_SUMMARY '+JSON.stringify(results.map(({length,stages})=>({length,stages:stages.length,samples:stages.reduce((n,s)=>n+s.samples,0),offers:stages.reduce((n,s)=>n+Object.values(s.offers).reduce((a,b)=>a+b,0),0)}))));
});

test('Scouted route intelligence reports current force composition without leaking concealed encounters',()=>{
 let checked=0;
 for(const id of V15_ENCOUNTER_IDS){
  const battle=encounterState(id,null,[],15);
  const preview={battle,boss:false,salvage:0,rewardIntel:[],battlefieldIntel:{size:'Medium',shape:'Compact',playerFormation:'Grouped',enemyFormation:'Grouped',terrain:[]}};
  const enemies=battle.units.filter(u=>u.team==='enemy'&&u.hp>0);
  const info=routeIntelligence(preview);
  assert.ok(info.tags.includes(`${enemies.length} ${enemies.length===1?'enemy':'enemies'}`),id);
  assert.equal(info.tags.includes('Multiple marksmen'),enemies.filter(u=>u.kind==='marksman').length>=2,id);
  const hero=battle.units.find(u=>u.team==='player');hero.hp=0;
  assert.ok(routeIntelligence(preview).tags.includes('1 hero unavailable'),id);
  for(const hidden of [routeIntelligence(preview,{mystery:true}),routeIntelligence({...preview,boss:true})]){
   assert.equal(hidden.concealed,true);assert.equal(hidden.map,null);assert.deepEqual(hidden.tags,[]);
  }
  checked++;
 }
 assert.equal(checked,V15_ENCOUNTER_IDS.length);
});
