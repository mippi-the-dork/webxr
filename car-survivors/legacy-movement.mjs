// Compatibility adapter for ring-based regression fixtures. Browser gameplay no longer selects this path.
import {advanceEntry} from './enemy-entry.mjs';
import {tickEnemyVisualYaw} from './road-visual-yaw.mjs';
import {driveVehicle,constrain} from './track.mjs';
import {steerEnemy,separateTraffic,enemyTarget} from './traffic.mjs';
import {resolveRoadMotion,avoidRoadObstacle} from './road-obstacles.mjs';
import {tickOil} from './status-effects.mjs';
import {tickAbility} from './enemy-abilities.mjs';
import {tickBossAttack} from './boss-attacks.mjs';
import {contact} from './ramming.mjs';
import {VEHICLE_SCALE} from './driving.mjs';
export function driveLegacyPlayer(p,input,dt,speed){driveVehicle(p,input.x,input.y,dt,speed)}
export function updateLegacyEnemies(s,input,dt){const p=s.p;let nearest=null,best=Infinity;
for(const e of s.enemies){if(advanceEntry(e,dt))continue;e.ramCooldown=Math.max(0,(e.ramCooldown||0)-dt);const d=Math.hypot(e.x-p.x,e.z-p.z);if(d<best){nearest=e;best=d}e.frozen=Math.max(0,(e.frozen||0)-dt);tickOil(e,dt);tickAbility(s,e,dt);tickBossAttack(s,e,dt);const previous={x:e.x,z:e.z};if(!e.frozen)steerEnemy(e,avoidRoadObstacle(e,enemyTarget(e,p,input,s.time),s.roadObstacles),dt);if(e.kx||e.kz){const k=constrain(e.x+(e.kx||0)*dt,e.z+(e.kz||0)*dt);e.x=k.x;e.z=k.z;e.kx=(e.kx||0)*Math.exp(-8*dt);e.kz=(e.kz||0)*Math.exp(-8*dt)}resolveRoadMotion(s,e,previous,dt);if(Math.hypot(e.x-p.x,e.z-p.z)< .9*((e.size||VEHICLE_SCALE)+(p.size||VEHICLE_SCALE))){if(contact(s,e,dt))s.nitro=Math.min(s.stats.nitroCapacity,s.nitro+(s.stats.ramRefund||0))}}
for(const e of s.enemies)tickEnemyVisualYaw(e,dt);separateTraffic(s.enemies,s.grid,dt);for(const e of s.enemies)if(e.hp>0&&s.roadObstacles.some(o=>o.kind!=='pothole'&&Math.hypot(e.x-o.x,e.z-o.z)<o.radius+.7))resolveRoadMotion(s,e,{x:e.x,z:e.z},0);
return {nearest,best};
}
