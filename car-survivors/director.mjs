import {trafficDurability,eliteDurability,replacementInterval,spawnBatch} from './balance.mjs';
import {stageWave,stageEvents} from './stage-encounters.mjs';
import {specialists,specialistWeights} from './enemy-data.mjs';
import {waveGroups,spawnDirection,formationSlot,formationPoint} from './enemy-formations.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';
import {traits} from './traits.mjs';
import {handling} from './handling.mjs';
import {VEHICLE_SCALE} from './driving.mjs';
import {circuitTime,cycleIndex} from './stages.mjs';
export const enemyTypes={...specialists,
car:{hp:2.5,speed:5.3125,contact:20,xp:1,size:1},bike:{hp:1.25,speed:9.5625,contact:14,xp:1,size:.7},truck:{hp:11.25,speed:3.71875,contact:36,xp:3,size:1.35},interceptor:{hp:5,speed:7.4375,contact:24,xp:2,size:1},elite:{hp:15,levelScale:true,speed:6.90625,contact:44,xp:10,size:1.6,crate:true},boss:{hp:27.5,levelScale:true,speed:4.78125,contact:60,xp:25,size:2.2,crate:true}};
import {waves} from './wave-data.mjs';
export {waves};
export const encounters=[{time:45,kind:'elite'},{time:120,kind:'elite'},{time:240,kind:'elite'},{time:300,kind:'warden'},...Array.from({length:8},(_,i)=>({time:480+i*150,kind:i===5?'boss':i%2?'overlord':'elite'})),{time:1740,kind:'overlord'}];
export function rand(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296}
export function waveAt(time){return waves[Math.min(29,Math.max(0,Math.floor(time/60)))]}
export function spawnEnemy(s,kind,inner,outer,side,formation=null,position=null,options={}){const d=enemyTypes[kind],pos=s.roadSession.spawn({kind,size:d.size*VEHICLE_SCALE},s.enemies,{...options,...(position?{preferred:position}: {})});if(!pos)return false;const hp=d.hp*s.stats.threat*s.rules.pressure*(d.levelScale?eliteDurability(circuitTime(s),s.level):trafficDurability(circuitTime(s)))*(1+cycleIndex(s));s.enemies.push({kind,...pos,yaw:Math.atan2(s.p.x-pos.x,s.p.z-pos.z),velocity:0,handling:handling(null,kind),mass:traits(null,kind).mass,trafficId:s.nextTrafficId=(s.nextTrafficId||0)+1,formation,armor:d.armor||0,ramResistance:d.ramResistance||0,hp,maxHP:hp,speed:d.speed*s.stats.threat*s.rules.speed,contact:d.contact*(0.65+0.35*Math.min(1,circuitTime(s)/300)),xp:d.xp,size:d.size*VEHICLE_SCALE,crate:!!d.crate});return true}
export function tickDirector(s,dt,inner,outer,profile=null){let mark=profile?profile.begin():0;const local=circuitTime(s),cycle=cycleIndex(s);if(s.eventCycle!==cycle){s.eventCycle=cycle;s.eventIndex=0}const w=stageWave(s,local);s.wave=w.minute+1;s.waveName=w.name;s.spawn-=dt*s.rules.clock;const weights=specialistWeights(w,Object.fromEntries(Object.entries(w.weights).map(([k,v],i)=>[k,v*s.rules.weights[i]])));if(profile)mark=profile.phase('waveSetup',mark);const population=s.roadSession,isDistant=population.isDistant,ordinary=s.enemies.filter(e=>e.hp>0&&population.canRetire(e)),active=ordinary.filter(e=>!isDistant(e)).length,target=Math.min(350,Math.ceil(w.population*s.rules.pressure*s.stats.threat*(1+.5*cycle))+Math.floor(s.stats.density)),minimum=Math.ceil(target*w.floor);s.encounter={active,target,minimum,total:ordinary.length};s.encounter.reliefExcess=w.identity==='relief'?Math.max(0,ordinary.length-target):0;if(profile)mark=profile.phase('populationAccounting',mark);if(w.identity==='relief'&&ordinary.length>target&&s.time>=(s.nextReliefCull||0)){const excess=ordinary.filter(isDistant).slice(0,Math.min(8,ordinary.length-target));if(excess.length){const retired=new Set(excess);for(const e of retired)s.roadSession?.forget(e);s.enemies=s.enemies.filter(e=>!retired.has(e));s.retired=(s.retired||0)+excess.length}s.nextReliefCull=s.time+.25}if(profile)mark=profile.phase('reliefRetirement',mark);if(s.spawn<=0){s.spawn=replacementInterval(w,local,s.stats.threat,s.rules.pressure);const deficit=Math.max(0,minimum-active),n=Math.min(spawnBatch(w,deficit),Math.max(0,target-active),Math.max(0,350-ordinary.length),Math.max(0,362-s.enemies.length));spawnWaveGroups(s,w,weights,n,inner,outer)}

if(profile)mark=profile.phase('ordinarySpawn',mark);const events=stageEvents(s,encounters);while(s.eventIndex<events.length&&local>=events[s.eventIndex].time&&s.enemies.length<362){const e=events[s.eventIndex];if(!spawnEnemy(s,e.kind,inner,outer,rand(s)<.5?-1:1))break;s.eventIndex++}if(profile){profile.phase('scheduledSpawn',mark);profile.end()}}



// The population budget remains the director's authority. Failed formation
// placements fall back to independent, offscreen traffic without adding units.
export function spawnWaveGroups(s,w,weights,n,inner=82,outer=118){
 if(n<=0)return 0;
 let count=0;
 for(const group of waveGroups(w,weights,n,()=>rand(s))){
  const {identity,wing,kinds}=group,direction=spawnDirection(s.p.yaw,identity,wing);
  let leader=null,followers=0;
  const coordinated=['heavy','pincer','pursuit','swarm'].includes(identity)&&kinds.length>1,remaining=identity==='heavy'?10:7;
  for(let i=0;i<kinds.length;i++){
   const kind=kinds[i],opts={direction};
   if(leader&&coordinated){
    const spec={kind,size:enemyTypes[kind].size*VEHICLE_SCALE},spacing=vehicleClearance(leader)+vehicleClearance(spec)+.8;
    const slot=formationSlot(identity,group.slots[i-1]??i,wing,kind,spacing),preferred=formationPoint(leader,leader.yaw,slot);
    const f={identity,role:'follower',leaderId:leader.trafficId,remaining,...slot};
    if(spawnEnemy(s,kind,inner,outer,wing,f,preferred,{...opts,requirePreferred:true,anchor:{x:leader.x,z:leader.z,margin:vehicleClearance(leader)}})){followers++;count++;continue}
   }
   if(spawnEnemy(s,kind,inner,outer,wing,null,null,opts)){
    count++;
    if(!leader&&coordinated){
     leader=s.enemies.at(-1);leader.formation={identity,role:'leader',leaderId:leader.trafficId,remaining,forward:0,lateral:0};
    }
   }
  }
  if(leader&&!followers)leader.formation=null;
 }
 return count;
}
