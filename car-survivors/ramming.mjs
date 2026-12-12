import {hit} from './stats.mjs';
export function contact(s,e,dt){if(e.hp<=0||s.p.hp<=0)return false;const p=s.p,v=s.stats,dx=e.x-p.x,dz=e.z-p.z,d=Math.hypot(dx,dz),front=(dx*Math.sin(p.yaw)+dz*Math.cos(p.yaw))/Math.max(.001,d);e.ramCooldown=Math.max(0,e.ramCooldown||0);const eligible=(p.velocity||0)>=6&&front>.55&&e.ramCooldown===0;
if(eligible){const damage=(p.velocity/12)*4*(p.size/.72)*v.ramPower;e.hp-=damage;e.ramCooldown=.65;const n=Math.max(.001,d);e.kx=(e.kx||0)+dx/n*4;e.kz=(e.kz||0)+dz/n*4;p.velocity*=.78;s.rams=(s.rams||0)+1;if(s.effects.length<200)s.effects.push({x:e.x,z:e.z,radius:1.4,kind:'rocket',life:.2});}
if(!e.frozen&&e.hp>0)hit(s,(e.contact||10)*(1-Math.min(.75,v.impactResistance||0)));return eligible}
