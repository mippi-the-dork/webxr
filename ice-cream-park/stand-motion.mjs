// Render-only stand poses. All timing is sampled from the production clock.
// The footprint, placement ring, coverage indicators and construction bar do not move.
const clamp=n=>Math.max(0,Math.min(1,Number.isFinite(n)?n:0));
const smooth=n=>{const t=clamp(n);return t*t*(3-2*t);};
export function standPose({building=false,progress=1,charge=0,flash=0,actionLife=0,upgrade=false,reduced=false}={}){
 if(reduced)return {x:1,y:1,z:1,lift:0};
 if(building){
  // Upgrades retain the existing cart footprint; construction grows from the ground.
  const p=smooth(progress),scale=upgrade?1:.78+.22*p;
  return {x:scale,y:upgrade?.94+.06*p:scale,z:scale,lift:0};
 }
 // The last quarter of the four-beat cycle is the anticipation beat.
 const anticipation=smooth((clamp(charge)-.75)/.25);
 // A real process event can intensify the recovery, but cannot move the activation earlier.
 const fire=clamp(flash),event=clamp(actionLife/.18),release=Math.max(fire,event);
 const compress=anticipation*(1-release),stretch=release;
 return {x:1+.035*compress-.018*stretch,y:1-.105*compress+.065*stretch,z:1+.035*compress-.018*stretch,lift:0};
}
