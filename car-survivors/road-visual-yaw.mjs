// Render-only orientation smoothing. Navigation and collision use actual yaw.
export function smoothEnemyVisualYaw(previous,target,dt,{rate=18,maxRate=12}={}){
 if(!Number.isFinite(target))return Number.isFinite(previous)?previous:0;
 if(!Number.isFinite(previous))return target;
 const delta=Math.atan2(Math.sin(target-previous),Math.cos(target-previous));
 const step=Math.min(Math.abs(delta)*(1-Math.exp(-rate*Math.max(0,dt))),maxRate*Math.max(0,dt));
 return previous+Math.sign(delta)*step;
}

// Flow movement changes direction immediately; only the model follows with
// a bounded angular response. Ignore tiny terminal corrections near rest.
export function smoothFlowVisualYaw(previous,target,dt,speed){
 if(!Number.isFinite(previous))return Number.isFinite(target)?target:0;
 if(Number.isFinite(speed)&&speed<.2)return previous;
 return smoothEnemyVisualYaw(previous,target,dt,{rate:10,maxRate:7});
}

// Keep presentation heading separate from instantaneous navigation heading.
export function presentationYaw(e){return Number.isFinite(e.visualYaw)?e.visualYaw:Number.isFinite(e.yaw)?e.yaw:0}
export function tickEnemyVisualYaw(e,dt){
 // Garage entry moves independently of velocity. Do not suppress its rotation.
 e.visualYaw=smoothFlowVisualYaw(e.visualYaw,e.yaw,dt,e.entry?1:e.velocity);
 return e.visualYaw;
}
