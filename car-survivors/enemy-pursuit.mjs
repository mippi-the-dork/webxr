// Rear pressure is a temporary speed allowance, not a new movement mode.
import { REAR_PURSUIT } from './tuning.mjs';
export const REAR_RAMP=REAR_PURSUIT.rampSeconds,REAR_DECAY=REAR_PURSUIT.decaySeconds,REAR_SPEED_MULTIPLIER=REAR_PURSUIT.speedMultiplier;
const clamp=x=>Math.max(0,Math.min(1,x));
export function tickRearPursuit(e,p,dt,normalTopSpeed,intercepting=false){
 const dx=e.x-p.x,dz=e.z-p.z,d=Math.hypot(dx,dz);
 const rear=d>0?-(dx*Math.sin(p.yaw||0)+dz*Math.cos(p.yaw||0))/d:0;
 // Ease across the rear hemisphere's lateral edges and while the player slows.
 const target=e.hp>0&&!e.entry&&!e.frozen&&!e.warning&&!e.chargeTime&&!e.abilityRecovery&&!e.bossWindup&&!e.bossRecovery&&!intercepting&&normalTopSpeed>0
  ?clamp(rear/.4)*clamp(((p.velocity||0)-2)/3):0;
 const previous=e.rearPressure||0,rate=target>previous?1/REAR_RAMP:1/REAR_DECAY;
 e.rearPressure=previous+Math.max(-dt*rate,Math.min(dt*rate,target-previous));
 if(Math.abs(e.rearPressure-target)<1e-9)e.rearPressure=target;
 e.rearSpeedCap=Math.max(0,normalTopSpeed||0)*REAR_SPEED_MULTIPLIER;
}
export function pursuitSpeed(e){
 const base=e.speed||5;
 if(e.warning>0||e.chargeTime>0||e.abilityRecovery>0||e.frozen>0||e.bossWindup||e.bossRecovery>0)return base;
 return base+Math.max(0,(e.rearSpeedCap||0)-base)*(e.rearPressure||0);
}
