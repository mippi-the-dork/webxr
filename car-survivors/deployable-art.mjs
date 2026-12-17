// Shared orbit coordinates and presentation-only deployable models.
import {chassis,parts} from './chassis.mjs';
import {kitColors} from './combat-body.mjs';
import {droneOrbitRadius} from './balance.mjs';
import {allWeapons,weaponStats,componentStats} from './weapon-data.mjs';
export function orbitPoint(p,v,time,i){const a=time*v.speed+i*2*Math.PI/v.count,r=droneOrbitRadius(v);return {x:p.x+r*Math.cos(a),z:p.z+r*Math.sin(a),yaw:-a,y:1.35+.12*Math.sin(time*4+i)}}
export const DRONE_VISUAL_CAP=64;
export function droneVisuals(s){const out=[];for(const w of s.weapons||[]){const d=allWeapons.find(x=>x.id===w.id);if(!d)continue;const parts=d.components?componentStats(w.id,w.rank,s.stats):[{behavior:d.behavior,stats:weaponStats(w.id,w.rank,s.stats)}];for(const part of parts){if(part.behavior!=='drone')continue;for(let i=0;i<part.stats.count&&out.length<DRONE_VISUAL_CAP;i++){const p=orbitPoint(s.p,part.stats,s.time,i);out.push({...p,advanced:!!d.advanced,rotor:s.time*26+i,active:(s.effects||[]).some(e=>e.kind==='drone'&&Math.hypot(e.x-p.x,e.z-p.z)<1.8)})}}}return out}
export const friendlyRingColor=0xf7e3aa;
export function sentryRingRadius(p){return p.mobile?1.85:1.05}
const clamp=x=>Math.max(0,Math.min(1,x));
export function deployableParts(kind,p,time){const out=[],add=(shape,x,y,z,w,h,l,color)=>out.push({shape,x,y,z,w,h,l,color});if(kind==='drone'){const c=p.advanced?0x9f83c8:0x77878b;add('box',0,0,0,.64,.25,.72,c);add('glow',0,.14,.12,.24,.12,.22,p.active?0xffffff:0x7eead3);for(const side of [-1,1]){add('box',side*.39,0,0,.5,.10,.15,0x706c70);add('cylinder',side*.57,.04,0,.40,.10,.40,0x42474e);add('glow',side*.57,-.08,0,.17,.07,.17,0x74cfc2)}return out}
if(kind==='mine'){const armed=p.arm<=0;add('cylinder',0,.12,0,.78,.24,.78,0x47434b);add('cylinder',0,.27,0,.45,.10,.45,0x79706d);add('glow',0,.34,0,.16,.06,.16,p.chainDelay!==undefined?0xfff5ae:armed?(Math.sin(time*7)>0?0xff6742:0x9b3927):0xffca68);return out}
if(p.mobile){const c=chassis(null,'interceptor'),roof=c.cabinY+c.cabinHeight/2;for(const q of parts(null,'interceptor'))add('box',q.x,q.y,q.z,q.w,q.h,q.l,q.role==='paint'?0x319da5:q.role==='glass'?0x344e5a:q.role==='rubber'?0x222725:kitColors[q.role]||0x555158);const a=(p.turretYaw??p.yaw??0)-(p.yaw??0),co=Math.cos(a),si=Math.sin(a);for(const q of deployableParts('sentry',{...p,mobile:false},time)){add(q.shape,q.x*co+q.z*si,q.y+roof,q.z*co-q.x*si,q.w,q.h,q.l,q.color);out.at(-1).yawOffset=a;}return out}
const deploy=clamp((time-(p.deployedAt??time-.5))/.35),recoil=clamp(((p.cooldown||0)-((p.fireInterval||.5)-.12))/.12);
add('cylinder',0,.12,0,.9,.24,.9,0x4a424d);for(const side of [-1,1])for(const z of [-1,1])add('box',side*(.18+.36*deploy),.08,z*(.18+.32*deploy),.34,.14,.26,0x6b6469);add('box',0,.24+.23*deploy,0,.68,.35,.65,0x756b73);add('box',0,.31+.30*deploy,.38-.12*recoil,.24,.2,.85,0x9e9190);add('glow',0,.37+.30*deploy,.74-.12*recoil,.16,.12,.08,recoil>.6?0xffe2a0:0x937b61);return out}
