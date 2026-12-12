import {tickBossAttack,tickBossProjectiles} from './boss-attacks.mjs';
import {advanceEntry} from './enemy-entry.mjs';
import {makeRoadObstacles,resolveRoadMotion,roadSpeed,avoidRoadObstacle} from './road-obstacles.mjs';
import {tickSentries,tickWreckMarks} from './new-combat.mjs';
import {engineState,startGate} from './engine-state.mjs';
import {wreckFX,tickCombatFX} from './combat-vfx.mjs';
import {tickMotionFX} from './motion-fx.mjs';
import {makeHazards,tickHazards} from './stage-hazards.mjs';
import {tickWeaponMetrics} from './telemetry.mjs';
import {tickAbility} from './enemy-abilities.mjs';
import {traits,traitBonuses} from './traits.mjs';
import {contact} from './ramming.mjs';
import {handling} from './handling.mjs';
import {steerEnemy,separateTraffic,enemyTarget} from './traffic.mjs';
import {VEHICLE_SCALE,boost} from './driving.mjs';
import {collectXP} from './xp.mjs';
import {constrain,drive,driveVehicle,pursue,trackOffset,trackPoint,trackCoords} from './track.mjs';
import {rulesFor} from './stages.mjs';
import {makeProps,tickProps,tickPickups} from './pickups.mjs';
import {tickShield,tickZones} from './combat-effects.mjs';
import {tickDirector,recycleDistant} from './director.mjs';
import {dropReward,collectCrates} from './rewards.mjs';
import {baseStats,hit,refresh} from './stats.mjs';
import {SpatialGrid} from './spatial.mjs';
import {tickWeapons,tickTraps,tickShots} from './weapons.mjs';
import {checkLevel} from './upgrades.mjs';
export const INNER=82,OUTER=118,MID=100,TAU=Math.PI*2;
export const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const clampPoint=constrain;
export const move=drive;
export function create(seed=123,vehicle=null,garage={},rules=rulesFor()){const s={metrics:{rawDropped:0,rawCollected:0,creditedXP:0,damageTaken:0,ramDamage:0},rules:{...rules},p:{...trackPoint(0),yaw:0,hp:100,size:VEHICLE_SCALE,velocity:0,handling:handling(vehicle?.id),mass:traits(vehicle?.id).mass},nitro:100,nitroDelay:0,boosting:false,enemies:[],shots:[],drops:[],time:0,kills:0,xp:0,spawn:0,fire:0,eventIndex:0,wave:1,scrap:0,crates:[],reward:null,victory:false,seed,level:1,nextXP:5,pending:[],stats:{...baseStats},invuln:0,revivesUsed:0,ranks:{gun:1},weapons:[{id:"gun",rank:1,cooldown:0}],props:makeProps(),hazards:makeHazards(rules.stage),roadObstacles:makeRoadObstacles(rules.stage),propGrid:new SpatialGrid(),pickups:[],propsBroken:0,pickupsCollected:0,feverTimer:0,pickupNotice:'',pickupNoticeTimer:0,mines:[],zones:[],shield:0,shieldTimer:0,shieldInitialized:false,effects:[],grid:new SpatialGrid(),build:{damage:1,interval:.27,amount:1,speed:12,magnet:3}};if(vehicle){s.vehicle=vehicle.id;s.p.chassisId=vehicle.id;s.p.size=vehicle.size*VEHICLE_SCALE;s.p.color=vehicle.color;s.ranks={[vehicle.weapon]:1};s.weapons=[{id:vehicle.weapon,rank:1,cooldown:0}]}s.bonuses={...garage};for(const [k,n] of Object.entries(traitBonuses(vehicle?.id)))s.bonuses[k]=(s.bonuses[k]||0)+n;s.bonuses.threat=(s.bonuses.threat||0)+rules.threat;for(const [k,n] of Object.entries(vehicle?.bonus||{}))s.bonuses[k]=(s.bonuses[k]||0)+n;refresh(s);s.nitro=s.stats.nitroCapacity;s.p.hp=s.stats.hp;s.tokens={reroll:s.stats.reroll||0,skip:s.stats.skip||0,banish:s.stats.banish||0};s.banned=[];s.started=false;s.startPoint={x:s.p.x,z:s.p.z};s.engine='running';s.slowTime=0;return s}
function rand(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296}
export function step(s,input,dt){if(s.p.hp<=0||s.pending.length||s.reward||s.victory)return;const running=engineState(s,input,dt);s.invuln=Math.max(0,s.invuln-dt);const p=s.p;p.hp=Math.min(s.stats.hp,p.hp+s.stats.recovery*dt);s.jamTimer=Math.max(0,(s.jamTimer||0)-dt);const hazardSpeed=s.started?tickHazards(s,dt):1;const prevX=p.x,prevZ=p.z;const driveInput=running?input:{x:0,y:0,boost:false};driveVehicle(p,driveInput.x,driveInput.y,dt,s.build.speed*s.rules.speed*hazardSpeed*roadSpeed(p)*boost(s,s.jamTimer>0?{...driveInput,boost:false}:driveInput,dt));if(s.started)resolveRoadMotion(s,p,{x:prevX,z:prevZ},dt,true);s.travelDelta=Math.hypot(p.x-prevX,p.z-prevZ);if(!startGate(s)){tickMotionFX(s,dt);return}s.time+=dt*s.rules.clock;if(running)tickWeaponMetrics(s,dt);s.metrics.realSeconds=(s.metrics.realSeconds||0)+dt;s.metrics.driveSeconds=(s.metrics.driveSeconds||0)+((p.velocity||0)>=2?dt:0);s.metrics.stallSeconds=(s.metrics.stallSeconds||0)+(running?0:dt);s.metrics.distance=(s.metrics.distance||0)+s.travelDelta;const a=Math.atan2(p.z,p.x);recycleDistant(s,INNER,OUTER);tickDirector(s,dt,INNER,OUTER);if(running)tickShield(s,dt);else{s.shield=0;s.shieldInitialized=false}
s.grid.rebuild(s.enemies);let nearest=null,best=Infinity;for(const e of s.enemies){if(advanceEntry(e,dt))continue;e.ramCooldown=Math.max(0,(e.ramCooldown||0)-dt);const d=Math.hypot(e.x-p.x,e.z-p.z);if(d<best){nearest=e;best=d}const dr=Math.hypot(p.x,p.z)-Math.hypot(e.x,e.z),da=wrap(a+(e.kind==="interceptor"?input.x*.12:0)-Math.atan2(e.z,e.x))*Math.hypot(e.x,e.z);e.frozen=Math.max(0,(e.frozen||0)-dt);tickAbility(s,e,dt);tickBossAttack(s,e,dt);const previous={x:e.x,z:e.z};if(!e.frozen)steerEnemy(e,avoidRoadObstacle(e,enemyTarget(e,p,input,s.time),s.roadObstacles),dt);if(e.kx||e.kz){const k=clampPoint(e.x+(e.kx||0)*dt,e.z+(e.kz||0)*dt);e.x=k.x;e.z=k.z;e.kx=(e.kx||0)*Math.exp(-8*dt);e.kz=(e.kz||0)*Math.exp(-8*dt)}resolveRoadMotion(s,e,previous,dt);if(Math.hypot(e.x-p.x,e.z-p.z)< .9*((e.size||VEHICLE_SCALE)+(p.size||VEHICLE_SCALE))){if(contact(s,e,dt))s.nitro=Math.min(s.stats.nitroCapacity,s.nitro+(s.stats.ramRefund||0))}}
separateTraffic(s.enemies,s.grid,dt);for(const e of s.enemies)if(e.hp>0&&s.roadObstacles.some(o=>o.kind!=='pothole'&&Math.hypot(e.x-o.x,e.z-o.z)<o.radius+.7))resolveRoadMotion(s,e,{x:e.x,z:e.z},0);s.grid.rebuild(s.enemies);s.propGrid.rebuild(s.props.filter(p=>p.hp>0));if(running)tickWeapons(s,s.grid,nearest,best,dt);tickTraps(s,s.grid,dt);tickZones(s,s.grid,dt);
tickBossProjectiles(s,dt);tickShots(s,s.grid,dt,INNER,OUTER);tickSentries(s,s.grid,dt);tickWreckMarks(s,s.grid,dt);tickProps(s,dt);if(s.p.hp>0)tickPickups(s,dt);s.enemies=s.enemies.filter(e=>{if(e.hp>0)return true;s.kills++;wreckFX(s,e);if(s.feverTimer>0)s.scrap+=Math.round(s.stats.greed);dropReward(s,e);return false});tickMotionFX(s,dt);tickCombatFX(s,dt);collectXP(s,dt);collectCrates(s);checkLevel(s);if(!s.rules.endless&&s.time>=s.rules.duration&&s.p.hp>0&&!s.reward&&!s.pending.length)s.victory=true}
