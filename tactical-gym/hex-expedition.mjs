// Isolated hex expedition. Reward contract reuses the frozen Catalog 14 selector.
import {buildAwareOffers,setAffinity,firstBossJobOffers} from './hex-build-rewards.mjs';
import {CONDITIONS,applyCondition,contextualConditions} from './hex-conditions.mjs';
import {encounterState,ENCOUNTERS,V15_ENCOUNTER_IDS} from './hex-encounters.mjs';
import {CLASSES,MODIFIERS,AP_STONES,GOD_STONES,CAMPAIGN_STONES,STONE_SETS,validState,unit,checkpoint} from './hex-combat.mjs';
import {rewardOptions as catalogRewards,chooseReward as catalogChoose,recoveryPreview} from './hex-classic-rewards.mjs';
export const EXPEDITION_KEY='tectonic-tactics.hex.expedition.v1';
const ids=['v','r','g'],kinds={v:'vanguard',r:'ranger',g:'geomancer'};
const hpFull=()=>Object.fromEntries(ids.map(id=>[id,CLASSES[kinds[id]].hp]));
function battle(id,hp,mods,layoutVersion=10){const s=encounterState(id,hp,mods,layoutVersion);s.expedition=true;return s;}
export const JOBS=Object.keys(MODIFIERS).filter(id=>MODIFIERS[id].job);
export function expeditionLength(r){return r.length??4;}
export function newExpedition(seed=1,startingJob=null,length=36){if(![12,24,36].includes(length))throw Error('Invalid expedition length');if(startingJob!==null&&!JOBS.includes(startingJob))throw Error('Invalid starting job');const hp=hpFull(),modifiers=startingJob?[startingJob]:[];return {version:1,runId:globalThis.crypto?.randomUUID?.()??String(Date.now())+'-'+String(seed),catalog:14,hexRecovery:true,apRewards:true,conditions:true,conditionCatalog:2,camps:true,...(length===12?{classicRecoveryCamp:1}:{}),events:true,tradeEvents:true,objectiveEligibility:1,buildRewards:1,shortRewardCatalog:2,godRewards:1,godCatalog:2,progressionRules:1,replayRules:1,routeVariety:1,classicVariety:1,routeFreshness:1,combatFreshness:1,campBuildAffinity:1,campTradeAffinity:1,independentMerchant:1,medicalSupplies:1,forgeIngredientPriority:1,trainingChoice:1,advancedTraining:1,shrineChoice:1,biomeBosses:1,contextualConditions:1,firstBossJob:1,layoutVersion:15,salvage:0,length,startingJob,seed:seed>>>0,stage:0,node:'ridge',status:'battle',hp,modifiers,history:[],rewards:[],battle:battle('ridge',hp,modifiers,15)};}
const seeded=(a,seed)=>{let x=seed>>>0;const out=[...a];for(let i=out.length-1;i>0;i--){x=(Math.imul(x,1664525)+1013904223)>>>0;const j=x%(i+1);[out[i],out[j]]=[out[j],out[i]];}return out;};
function extendedRewards(r){if(r.status!=='reward')return [];const boss=r.stage%4===3,elite=r.battle?.condition==='elite',act=Math.floor(r.stage/4),eligible=Object.keys(MODIFIERS).filter(id=>{const m=MODIFIERS[id];return m.rarity!=='god'&&r.hp[m.unit]>0&&!r.modifiers.includes(id)&&(!m.requires||r.modifiers.includes(m.requires))&&(!m.job||boss&&!r.modifiers.some(x=>MODIFIERS[x]?.job&&MODIFIERS[x].unit===m.unit))&&!AP_STONES[id]&&((m.rarity??'common')!=='legendary'||(boss||elite)&&act>=1)&&((m.rarity??'common')!=='epic'||act>=1);});const pool=seeded(eligible,r.seed+r.stage*7919),offers=['recover'];for(const hero of ids){const picks=pool.filter(id=>MODIFIERS[id].unit===hero);if(picks.length)offers.push(picks[0]);}if(boss||elite){const advanced=pool.find(id=>!offers.includes(id)&&!MODIFIERS[id].curse&&['epic','legendary'].includes(MODIFIERS[id].rarity));if(advanced)offers.push(advanced);else if(elite){const fallback=pool.find(id=>!offers.includes(id));if(fallback)offers.push(fallback);}}if(r.apRewards&&r.stage===7&&!r.modifiers.some(id=>AP_STONES[id])){const hero=ids.filter(id=>r.hp[id]>0);if(hero.length){const id=hero[r.seed%hero.length];offers.push('tempo-'+id,'reserve-'+id);}}return [...offers,'skip'];}
function originalRewardOptions(r){if(expeditionLength(r)>=24||(expeditionLength(r)===12&&r.shortRewardCatalog===2))return extendedRewards(r);const offers=catalogRewards(r).filter(id=>id==='recover'||id==='skip'||Object.hasOwn(MODIFIERS,id));if(!r.apRewards||r.stage!==7||r.status!=='reward')return offers;const eligible=Object.keys(AP_STONES).filter(id=>r.hp[AP_STONES[id].unit]>0&&!r.modifiers.some(m=>AP_STONES[m]?.unit===AP_STONES[id].unit));const hero=ids.filter(id=>eligible.includes('tempo-'+id));if(!hero.length)return offers;const id=hero[(r.seed>>>0)%hero.length];return [...offers.filter(x=>x!=='skip'),'tempo-'+id,'reserve-'+id,'skip'];}
export function godOffer(r){if(r.godRewards!==1||r.status!=='reward'||r.stage<7||r.stage%4!==3||r.stage===expeditionLength(r)-1||r.modifiers.some(id=>GOD_STONES[id]))return null;let n=(r.seed^Math.imul(r.stage+1,0x9e3779b9)^0x6d2b79f5)>>>0;n=Math.imul(n^(n>>>16),0x21f0aaad)>>>0;n=Math.imul(n^(n>>>15),0x735a2d97)>>>0;n=(n^(n>>>15))>>>0;if(n/4294967296>=.01)return null;const pool=(r.godCatalog===2?Object.keys(GOD_STONES):['godhammer','godstarfall','godgenesis']).filter(id=>r.hp[GOD_STONES[id].unit]>0);return pool.length?pool[(n>>>8)%pool.length]:null;}
export function rewardOptions(r){const offers=firstBossJobOffers(r,buildAwareOffers(r,originalRewardOptions(r))),god=godOffer(r);return god?[...offers.filter(id=>id!=='skip'),god,'skip']:offers;}
// Preserve old checkpoint behavior; new extended runs recover at every act boundary.
function recovery(r,id){if(!r.hexRecovery||((r.layoutVersion??1)<15&&expeditionLength(r)<24))return recoveryPreview(r,id);const hp={...r.hp};for(const hero of ids){const max=CLASSES[kinds[hero]].hp;if(id==='recover'&&hp[hero]>0)hp[hero]=Math.min(max,hp[hero]+(r.node==='survive'?7:5));if(r.stage===expeditionLength(r)-1)continue;if(r.stage%4===3)hp[hero]=hp[hero]>0?max:Math.ceil(max/2);else if(hp[hero]>0)hp[hero]=Math.min(max,hp[hero]+3);}return hp;}
export function rewardPreview(r,id){if(!rewardOptions(r).includes(id))return null;return recovery(r,id==='recover'?'recover':'skip');}
const pools=[['ford','watchtower','orchard','spillway'],['quarry','causeway','switchback','terraces'],['redoubt','ravine','citadel','crownpath']];
const extendedPools=[['ford','watchtower','orchard','spillway','sluice'],['quarry','causeway','switchback','terraces','archway'],['redoubt','ravine','citadel','crownpath','basin'],['crosswind','highcourt','archway','shatterfield','basin'],['ironbridge','stormcourt','highcourt','crosswind','shatterfield'],['ironbridge','stormcourt','shatterfield','highcourt','citadel']];
const bossPools=[['warden','rustwarden'],['oracle','glassoracle'],['titan','gravelord'],['marshal','siegekeeper'],['tempest','thunderhand'],['colossus','riftwarden'],['obsidian','ashmarshal'],['ashqueen','voidoracle'],['worldbreaker','lasttitan']];
const missionPools=[['defend','capture','escort','survive','floodgate','headhunter','dualward'],['beacon','pilgrim','refuge','capture','survive','extraction','headhunter'],['bastiongate','crownstones','longroad','nightwatch','escort','dualward','oraclehunt'],['floodgate','beacon','pilgrim','refuge','bastiongate','lastbridge','triad'],['crownstones','longroad','nightwatch','citadelgate','refuge','oraclehunt','lastbridge'],['citadelgate','nightwatch','longroad','bastiongate','crownstones','triad','oraclehunt']];
const longCombatPools=[['ashford','stonealley','amberridge'],['brokenwell','saltmarsh','stonealley'],['hollowcourt','blackstairs','emberpass'],['moonbridge','deepvault','hollowcourt'],['spirewalk','faultcourt','blackstairs'],['moonbridge','deepvault','emberpass'],['deepvault','faultcourt','spirewalk','ironbridge','stormcourt'],['blackstairs','moonbridge','spirewalk','highcourt','shatterfield'],['faultcourt','deepvault','spirewalk','stormcourt','citadel']];
const objectiveExpansion=[["demolish","foundation"],["demolish","stoneworks"],["demolish","sunkenaltar"],["demolish","faultmonument"],["demolish","brokenobelisk"],["demolish","riftfoundation"],["construct","earthenwall"],["construct","raisedroad"],["construct","hillfort"],["construct","stonecauseway"],["construct","watchplatform"],["construct","riftbridge"],["rescue","lostcourier"],["rescue","shelterroad"],["rescue","guardedexit"],["rescue","longescape"],["rescue","lastrefuge"],["rescue","farhaven"],["patrol","waystones"],["patrol","ridgepatrol"],["patrol","threepaths"],["patrol","outerwatch"],["patrol","farstones"],["patrol","riftpatrol"]];
const longMissionPools=[['goldgate','watchstones'],['eastroad','goldgate'],['runehunt','dawnwatch'],['westexit','watchstones'],['dawnwatch','runehunt'],['westexit','eastroad'],['goldgate','watchstones','runehunt','dawnwatch','triad'],['westexit','eastroad','runehunt','lastbridge','citadelgate'],['watchstones','runehunt','dawnwatch','westexit','triad']];
// New expeditions use objective contracts rather than hard-coded encounter IDs.
// Existing checkpoints retain their original route ordering.
// Route selection needs immutable encounter facts, not mutable battlefield states.
const routeMetadataCache=new Map();
function routeMetadata(id){
 if(!routeMetadataCache.has(id)){
  const state=encounterState(id,null,[],V15_ENCOUNTER_IDS.includes(id)?15:10);
  const o=state.objective;
  routeMetadataCache.set(id,Object.freeze({
   kind:o?.kind??'elimination',
   zoneSize:o?.kind==='dominion'?o.zone.length:0,
   geometry:JSON.stringify(state.coordinates.map(([q,r],i)=>[q,r,state.tiles[i].h,!!state.tiles[i].wall,state.tiles[i].surface??null]).sort((a,b)=>a[0]-b[0]||a[1]-b[1])),
   signature:state.units.filter(u=>u.team==='enemy').map(u=>u.kind+':'+(u.role??'')).sort().join('|')
  }));
 }
 return routeMetadataCache.get(id);
}
export function objectiveEligible(id,hp){
 const o=routeMetadata(id);if(o.kind==='elimination')return true;
 if(['escort','rescue','construct','demolish'].includes(o.kind)&&hp.g<=0)return false;
 if(o.kind==='dominion'&&o.zoneSize>ids.filter(k=>hp[k]>0).length)return false;
 return true;
}
// Keep the seeded first choice, then prefer distinct tactical problems.
// Never introduce ineligible or previously filtered encounters.
export function diverseMissionOffers(ordered){
 const chosen=[],deferred=[],kinds=new Set();
 for(const id of ordered){
  const kind=routeMetadata(id).kind;
  if(kinds.has(kind))deferred.push(id);
  else{chosen.push(id);kinds.add(kind);}
  if(chosen.length===3)return chosen;
 }
 return [...chosen,...deferred].slice(0,3);
}
// Prefer a different enemy role composition from the last two conventional fights.
// Stable ties retain the seeded order; freshness and objective eligibility remain upstream.
export function diverseCombatOffers(ordered,recent){
 const signature=id=>routeMetadata(id).signature;
 const history=recent.map(signature),scores=new Map(ordered.map(id=>[id,history.filter(k=>k===signature(id)).length]));
 return [...ordered].sort((a,b)=>scores.get(a)-scores.get(b));
}
// Route-only shuffle: mix all seed bits before each draw to avoid LCG low-bit correlations.
function routeShuffle(values,seed){
 let x=seed>>>0;const out=[...values];
 for(let i=out.length-1;i>0;i--){
  x=(x+0x9e3779b9)>>>0;let z=x;
  z=Math.imul(z^(z>>>16),0x21f0aaad);z=Math.imul(z^(z>>>15),0x735a2d97);z=(z^(z>>>15))>>>0;
  const j=Math.floor(z/4294967296*(i+1));[out[i],out[j]]=[out[j],out[i]];
 }
 return out;
}
// Prefer fresh terrain without removing any eligible configuration.
function diverseGeometryOffers(ordered,history,mission){
 const geometry=id=>routeMetadata(id).geometry;
 const recent=history.filter((_,i)=>i%4!==3).slice(-3).map(h=>geometry(h.node));
 const chosen=[],remaining=[...ordered];
 while(chosen.length<3&&remaining.length){
  const score=id=>[chosen.filter(x=>geometry(x)===geometry(id)).length,recent.filter(x=>x===geometry(id)).length,mission?chosen.filter(x=>routeMetadata(x).kind===routeMetadata(id).kind).length:0];
  let best=0;
  for(let i=1;i<remaining.length;i++){
   const a=score(remaining[i]),b=score(remaining[best]);
   const d=a.findIndex((v,j)=>v!==b[j]);
   if(d>=0&&a[d]<b[d])best=i;
  }
  chosen.push(remaining.splice(best,1)[0]);
 }
 return chosen;
}
export function routeOptions(r){if(r.status!=='route'||r.stage+1>=expeditionLength(r))return [];const next=r.stage+1,act=Math.floor(next/4);if((r.layoutVersion??1)>=15||expeditionLength(r)>=24){if(next%4===3){const old=(r.layoutVersion??1)>=15||expeditionLength(r)===36?bossPools[act]:[['warden','oracle','titan','marshal','tempest','colossus'][act]];const extra=r.biomeBosses===1?({1:['miresovereign'],2:['fallenarchitect'],4:['drownedcolossus'],5:['oathkeeper']}[act]??[]):[];return extra.length?seeded([...old,...extra],r.seed+next*104729):expeditionLength(r)===36?seeded(old,r.seed+next*104729):old;}const base=(next%4===1?missionPools[act]:extendedPools[act])??[];const extra=(r.layoutVersion??1)>=15||expeditionLength(r)===36?(next%4===1?longMissionPools[act]:longCombatPools[act]):[];const newMissions=((r.layoutVersion??1)>=15||expeditionLength(r)===36)&&next%4===1?objectiveExpansion.filter((x,i)=>i%6===act%6||i%6===(act+1)%6).filter(([kind])=>r.hp.g>0||kind==='patrol').map(x=>x[1]):[];const guided=r.progressionRules===1&&((r.layoutVersion??1)>=15||expeditionLength(r)===36)&&next%4===1;const stagedExtra=guided&&act===0?[]:extra;const stagedMissions=guided&&act===0?[]:guided&&act===1?newMissions.filter(id=>['patrol','rescue'].includes(objectiveExpansion.find(x=>x[1]===id)?.[0])):newMissions;const variants=(r.layoutVersion??1)>=15?V15_ENCOUNTER_IDS.filter(id=>{const kind=routeMetadata(id).kind;return (next%4===1?kind!=='elimination':kind==='elimination')&&(!guided||act>1||(act===0?['defend','capture','survive','escort']:['patrol','rescue','defend','capture','survive','escort']).includes(kind));}):[];const pool=[...new Set([...base,...stagedExtra,...stagedMissions,...variants])].filter(id=>r.hp.g>0||!['escort','pilgrim','longroad','eastroad'].includes(id));const eligible=r.objectiveEligibility===1?pool.filter(id=>objectiveEligible(id,r.hp)):pool.filter(id=>id!=='triad'||ids.every(k=>r.hp[k]>0)).filter(id=>!['dualward','watchstones'].includes(id)||ids.filter(k=>r.hp[k]>0).length>=2);const unused=eligible.filter(id=>!r.history.some(h=>h.node===id));const ordered=((r.layoutVersion??1)>=15?routeShuffle:seeded)(unused.length?unused:eligible,r.seed+next*104729);if(r.routeVariety===1){const mission=next%4===1;const kind=id=>routeMetadata(id).kind;const recent=r.history.filter((_,i)=>i%4===1).slice(-2).map(h=>kind(h.node));const ranked=mission?[...ordered].sort((a,b)=>recent.filter(k=>k===kind(a)).length-recent.filter(k=>k===kind(b)).length):r.combatFreshness===1?diverseCombatOffers(ordered,r.history.filter((h,i)=>i%4===0||i%4===2).slice(-2).map(h=>h.node)):ordered;const offers=(r.layoutVersion??1)>=15?diverseGeometryOffers(ranked,r.history,mission):mission?diverseMissionOffers(ranked):ranked.slice(0,3);if(r.routeFreshness===1){const played=new Set(r.history.map(h=>h.node)),remaining=seeded(eligible.filter(id=>!offers.includes(id)),r.seed+next*104729);const fresh=remaining.filter(id=>!played.has(id)),repeated=remaining.filter(id=>played.has(id));return [...offers,...fresh,...repeated].slice(0,3);}return [...offers,...seeded(eligible.filter(id=>!offers.includes(id)),r.seed+next*104729)].slice(0,3);}return r.replayRules===1&&next%4===1?diverseMissionOffers(ordered):ordered.slice(0,3);}if(next%4===3)return [['warden','oracle','titan'][act]];if(next%4===1){const options=['survive','defend','capture',...(r.hp.g>0?['escort']:[])];if(r.classicVariety!==1)return options;const recent=r.history.filter((_,i)=>i%4===1).slice(-2).map(h=>h.node);return seeded(options,r.seed+next*104729).sort((a,b)=>recent.filter(id=>id===a).length-recent.filter(id=>id===b).length);}return pools[act].filter(id=>!r.history.some(h=>h.node===id));}
export function settleBattle(r){if(r.status!=='battle'||!r.battle.outcome)return false;r.hp=Object.fromEntries(ids.map(id=>[id,unit(r.battle,id).hp]));r.history.push({node:r.node,outcome:r.battle.outcome,hp:{...r.hp},round:r.battle.round,condition:r.battle.condition??null});r.status=r.battle.outcome==='victory'?'reward':'defeat';if(r.tradeEvents&&r.status==='reward')r.salvage=(r.salvage??0)+(r.stage%4===3?3:1)+(r.battle.condition==='elite'?1:0);return true;}
export function chooseReward(r,id){if(!rewardOptions(r).includes(id))return false;if(expeditionLength(r)>=24||r.buildRewards===1||(expeditionLength(r)===12&&r.shortRewardCatalog===2)){r.hp=recovery(r,id==='recover'?'recover':'skip');if(id!=='recover'&&id!=='skip')r.modifiers.push(id);r.rewards.push(id);r.status=r.stage===expeditionLength(r)-1?'victory':'route';return true;}if(Object.hasOwn(AP_STONES,id)){if(!catalogChoose(r,'skip'))return false;r.rewards[r.rewards.length-1]=id;r.modifiers.push(id);}else if(!catalogChoose(r,id))return false;if(r.stage===expeditionLength(r)-1)r.status='victory';return true;}
export function routeCondition(r,id){if(!r.conditions||((r.layoutVersion??1)<15&&expeditionLength(r)<24)||r.stage+1<4||(r.stage+1)%4===3)return null;const options=routeOptions(r);if(!options.includes(id))return null;const index=options.indexOf(id),next=r.stage+1;if(index===2&&next%4===2)return 'elite';if(index!==1)return null;const pool=r.conditionCatalog===2?Object.keys(CONDITIONS).filter(id=>id!=='elite'):['anchored','mire','fortified','haste'];if(r.contextualConditions===1){
 const seed=r.seed+next*104729,{active,preferred}=contextualConditions(battleForRoute(r,id),pool,seed);
 const choices=preferred.length&&(r.seed+next)%3!==0?preferred:active;
 if(choices.length)return choices[(r.seed+next)%choices.length];
 return null;
 }return pool[(r.seed+next)%pool.length];}
// Describe reward eligibility, not a promised drop or a revealed seeded offer.
export function routeRewardIntel(r,stage,condition){
 const boss=stage%4===3,elite=condition==='elite',advanced=stage>=4,extended=expeditionLength(r)>=24||(expeditionLength(r)===12&&r.shortRewardCatalog===2),final=stage===expeditionLength(r)-1;
 const notes=[];
 if(extended){
  if(boss)notes.push('Job Stone opportunity');
  if(boss||elite)notes.push(advanced?'Epic / Legendary Stone opportunity':elite?'Additional Stone offer':'Boss rewards');
  else if(advanced)notes.push('Epic Stones eligible');
  if(stage===7&&r.apRewards&&!r.modifiers.some(id=>AP_STONES[id]))notes.push('AP Stone opportunity');
 }else if(boss||elite)notes.push('Advanced reward opportunity');
 if(boss&&r.hexRecovery&&((r.layoutVersion??1)>=15||expeditionLength(r)>=24)&&!final)notes.push('Act clear: heal survivors and revive fallen heroes');
 return {kind:boss?'Boss':elite?'Elite':condition?'Modified':'Standard',notes};
}
// Derive encounter intelligence from the actual starting battle, not its authored name.
export function battlefieldIntel(s){
 const players=s.units.filter(u=>u.team==='player'&&u.hp>0),enemies=s.units.filter(u=>u.team==='enemy'&&u.hp>0);
 const dist=(a,b)=>{const [q,r]=s.coordinates[a.pos],[x,y]=s.coordinates[b.pos];return Math.max(Math.abs(q-x),Math.abs(r-y),Math.abs(q+r-x-y));};
 const formation=units=>{
  if(units.length<2)return 'Reduced formation';
  const pairs=units.flatMap((a,i)=>units.slice(i+1).map(b=>dist(a,b)));
  if(Math.max(...pairs)<=2)return 'Grouped';
  if(Math.min(...pairs)>=3)return 'Dispersed';
  if(units.some(a=>units.every(b=>a===b||dist(a,b)>2)))return 'Split';
  return 'Spread';
 };
 // Tactical labels require measurable spatial relationships; otherwise retain cohesion.
 const nearest=(u,others)=>Math.min(...others.map(v=>dist(u,v)));
 const xy=u=>{const [q,r]=s.coordinates[u.pos];return [q+r/2,r*Math.sqrt(3)/2];};
 const center=units=>units.reduce((p,u)=>{const [x,y]=xy(u);return [p[0]+x/units.length,p[1]+y/units.length];},[0,0]);
 const surrounds=(units,others)=>{
  if(units.length<3||!others.length)return false;
  const [x,y]=center(others);
  const angles=units.map(u=>{const [a,b]=xy(u);return Math.atan2(b-y,a-x);}).sort((a,b)=>a-b);
  return angles.every((a,i)=>(angles[(i+1)%angles.length]-a+2*Math.PI)%(2*Math.PI)<Math.PI-1e-6);
 };
 const line=units=>units.length>=3&&units.every(u=>{const [a,b]=xy(units[0]),[c,d]=xy(units[1]),[x,y]=xy(u);return Math.abs((c-a)*(y-b)-(d-b)*(x-a))<1e-6;});
 const tactical=(units,others,player)=>{
  if(units.length<3||!others.length)return formation(units);
  if(surrounds(units,others))return 'Encirclement';
  if(line(units))return 'Line';
  if(player){
   const v=units.find(u=>u.id==='v'),support=units.filter(u=>u!==v);
   if(v&&support.length===2&&support.every(u=>nearest(v,others)<nearest(u,others))){
    if(support.every(u=>dist(v,u)<=2)&&dist(...support)<=1)return 'Protective';
    return 'Spearhead';
   }
  }else{
   const [x,y]=center(others);
   const vectors=units.map(u=>{const [a,b]=xy(u);return [a-x,b-y];});
   if(vectors.some((a,i)=>vectors.slice(i+1).some(b=>a[0]*b[0]+a[1]*b[1]<-.5*Math.hypot(...a)*Math.hypot(...b)))&&units.every(u=>nearest(u,others)<=4))return 'Pincer';
  }
  return formation(units);
 };
 const tiles=s.tiles.length,heights=s.tiles.map(t=>t.h);
 // Compare the footprint against its axial bounding hexagon, independent of rotation.
 const coords=s.coordinates,axes=coords.map(([q,r])=>[q,r,q+r]);
 const mins=[0,1,2].map(i=>Math.min(...axes.map(a=>a[i]))),maxs=[0,1,2].map(i=>Math.max(...axes.map(a=>a[i])));
 const spans=maxs.map((v,i)=>v-mins[i]+1);
 const occupied=new Set(coords.map(([q,r])=>q+','+r));
 let envelope=0,interiorGaps=0;
 for(let q=mins[0];q<=maxs[0];q++)for(let r=mins[1];r<=maxs[1];r++){
  if(q+r<mins[2]||q+r>maxs[2])continue;
  envelope++;
  if(!occupied.has(q+','+r)&&[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]].filter(([a,b])=>occupied.has((q+a)+','+(r+b))).length>=5)interiorGaps++;
 }
 const directions=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]];
 const playable=new Set(coords.filter((_,i)=>!s.tiles[i].wall).map(([q,r])=>q+','+r));
 const restricted=coords.filter(([q,r],i)=>!s.tiles[i].wall&&directions.filter(([a,b])=>playable.has((q+a)+','+(r+b))).length<=3).length;
 const aspect=Math.min(...spans)/Math.max(...spans);
 // Compare against a full hexagon of the same maximum axial span, not a clipped envelope.
 const radius=(Math.max(...spans)-1)/2;
 const fullHex=1+3*radius*(radius+1);
 const shape=aspect<=.55?'Narrow':interiorGaps>0?'Gapped':aspect<.85?'Elongated':tiles/fullHex<.85||tiles/envelope<.9?'Irregular':'Compact';
 const restrictedMovement=playable.size>0&&restricted/playable.size>=.45;
 const mean=units=>units.reduce((n,u)=>n+s.tiles[u.pos].h,0)/Math.max(1,units.length);
 const elevation=mean(players)-mean(enemies);
 return {tiles,shape,restrictedMovement,size:tiles<=37?'Small':tiles<=61?'Medium':'Large',terrain:[...(Math.max(...heights)-Math.min(...heights)>=3?['Varied elevation']:[]),...(s.tiles.some(t=>t.wall)?['Obstructed']:[]),...(s.tiles.some(t=>t.surface==='mud')?['Mud']:[])],playerFormation:tactical(players,enemies,true),enemyFormation:tactical(enemies,players,false),advantage:elevation>=1?'Player high ground':elevation<=-1?'Enemy high ground':null,closeContact:players.some(p=>enemies.some(e=>dist(p,e)<=2))};
}
export function routePreview(r,id){if(!routeOptions(r).includes(id))return null;const stage=r.stage+1,condition=routeCondition(r,id),battle=applyCondition(battleForRoute(r,id),condition,r.seed+stage*104729);return {battle,condition,stage,salvage:r.tradeEvents?(stage%4===3?3:1)+(condition==='elite'?1:0):0,advancedReward:condition==='elite'||stage%4===3,boss:stage%4===3,battlefieldIntel:stage%4===3?null:battlefieldIntel(battle),rewardIntel:routeRewardIntel(r,stage,condition)};}
function battleForRoute(r,id){return battle(id,r.hp,r.modifiers,r.layoutVersion??1);}
export function encounterEntry(r){const s=battle(r.node,r.hp,r.modifiers,r.layoutVersion??1);return applyCondition(s,r.condition??null,r.seed+r.stage*104729);}
export function enterNode(r,id){if(campOptions(r).length||!routeOptions(r).includes(id))return false;r.condition=routeCondition(r,id);r.stage++;r.node=id;r.battle=encounterEntry(r);r.status='battle';return true;}
// Trade activities use only removable leaf stones; never orphan prerequisites or replace a job/AP stone.
const tradable=(r,id)=>MODIFIERS[id].rarity!=='god'&&!MODIFIERS[id].job&&!AP_STONES[id]&&!r.modifiers.some(m=>MODIFIERS[m].requires===id);
const tier=id=>['common','uncommon','rare','epic','legendary','god'].indexOf(MODIFIERS[id].rarity??'common');
// Preserve seeded inventory and reserve one slot for a feasible set-progress opportunity.
function campStock(r,stock,limit){
 const offers=stock.slice(0,limit);
 if(r.campBuildAffinity!==1||!offers.length)return offers;
 const best=[...stock].sort((a,b)=>setAffinity(b,r.modifiers)-setAffinity(a,r.modifiers))[0];
 const score=setAffinity(best,r.modifiers);
 if(score>0&&!offers.some(id=>setAffinity(id,r.modifiers)>=score))offers[offers.length-1]=best;
 return offers;
}
// Evaluate the entire trade, including sacrificed stones, rather than rarity alone.
function tradeSetDelta(owned,lost,gained){
 const after=new Set([...owned.filter(id=>!lost.includes(id)),gained]);
 let completed=0,broken=0,progress=0;
 for(const set of Object.values(STONE_SETS)){
  const before=set.requires.filter(id=>owned.includes(id)).length,next=set.requires.filter(id=>after.has(id)).length;
  if(before===set.requires.length&&next<before)broken++;
  if(next===set.requires.length&&before<next)completed++;
  progress+=next-before;
 }
 return completed*100-broken*150+progress*10;
}
function rankedTrades(r,candidates){
 const ingredientCost=c=>c.lost.reduce((n,id)=>n+Math.max(0,tier(id))+1,0);
 const ranked=candidates.map(c=>({...c,score:tradeSetDelta(r.modifiers,c.lost,c.gained)})).sort((a,b)=>b.score-a.score||(r.forgeIngredientPriority===1&&a.lost.length===2&&b.lost.length===2?ingredientCost(a)-ingredientCost(b):0));
 const chosen=[],outputs=new Set();
 for(const c of ranked){if(outputs.has(c.gained))continue;chosen.push(c.offer);outputs.add(c.gained);if(chosen.length===3)return chosen;}
 for(const c of ranked){if(!chosen.some(o=>o.id===c.offer.id))chosen.push(c.offer);if(chosen.length===3)break;}
 return chosen;
}
function tradeOptions(r){
 if(!r.tradeEvents||r.stage<4)return [];
 const owned=r.modifiers,stock=seeded(Object.keys(MODIFIERS).filter(id=>{const m=MODIFIERS[id];return m.rarity!=='god'&&!owned.includes(id)&&r.hp[m.unit]>0&&!m.job&&!m.curse&&!AP_STONES[id]&&(!m.requires||owned.includes(m.requires));}),r.seed+r.stage*1297);
 const leaves=owned.filter(id=>tradable(r,id));const offers=[],event=(r.seed+r.stage)%4;
 if(event===0){for(const id of campStock(r,stock.filter(id=>tier(id)<=3&&(r.campBuildAffinity!==1||r.salvage>=tier(id)+2)),3)){const cost=tier(id)+2;if(r.salvage>=cost)offers.push({id:'buy-'+id,name:'Merchant: '+MODIFIERS[id].name,description:MODIFIERS[id].description+' Costs '+cost+' salvage.'});}}
 if(event===1&&r.campTradeAffinity===1){
  const candidates=[];
  for(const old of leaves)for(const id of stock.filter(id=>MODIFIERS[id].unit===MODIFIERS[old].unit&&tier(id)<=tier(old)&&MODIFIERS[id].requires!==old)){
   candidates.push({lost:[old],gained:id,offer:{id:'swap-'+old+'~'+id,name:'Exchange '+MODIFIERS[old].name+' for '+MODIFIERS[id].name,description:MODIFIERS[id].description}});
  }
  offers.push(...rankedTrades(r,candidates));
 }else if(event===1){for(const old of leaves){const id=stock.find(id=>MODIFIERS[id].unit===MODIFIERS[old].unit&&tier(id)<=tier(old)&&MODIFIERS[id].requires!==old);if(id)offers.push({id:'swap-'+old+'~'+id,name:'Exchange '+MODIFIERS[old].name+' for '+MODIFIERS[id].name,description:MODIFIERS[id].description});if(offers.length>=3)break;}}
 if(event===2&&r.campTradeAffinity===1){
  const candidates=[];
  for(const id of stock.filter(id=>tier(id)===3)){
   const eligible=leaves.filter(m=>MODIFIERS[m].unit===MODIFIERS[id].unit&&tier(m)<=2&&m!==MODIFIERS[id].requires);
   for(let i=0;i<eligible.length;i++)for(let j=i+1;j<eligible.length;j++){
    const pair=[eligible[i],eligible[j]];
    candidates.push({lost:pair,gained:id,offer:{id:'forge-'+pair.join('~')+'~'+id,name:'Forge '+MODIFIERS[id].name,description:'Consume '+pair.map(m=>MODIFIERS[m].name).join(' and ')+'. '+MODIFIERS[id].description}});
   }
  }
  offers.push(...rankedTrades(r,candidates));
 }else if(event===2){for(const id of stock.filter(id=>tier(id)===3)){const pair=leaves.filter(m=>MODIFIERS[m].unit===MODIFIERS[id].unit&&tier(m)<=2&&m!==MODIFIERS[id].requires).slice(0,2);if(pair.length===2)offers.push({id:'forge-'+pair.join('~')+'~'+id,name:'Forge '+MODIFIERS[id].name,description:'Consume '+pair.map(m=>MODIFIERS[m].name).join(' and ')+'. '+MODIFIERS[id].description});if(offers.length>=3)break;}}
 if(event===3){offers.push({id:'vault-salvage',name:'Treasure Vault: salvage',description:'Collect 3 salvage.'});const id=campStock(r,stock.filter(id=>tier(id)<=2),1)[0];if(id)offers.push({id:'vault-'+id,name:'Treasure Vault: '+MODIFIERS[id].name,description:MODIFIERS[id].description});}
 return offers;
}
export function campOptions(r){if(!r.camps||(expeditionLength(r)<24&&!(expeditionLength(r)===12&&r.classicRecoveryCamp===1))||r.status!=='route'||r.stage%4===3||r.campHistory?.some(x=>x.stage===r.stage))return [];const offers=[];for(const id of ids){const max=CLASSES[kinds[id]].hp;if(r.hp[id]===0)offers.push({id:'rescue-'+id,name:'Rescue '+CLASSES[kinds[id]].name,description:'Return this hero at half maximum HP.'});else if(r.hp[id]<max)offers.push({id:'rest-'+id,name:'Treat '+CLASSES[kinds[id]].name,description:'Restore up to 4 HP.'});}if(expeditionLength(r)===12&&(r.layoutVersion??1)<15)return offers.length?[...offers,{id:'leave',name:'Continue journey',description:'Leave without using the camp.'}]:[];if(r.stage>=4&&r.stage%4===2){const eligible=seeded(Object.keys(MODIFIERS).filter(id=>{const m=MODIFIERS[id];return r.hp[m.unit]>0&&!m.job&&!m.curse&&!m.requires&&!AP_STONES[id]&&!r.modifiers.includes(id)&&['common','uncommon','rare'].includes(m.rarity??'common');}),r.seed+r.stage*1237);const study=campStock(r,eligible,1)[0];if(study)offers.push({id:'study-'+study,name:'Study '+MODIFIERS[study].name,description:MODIFIERS[study].description});}if(r.events&&r.stage>=4){const event=(r.seed+r.stage)%3;if(event===0){for(const id of r.modifiers.filter(id=>MODIFIERS[id]?.curse))offers.push({id:'purify-'+id,name:'Purify '+MODIFIERS[id].name,description:'Remove the cursed stone and both its benefit and drawback.'});}else if(event===1){const candidates=seeded(Object.keys(MODIFIERS).filter(id=>{const m=MODIFIERS[id];return r.hp[m.unit]>=4&&!r.modifiers.includes(id)&&m.requires&&r.modifiers.includes(m.requires)&&m.rarity==='epic';}),r.seed+r.stage*8191);const training=r.trainingChoice===1?ids.flatMap(hero=>{
 const epic=candidates.filter(id=>MODIFIERS[id].unit===hero&&!MODIFIERS[id].curse&&!MODIFIERS[id].job&&!AP_STONES[id]);
 if(epic.length||r.advancedTraining!==1||r.stage<12)return campStock(r,epic,1);
 // Advanced training is a fallback for a developed Job, not an alternate way to acquire a Job.
 const advanced=seeded(Object.keys(MODIFIERS).filter(id=>{const m=MODIFIERS[id];return m.unit===hero&&r.hp[hero]>=4&&m.rarity==='legendary'&&!m.curse&&!m.job&&!AP_STONES[id]&&!r.modifiers.includes(id)&&m.requires&&MODIFIERS[m.requires]?.job&&r.modifiers.includes(m.requires);}),r.seed+r.stage*8191);
 return campStock(r,advanced,1);
 }):candidates.slice(0,1);for(const id of training){const m=MODIFIERS[id];offers.push({id:'train-'+id,name:'Train '+m.name,description:m.description+' Costs 3 HP from its hero.'});}}else{const candidates=seeded(Object.keys(MODIFIERS).filter(id=>{const m=MODIFIERS[id];return r.hp[m.unit]>=5&&m.curse&&!r.modifiers.includes(id)&&(!m.requires||r.modifiers.includes(m.requires));}),r.seed+r.stage*8191);const shrine=r.shrineChoice===1?ids.flatMap(hero=>campStock(r,candidates.filter(id=>MODIFIERS[id].unit===hero),1)):candidates.slice(0,1);for(const id of shrine){const m=MODIFIERS[id];offers.push({id:'shrine-'+id,name:'Accept '+m.name,description:m.description+' Costs 4 HP from its hero.'});}}}const paidUsed=r.independentMerchant===1&&r.merchantHistory?.some(x=>x.stage===r.stage);offers.push(...tradeOptions(r).filter(o=>!(paidUsed&&o.id.startsWith('buy-'))));if(r.medicalSupplies===1&&r.independentMerchant===1&&r.tradeEvents&&r.stage>=4&&(r.seed+r.stage)%4===0&&!paidUsed&&r.salvage>=3){for(const id of ids){const max=CLASSES[kinds[id]].hp;if(r.hp[id]>0&&r.hp[id]<=max-2)offers.push({id:'medic-'+id,name:'Medical supplies: '+CLASSES[kinds[id]].name,description:'Restore 2 HP for 3 Salvage. Uses the merchant purchase allowance, not your camp activity.'});}}offers.push({id:'leave',name:'Continue journey',description:'Leave without using the camp.'});return offers;}
export function campPreview(r,id){if(!campOptions(r).some(x=>x.id===id))return null;const hp={...r.hp},modifiers=[...r.modifiers];let salvage=r.salvage??0;const [kind,...rest]=id.split('-'),key=rest.join('-');if(kind==='rescue')hp[key]=Math.ceil(CLASSES[kinds[key]].hp/2);if(kind==='rest')hp[key]=Math.min(CLASSES[kinds[key]].hp,hp[key]+4);if(kind==='medic'){hp[key]+=2;salvage-=3;}if(kind==='study')modifiers.push(key);if(kind==='purify'){const remove=new Set([key]);let changed=true;while(changed){changed=false;for(const m of modifiers)if(!remove.has(m)&&remove.has(MODIFIERS[m]?.requires)){remove.add(m);changed=true;}}for(let i=modifiers.length-1;i>=0;i--)if(remove.has(modifiers[i]))modifiers.splice(i,1);}if(kind==='train'||kind==='shrine'){hp[MODIFIERS[key].unit]-=kind==='train'?3:4;modifiers.push(key);}if(kind==='buy'){salvage-=tier(key)+2;modifiers.push(key);}if(kind==='swap'||kind==='forge'){const parts=key.split('~'),add=parts.pop();for(const m of parts)modifiers.splice(modifiers.indexOf(m),1);modifiers.push(add);}if(kind==='vault'){if(key==='salvage')salvage+=3;else modifiers.push(key);}return {hp,modifiers,salvage};}
export function chooseCamp(r,id){const result=campPreview(r,id);if(!result)return false;r.hp=result.hp;r.modifiers=result.modifiers;if(r.tradeEvents)r.salvage=result.salvage;if(r.independentMerchant===1&&(id.startsWith('buy-')||id.startsWith('medic-')))(r.merchantHistory??=[]).push({stage:r.stage,choice:id});else (r.campHistory??=[]).push({stage:r.stage,choice:id});return true;}
export function validExpedition(r){try{return r?.version===1&&r.catalog===14&&Number.isInteger(r.seed)&&r.seed>=0&&r.seed<=0xffffffff&&Number.isInteger(r.stage)&&r.stage>=0&&[4,12,24,36].includes(expeditionLength(r))&&r.stage<expeditionLength(r)&&(Object.hasOwn(ENCOUNTERS,r.node)||((r.layoutVersion??1)>=15&&V15_ENCOUNTER_IDS.includes(r.node)))&&['battle','reward','route','victory','defeat'].includes(r.status)&&ids.every(id=>Number.isInteger(r.hp[id])&&r.hp[id]>=0&&r.hp[id]<=CLASSES[kinds[id]].hp)&&Array.isArray(r.modifiers)&&new Set(r.modifiers).size===r.modifiers.length&&r.modifiers.every(id=>Object.hasOwn(MODIFIERS,id))&&(!r.tradeEvents||Number.isSafeInteger(r.salvage)&&r.salvage>=0)&&Array.isArray(r.history)&&Array.isArray(r.rewards)&&r.history.length===r.stage+(r.status==='battle'?0:1)&&r.rewards.length===r.stage+(['route','victory'].includes(r.status)?1:0)&&validState(r.battle)&&(!r.campHistory||Array.isArray(r.campHistory)&&new Set(r.campHistory.map(x=>x.stage)).size===r.campHistory.length&&r.campHistory.every(x=>Number.isInteger(x.stage)&&x.stage>=0&&x.stage<=r.stage&&typeof x.choice==='string'))&&(!r.merchantHistory||r.independentMerchant===1&&Array.isArray(r.merchantHistory)&&new Set(r.merchantHistory.map(x=>x.stage)).size===r.merchantHistory.length&&r.merchantHistory.every(x=>Number.isInteger(x.stage)&&x.stage>=4&&x.stage<=r.stage&&x.stage%4!==3&&typeof x.choice==='string'&&(x.choice.startsWith('buy-')&&Object.hasOwn(MODIFIERS,x.choice.slice(4))||r.medicalSupplies===1&&x.choice.startsWith('medic-')&&ids.includes(x.choice.slice(6)))))&&r.battle.expedition===true&&r.battle.encounter===r.node&&ids.every(id=>unit(r.battle,id)?.kind===kinds[id])&&JSON.stringify(r.battle.modifiers)===JSON.stringify(r.status==='route'||r.status==='victory'?r.battle.modifiers:r.modifiers);}catch{return false;}}
export function expeditionCheckpoint(r){return {...structuredClone(r),battle:checkpoint(r.battle)};}

// Development saves adopt current production rules without replacing the active battle.
export function activateCurrentExpedition(r){if(!validExpedition(r)||![12,24,36].includes(expeditionLength(r)))return r;Object.assign(r,{hexRecovery:true,apRewards:true,conditions:true,conditionCatalog:2,camps:true,classicRecoveryCamp:1,events:true,tradeEvents:true,objectiveEligibility:1,buildRewards:1,shortRewardCatalog:2,godRewards:1,godCatalog:2,progressionRules:1,replayRules:1,routeVariety:1,classicVariety:1,routeFreshness:1,combatFreshness:1,campBuildAffinity:1,campTradeAffinity:1,independentMerchant:1,medicalSupplies:1,forgeIngredientPriority:1,trainingChoice:1,advancedTraining:1,shrineChoice:1,biomeBosses:1,contextualConditions:1,firstBossJob:1,layoutVersion:15,});r.salvage??=0;return r;}
