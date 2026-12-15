// Render-only orientation smoothing. Navigation and collision use actual yaw.
export function smoothEnemyVisualYaw(previous,target,dt,{rate=18,maxRate=12}={}){
 if(!Number.isFinite(target))return Number.isFinite(previous)?previous:0;
 if(!Number.isFinite(previous))return target;
 const delta=Math.atan2(Math.sin(target-previous),Math.cos(target-previous));
 const step=Math.min(Math.abs(delta)*(1-Math.exp(-rate*Math.max(0,dt))),maxRate*Math.max(0,dt));
 return previous+Math.sign(delta)*step;
}
