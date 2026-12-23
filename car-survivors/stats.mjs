import {accumulatePayback} from './evolution-finisher.mjs';
import {weaponStats} from './weapon-data.mjs';
import {noteDamage} from './damage-feedback.mjs';
import {sound} from './audio-events.mjs';
import {weaponMetric} from './telemetry.mjs';
export const baseStats={hp:100,recovery:0,armor:0,firepower:1,area:1,velocity:1,duration:1,amount:0,cooldown:1,speed:1,luck:1,growth:1,greed:1,threat:1,magnet:1,revival:0,invulnerability:.5,density:0,fever:1,acceleration:1,braking:1,turning:1,grip:1,nitroCapacity:100,nitroEfficiency:1,nitroRecharge:1,boostPower:1,ramPower:1,impactResistance:0,shutdownDelay:5,crankDuration:1.15,distanceCharge:1,energyCharge:1,sentryRate:1,revengeGain:1,chainReach:1,markBlast:1,vortexForce:1,radialPierce:0,ramRefund:0};
export const equipment=[
['equipment-high-caliber-rounds','High-Caliber Rounds',5,100,'firepower',.1],
['equipment-armor-plating','Armor Plating',5,100,'armor',1],
['equipment-reinforced-chassis','Reinforced Chassis',5,90,'hp',.2,'multiply'],
['equipment-repair-pump','Repair Pump',5,90,'recovery',.2],
['equipment-quick-loader','Quick Loader',5,50,'cooldown',-.08],
['equipment-blast-amplifier','Blast Amplifier',5,100,'area',.1],
['equipment-velocity-kit','Velocity Kit',5,100,'velocity',.1],
['equipment-extended-battery','Extended Battery',5,100,'duration',.1],
['equipment-twin-mount','Twin Mount',2,50,'amount',1],
['equipment-turbocharger','Turbocharger',5,50,'speed',.1],
['equipment-salvage-magnet','Salvage Magnet',5,100,'magnet',.3182567,'multiply'],
['equipment-lucky-dice','Lucky Dice',5,100,'luck',.1],
['equipment-training-computer','Training Computer',5,70,'growth',.08],
['equipment-scrap-license','Scrap License',5,70,'greed',.1],
['equipment-threat-beacon','Threat Beacon',5,40,'threat',.1],
['equipment-spare-engine','Spare Engine',2,40,'revival',1],
['equipment-overdrive-module','Overdrive Module',9,40,'special',0],
['equipment-impact-buffer','Impact Buffer',5,40,'invulnerability',.05],
['equipment-traffic-transmitter','Traffic Transmitter',5,40,'special',0],
['equipment-close-ratio-transmission','Close-Ratio Transmission',5,80,'acceleration',.15],['equipment-ceramic-brakes','Ceramic Brakes',5,70,'braking',.18],['equipment-quick-steering-rack','Quick Steering Rack',5,80,'turning',.1],['equipment-competition-tires','Competition Tires',5,80,'grip',.12],['equipment-auxiliary-nitro-tank','Auxiliary Nitro Tank',5,70,'nitroCapacity',20],['equipment-metering-valve','Metering Valve',5,70,'nitroEfficiency',.15],['equipment-high-flow-pump','High-Flow Pump',5,70,'nitroRecharge',.18],['equipment-boost-injector','Boost Injector',5,60,'boostPower',.12],['equipment-reinforced-ram','Reinforced Ram',5,70,'ramPower',.35],['equipment-impact-cage','Impact Cage',5,70,'impactResistance',.08],['equipment-idle-regulator','Idle Regulator',5,65,'shutdownDelay',.45],['equipment-high-torque-starter','High-Torque Starter',5,65,'crankDuration',-.10],['equipment-distance-governor','Distance Governor',5,60,'distanceCharge',.15],['equipment-capacitor-bank','Capacitor Bank',5,60,'energyCharge',.15],['equipment-sentry-battery','Sentry Battery',5,60,'sentryRate',.12],['equipment-revenge-coil','Revenge Coil',5,60,'revengeGain',.2],['equipment-arc-conductor','Arc Conductor',5,60,'chainReach',.12],['equipment-demolition-fuse','Demolition Fuse',5,60,'markBlast',.15],['equipment-magnetic-core','Magnetic Core',5,60,'vortexForce',.15],['equipment-flare-rack','Flare Rack',5,60,'radialPierce',1],['equipment-nitro-recycler','Nitro Recycler',5,60,'ramRefund',2]
].map(([id,name,max,weight,stat,delta,mode])=>({id,name,max,weight,stat,delta,mode}));
export function derive(ranks,bonuses={}){const v={...baseStats};for(const [k,n] of Object.entries(bonuses)){if(k==='hp')v.hp*=1+n;else v[k]=(v[k]||0)+n}for(const e of equipment){const n=Math.min(e.max,Math.max(0,ranks[e.id]||0));if(e.id==='omni'){const bonus=n? .04+Math.min(n-1,7)*.03:0;for(const k of ['firepower','area','velocity','duration'])v[k]+=bonus;if(n===9)v.threat+=1}else if(e.id==='density'){v.density+=10*n;v.fever+=.1*n}else if(e.mode==='multiply')v[e.stat]*=Math.pow(1+e.delta,n);else v[e.stat]+=e.delta*n}v.cooldown=Math.max(.1,v.cooldown);v.shutdownDelay=Math.max(2,Math.min(10,v.shutdownDelay));v.crankDuration=Math.max(.35,Math.min(3,v.crankDuration));return v}
export function refresh(s){const old=s.stats?.hp||100,oldNitro=s.stats?.nitroCapacity||100;s.stats=derive(s.ranks,s.bonuses);s.p.hp=Math.min(s.stats.hp,s.p.hp+Math.max(0,s.stats.hp-old));const v=s.stats;s.nitro=Math.min(v.nitroCapacity,(s.nitro??oldNitro)+Math.max(0,v.nitroCapacity-oldNitro));s.p.driveStats=v;s.build={damage:v.firepower,interval:.27*v.cooldown,amount:1+v.amount,speed:12*v.speed,magnet:5*v.magnet}}
export function hit(s,damage,origin=null,attacker=origin){if(s.invuln>0||s.p.hp<=0)return false;const aegis=s.weapons.find(w=>w.id==='aegis'),dx=origin?origin.x-s.p.x:0,dz=origin?origin.z-s.p.z:0,d=Math.hypot(dx,dz),now=s.evolutionClock||0,barrier=s.aegisBarrier;if(aegis&&s.engine!=='off'&&s.engine!=='cranking'&&barrier&&barrier.until>now&&d>.001&&(dx*barrier.dx+dz*barrier.dz)/d>=Math.cos(barrier.half)){s.aegisBarrier=null;const m=weaponMetric(s,'aegis');if(m)m.absorbed+=damage;s.shieldFeedback={kind:'absorb',time:s.time};sound(s,'shield-absorb');s.invuln=s.stats.invulnerability;return true}if(s.shield>0){if(aegis){s.aegisBlocks=(s.aegisBlocks||0)+1;if(d>.001){const v=weaponStats(aegis.id,aegis.rank,s.stats);s.aegisBarrier={dx:dx/d,dz:dz/d,until:now+v.barrierLife,half:v.barrierHalf}}}const m=weaponMetric(s,s.weapons.some(w=>w.id==='aegis')?'aegis':'shield');if(m)m.absorbed+=damage;s.shield--;s.shieldFeedback={kind:s.shield?'absorb':'depleted',time:s.time};sound(s,s.shield?'shield-absorb':'shield-depleted');s.invuln=s.stats.invulnerability;return true}const before=s.p.hp;s.p.hp=Math.max(0,s.p.hp-Math.max(1,damage-s.stats.armor));noteDamage(s.p,before);if(s.metrics)s.metrics.damageTaken+=before-s.p.hp;accumulatePayback(s,before-s.p.hp,attacker);s.invuln=s.stats.invulnerability;if(s.p.hp<=0&&s.revivesUsed<s.stats.revival){s.revivesUsed++;s.p.hp=s.stats.hp*.5;s.invuln=2}return true}

// Preserve the shared defenses and attribute actual HP loss to enemy attack types.
// This records requested damage even when invulnerability or a shield blocks it.
export function enemyHit(s,source,damage,origin,attacker=origin){
 const before=s.metrics?.damageTaken||0,result=hit(s,damage,origin,attacker);
 if(s.metrics){
  const key=(attacker?.kind||'unknown')+':'+source;
  const rows=s.metrics.enemyDamage??={},row=rows[key]??={attempts:0,accepted:0,rawDamage:0,hpLost:0};
  row.attempts++;row.rawDamage+=damage;if(result)row.accepted++;
  row.hpLost+=Math.max(0,s.metrics.damageTaken-before);
 }
 return result;
}
