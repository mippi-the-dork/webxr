import {tacticalPreview} from './hex-tactical-preview.mjs?v=hex-101';
import {impactEmphasis} from './hex-impact-emphasis.mjs';
import {actionEffect} from './hex-attack-effects.mjs?v=hex-116';
import {impactProfile} from './hex-feedback-timing.mjs';
import {copy,beginEnemy,enemyAction,unit,alive,unitName,previewAction,reachable} from './hex-combat.mjs?v=hex-136';
// Conditional forecast uses the same deterministic enemy phase as committed play.
export function forecast(s){
 if(s.phase!=='player'||s.outcome)return null;
 const next=copy(s);next.events=[];beginEnemy(next);
 const steps=[];let guard=0;
 while(next.phase==='enemy'&&!next.outcome&&guard++<1000){const prior=next.units.map(u=>({id:u.id,pos:u.pos,hp:u.hp})),eventCount=next.stats.actions;const result=enemyAction(next);if(result){const event=next.stats.actions>eventCount?next.events.findLast(e=>e.type==='action'):null;steps.push({...result,target:event?.target??null,from:prior.find(u=>u.id===result.id)?.pos,changes:prior.flatMap(u=>{const v=unit(next,u.id);return v.hp!==u.hp||v.pos!==u.pos?[{id:u.id,from:u.pos,to:v.pos,hpBefore:u.hp,hpAfter:v.hp}]:[];})});}}
 if(next.phase==='enemy'&&!next.outcome)return null;
 const damage=alive(s).filter(u=>u.team==='player').map(u=>({id:u.id,pos:u.pos,name:unitName(u),amount:u.hp-unit(next,u.id).hp,remaining:unit(next,u.id).hp})).filter(u=>u.amount>0);
 return {damage,steps,outcome:next.outcome};
}
export function actionOverlay(s,id,mode,target){
 if(!mode||target===null)return null;
 const p=previewAction(s,id,mode,target);if(!p.ok)return null;
 const u=unit(s,id);
 const path=['move','reposition','climb'].includes(mode)?[u.pos,...reachable(s,u,mode).get(target)]:['shoot','snipe','pebble','leap','volley','pinning','lunge','dash','hook','tether','flare','scatter','siphon','transpose','exchange','strike','cleave','bulwark','shove','riposte','sweep'].includes(mode)?[u.pos,target]:[];
 const overlay={path,moves:p.moves??[],terrain:p.terrainChanges??[],impacts:p.impacts??[],damage:p.damage,details:p.damageDetails??[],laneChanges:p.laneChanges??[],cooperation:p.cooperation??[],access:p.access??[]};return {...overlay,tactical:tacticalPreview(s,id,mode,target,overlay)};
}

// Derive feedback from committed state changes, never from guessed damage.
// Boss-specific committed effects retain the shared action family and sound envelope.
// Only successful, actually changed sites receive effects through fxTargets.
const bossEffects={
 miresovereign:{bog:[0x8b9d59,8],strike:[0xaac87b,6]},
 drownedcolossus:{shove:[0x9edbd1,10]},
 fallenarchitect:{raise:[0xe3bc75,9],lower:[0xbba178,9]},
 oathkeeper:{brace:[0xf1d18a,8]}
};
function committedEffect(action,role){const base=actionEffect(action),accent=bossEffects[role]?.[action];return accent?{...base,color:accent[0],particles:accent[1]}:base;}
export function combatCues(before,after){
 let overlap=Math.min(before.events.length,after.events.length);while(overlap&&JSON.stringify(before.events.slice(-overlap))!==JSON.stringify(after.events.slice(0,overlap)))overlap--;const events=after.events.slice(overlap);
 // Event arrays are capped; locate the last action explicitly when one was committed.
 const start=after.stats.actions>before.stats.actions?after.events.findLastIndex(e=>e.type==='action'):-1;
 const fresh=start>=0?after.events.slice(start):events;
 const action=fresh.find(e=>e.type==='action'),actor=action?unit(before,action.id):null;
 const moves=before.units.filter(u=>u.hp>0&&unit(after,u.id).pos!==u.pos).map(u=>{
  const v=unit(after,u.id),path=actor?.id===u.id&&['move','reposition','climb'].includes(action?.action)?reachable(before,u,action.action).get(v.pos):null;
  return {id:u.id,from:u.pos,to:v.pos,pushed:fresh.some(e=>e.type==='push'&&e.id===u.id),path:[u.pos,...(path??[v.pos])]};
 });
 const terrain=after.tiles.flatMap((t,i)=>t.h!==before.tiles[i].h||t.surface!==before.tiles[i].surface||t.wall!==before.tiles[i].wall||t.immutable!==before.tiles[i].immutable?[{pos:i,from:before.tiles[i].h,to:t.h,fromSurface:before.tiles[i].surface,toSurface:t.surface,fromWall:before.tiles[i].wall,toWall:t.wall,fromImmutable:before.tiles[i].immutable,toImmutable:t.immutable}]:[]);
 const hits=before.units.flatMap(u=>{const v=unit(after,u.id);return v.hp<u.hp?[{id:u.id,pos:v.pos,amount:u.hp-v.hp,fallen:v.hp===0}]:[];});
 const shot=actor&&['shoot','snipe','pebble','volley','pinning','tether','scatter','siphon','flare'].includes(action.action)?{from:actor.pos,to:action.target}:null;
 const strike=actor&&['strike','cleave','bulwark','shove','lunge','riposte','sweep','hook'].includes(action.action)?{from:actor.pos,to:action.target}:null;
 const heals=before.units.flatMap(u=>{const v=unit(after,u.id);return v.hp>u.hp?[{id:u.id,pos:v.pos,amount:v.hp-u.hp}]:[];});const status=fresh.filter(e=>e.type==='status'||e.type==='guard').map(e=>({id:e.id,message:e.message}));
 const blocked=fresh.filter(e=>e.type==='damage'&&unit(before,e.id)?.role==='oathkeeper').flatMap(e=>{const amount=(e.breakdown??[]).filter(b=>['Oathbound protection','Brace'].includes(b.label)&&b.amount<0).reduce((n,b)=>n-b.amount,0);const v=unit(before,e.id),source=unit(before,e.source);return amount&&v&&source?[{id:e.id,pos:v.pos,from:source.pos,amount}]:[];});const defeated=hits.filter(h=>h.fallen).map(h=>({id:h.id,from:unit(before,h.id).pos,to:h.pos,drop:fresh.some(e=>e.type==='fall'&&e.id===h.id)}));const cues={actor:actor?.id??null,actorKind:actor?.kind??null,actorRole:actor?.role??null,blocked,defeated,moves,terrain,stepSurfaces:(moves.find(m=>!m.pushed)?.path??[]).slice(1).map(i=>after.tiles[i]?.surface),waterSites:[...new Set(moves.flatMap(m=>m.path.slice(1)).filter(i=>after.tiles[i]?.surface==='water'))],hits,heals,status,action:action?.action??null,target:action?.target??null,shot,strike,guard:fresh.find(e=>e.type==='guard')?.target??null,outcome:before.outcome===after.outcome?null:after.outcome,events:fresh};return {...cues,impact:impactProfile(cues),fx:committedEffect(cues.action,actor?.role),emphasis:impactEmphasis(cues)};
}

// Shared markers for flat and 3D presentation; no combat mutations.
export function objectiveMarker(s,i){const o=s.objective;if(!o?.zone.includes(i))return null;const t=s.tiles[i];const done=o.kind==='patrol'&&o.visited?.includes(i)||o.kind==='construct'&&t.h>=o.height||o.kind==='demolish'&&t.h<=o.height;return {done:!!done,label:done?'Secured':o.kind==='construct'?'Raise to '+o.height:o.kind==='demolish'?'Lower to '+o.height:o.kind==='patrol'?'Visit site':'Objective'};}
export function bossProtection(s,u){
 if(!u||u.hp<=0)return null;
 if(u.role==='miresovereign'&&s.tiles[u.pos]?.surface==='mud')return {kind:'mirearmor',color:0xb3d492,supporters:[]};
 if(u.role==='fallenarchitect'&&s.units.some(v=>v.hp>0&&v.team!==u.team&&s.tiles[v.pos]?.h<s.tiles[u.pos]?.h))return {kind:'elevationarmor',color:0xe3bc75,supporters:[]};
 if(u.role==='oathkeeper'){
  const [q,r]=s.coordinates[u.pos],supporters=s.units.filter(v=>{if(v.hp<=0||v.team!==u.team||v.kind!=='medic')return false;const [x,y]=s.coordinates[v.pos];return Math.max(Math.abs(x-q),Math.abs(y-r),Math.abs(x+y-q-r))<=2;}).map(v=>v.id);
  if(supporters.length)return {kind:'oatharmor',color:0xf1d18a,supporters};
 }
 return null;
}
export function unitMarkers(s,u){const out=[],protection=bossProtection(s,u);if(protection)out.push({kind:protection.kind,label:({mirearmor:'Mire armor · 1 direct damage reduction',elevationarmor:'Architect armor · 1 reduction against lower attackers',oatharmor:'Oathbound protection · 1 direct damage reduction'})[protection.kind]});if(s.objective?.target===u.id)out.push({kind:'priority',label:'Priority target'});if(s.braced?.[u.id])out.push({kind:'guard',label:'Braced'});if(s.guard===u.id)out.push({kind:'guard',label:'Guarded'});if(s.slowed?.[u.id])out.push({kind:'slow',label:'−1 AP next turn'});if(u.team==='enemy'&&s.phase==='player'){const m=s.modifiers??[],c=s.combo?.[u.id]??{};if(c.lowered)out.push({kind:'synergy',label:'Lowered · Strike bonus this turn'});if(c.shot&&m.some(x=>['markedearth','openingstrike'].includes(x)))out.push({kind:'synergy',label:'Marked · combo ready'});if(c.pushed)out.push({kind:'synergy',label:'Displaced · Shoot bonus this turn'});}return out;}
