import {recordCompositeRam} from './composite-combat.mjs';
import {releaseNitroWrath} from './evolution-traffic.mjs';
import {noteDamage} from './damage-feedback.mjs';
import {impactFeedback,impactSeverity,collisionPoint} from './impact-feedback.mjs';
import {enemyHit} from './stats.mjs';
import {chassis} from './chassis.mjs';

export const RAM_MIN_SPEED=6,RAM_FRONT_DOT=.55,RAM_COOLDOWN=.65;
// Ratio, not a categorical size gate. Keep ordinary equal-mass tuning.
export function ramMassMultiplier(mass,other){return Math.max(.35,Math.min(2.5,Math.sqrt(mass/other)))}
function canRam(s,e){
 const p=s.p;
 if(e.hp<=0||p.hp<=0||!s.boosting||(p.velocity||0)<RAM_MIN_SPEED||e.ramCooldown>0)return false;
 const dx=e.x-p.x,dz=e.z-p.z;
 const front=(dx*Math.sin(p.yaw)+dz*Math.cos(p.yaw))/Math.max(.001,Math.hypot(dx,dz));
 return front>RAM_FRONT_DOT
}
function footprint(v){
 const c=chassis(v.chassisId,v.kind),size=v.size||.72,yaw=v.yaw||0;
 return {w:Math.max(c.width/2,c.axleX+c.wheelWidth/2)*size,l:Math.max(c.length/2,Math.abs(c.axleZ)+c.wheelLength/2)*size,fx:Math.sin(yaw),fz:Math.cos(yaw)}
}
function extent(b,x,z){return b.l*Math.abs(x*b.fx+z*b.fz)+b.w*Math.abs(x*b.fz-z*b.fx)}
// Actual oriented chassis overlap for boost contacts, independent of the
// smaller legacy center-distance threshold used for ordinary damage.
export function ramContact(s,e){
 if(!canRam(s,e))return false;
 const p=s.p,dx=e.x-p.x,dz=e.z-p.z;
 if(dx*dx+dz*dz>9*((p.size||.72)+(e.size||.72))**2)return false;
 const a=footprint(p),b=footprint(e);
 for(const [x,z] of [[a.fx,a.fz],[a.fz,-a.fx],[b.fx,b.fz],[b.fz,-b.fx]]){
  if(Math.abs(dx*x+dz*z)>extent(a,x,z)+extent(b,x,z))return false
 }
 return true
}
export function contact(s,e,dt){
 if(e.hp<=0||s.p.hp<=0)return false;
 const p=s.p,v=s.stats,dx=e.x-p.x,dz=e.z-p.z,d=Math.hypot(dx,dz);
 e.ramCooldown=Math.max(0,e.ramCooldown||0);
 if(canRam(s,e)){
  e.ramCooldown=RAM_COOLDOWN;
  const mass=p.mass||1,other=e.mass||1,ratio=mass/other;
  const speed=p.velocity,point=collisionPoint(p,e);
  const damage=(p.velocity/12)*4*mass*v.ramPower*ramMassMultiplier(mass,other),before=e.hp;
  e.hp-=damage*(1-Math.min(1,Math.max(0,e.ramResistance||0)));noteDamage(e,before);
  if(s.metrics)s.metrics.ramDamage+=Math.min(before,before-e.hp);
  const n=Math.max(.001,d),force=18*Math.min(2.5,ratio);
  e.kx=(e.kx||0)+dx/n*force;e.kz=(e.kz||0)+dz/n*force;
  p.velocity*=1-Math.min(.45,.16*other/mass);
  s.rams=(s.rams||0)+1;impactFeedback(s,'ram',point,impactSeverity(speed,mass,other),{armor:(e.ramResistance||0)>=.5,target:e});
  if(e.hp<=0)s.ramKills=(s.ramKills||0)+1;
  if(e.hp<before){releaseNitroWrath(s,e);recordCompositeRam(s)}
  return true
 }
 if(!e.frozen&&e.hp>0){
  const accepted=enemyHit(s,'contact',(e.contact??20)*(1-Math.min(.75,v.impactResistance||0)),e);
  if(accepted){const point=collisionPoint(p,e),closing=Math.abs((p.velocity||0)*Math.cos((p.yaw||0)-Math.atan2(point.nx,point.nz))-(e.velocity||0)*Math.cos((e.yaw||0)-Math.atan2(point.nx,point.nz)));impactFeedback(s,'contact',point,Math.max(.18,impactSeverity(closing,p.mass||1,e.mass||1)),{target:e})}
 }
 return false
}
