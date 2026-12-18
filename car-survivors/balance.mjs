// Authored pacing curves, deliberately independent of player level for ordinary enemies.
import { PACING } from './tuning.mjs';
export function lateXP(level){const n=Math.max(0,level-40);return 398+16*n+Math.round(.85*n*n)}
export function trafficDurability(seconds){const t=Math.max(0,Math.min(1,(seconds-300)/1500));return 1+3*t*t}
export function eliteDurability(seconds,level){return Math.max(1,Math.min(50,level))*(1+Math.max(0,Math.min(1,(seconds-600)/1200)))}
export function replacementInterval(w,local,threat,pressure){const t=Math.max(0,Math.min(1,(local-600)/1200));return Math.max(PACING.minReplacementInterval,w.interval*(1+.5*Math.max(0,1-local/180))/(threat*pressure))*(1+.25*t)}
export function spawnBatch(w,deficit){return Math.min(PACING.maxSpawnBatch,w.batch+Math.min(PACING.maxBatchDeficitBonus,deficit))}
export function droneOrbitRadius(v){return Math.max(PACING.droneOrbitMinRadius,Math.min(PACING.droneOrbitMaxRadius,2.1+v.radius*.45))}
