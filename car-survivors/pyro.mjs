import {chassis} from './chassis.mjs';
// Bounded deterministic cosmetic particles. No gameplay RNG.
export const PYRO_CAP=384;
const clamp=x=>Math.max(0,Math.min(1,x));
export function burstParticles(s,x,z,radius=2,kind='rocket',tier=2){const list=s.pyro??=[],r=Math.max(.5,Math.min(10,radius)),seed=(Math.floor(x*19+z*37+s.time*61)||0);const add=(type,a,i)=>{if(list.length>=PYRO_CAP)return;const jitter=.65+.35*Math.sin(seed+i*8.37),speed=type==='debris'?r*2.3:type==='fire'?r*1.4:r*.45,life=type==='smoke'?(kind==='wreck'?2.2:1.4)+jitter*.8:type==='debris'?.5+jitter*.45:.24+jitter*.28;list.push({type,x,z,y:.35,vx:Math.cos(a)*speed*jitter,vz:Math.sin(a)*speed*jitter,vy:type==='debris'?3+jitter*3:type==='smoke'?.65+jitter*.5:1.7,life,total:life,size:type==='smoke'?.7+r*.17:type==='fire'?.35+r*.19:.09+r*.025,yaw:a})};const fire=kind==='wreck'?[3,6,9][tier-1]:6,smoke=kind==='wreck'?[2,5,7][tier-1]:5,debris=kind==='wreck'?[4,7,10][tier-1]:7;for(let i=0;i<fire;i++)add('fire',seed+i*Math.PI*2/fire,i);for(let i=0;i<smoke;i++)add('smoke',seed+i*Math.PI*2/smoke,i+6);for(let i=0;i<debris;i++)add('debris',seed+i*Math.PI*2/debris,i+11)}
export function tickPyro(s,dt){for(const p of s.pyro||[]){p.life-=dt;p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=p.vy*dt;if(p.type==='debris'){p.vy-=13*dt;if(p.y<.08){p.y=.08;p.vy=Math.abs(p.vy)>1.5?-p.vy*.28:0;p.vx*=.7;p.vz*=.7}}else{const drag=Math.exp(-dt*2.5);p.vx*=drag;p.vz*=drag} }s.pyro=(s.pyro||[]).filter(p=>p.life>0)}
export function pyroLook(p,viewer=null){const t=clamp(1-p.life/p.total),near=p.type==='smoke'&&viewer?clamp(Math.hypot(p.x-viewer.x,p.z-viewer.z)/8):1;return {size:(.55+.45*near)*p.size*(p.type==='smoke'? .55+1.65*t:p.type==='fire'? .7+1.1*t:1),alpha:p.type==='smoke'?(.22+.4*near)*Math.sin(Math.PI*t):p.type==='fire'?1-t:.9*(1-t),color:p.type==='smoke'?0x61565a:p.type==='debris'?(p.color??0xcc8043):t<.25?0xffedb2:t<.6?0xff8e32:0xb52e16}}
export function projectileTrail(b){const speed=Math.hypot(b.vx,b.vz);if(speed<.001||!['gun','scatter','rocket','ricochet','rear','broadside','seeker','radial','sun-flare','sun-spark','payback-bolt'].includes(b.kind))return null;const missile=b.kind==='rocket'||b.kind==='seeker',length=Math.min(b.kind==='seeker'?3.1:b.kind==='rocket'?2.6:b.kind==='ricochet'?1.5:b.kind==='sun-flare'?1.25:b.kind==='sun-spark'||b.kind==='payback-bolt'?2.2:.95,speed*Math.max(0,b.totalLife-b.life),speed*(missile?.12:.07));return {x:b.x-b.vx/speed*length*.5,z:b.z-b.vz/speed*length*.5,length,yaw:Math.atan2(b.vx,b.vz),width:(b.kind==='rocket'||b.kind==='seeker'||b.kind==='sun-flare')?.23:b.kind==='payback-bolt'?.13:.065,color:b.kind==='seeker'?0xffbd73:b.kind==='rocket'?0xff9b42:b.kind==='ricochet'?0xb8efc7:b.kind==='radial'||b.kind==='sun-flare'?0xff8f42:b.kind==='sun-spark'?0xfff2b0:b.kind==='payback-bolt'?0xff6959:0xffd9a0}}

// Detached vehicle components use the existing bounded particle pool.
export function vehicleDebris(s,e){
 const list=s.pyro??=[],size=e.size||1,yaw=e.yaw||0,speed=e.velocity||0,scale=e.crate?1.4:1,c=chassis(e.chassisId,e.kind),parts=[];
 if(c.family==='bike')for(const z of [-c.axleZ,c.axleZ])parts.push(['wheel',0,z,c.wheelY,c.wheelLength*.55]);
 else if(c.family!=='hover')for(const x of [-c.axleX,c.axleX])for(const z of [-c.axleZ,c.axleZ])parts.push(['wheel',x,z,c.wheelY,c.wheelLength*.55]);
 for(const z of [-c.length*.36,c.length*.36])parts.push(['panel',0,z,c.bodyY,c.width*.4]);
 if(e.crate)for(const x of [-c.width*.34,c.width*.34])parts.push(['panel',x,0,c.bodyY,c.width*.35]);
 for(let j=0;j<parts.length;j++){
  if(list.length>=PYRO_CAP)break;
  const [part,lx,lz,ly,partSize]=parts[j],a=yaw+j*2.399963,life=1.25+j%3*.25;
  list.push({type:'debris',part,x:e.x+(lx*Math.cos(yaw)+lz*Math.sin(yaw))*size,z:e.z+(-lx*Math.sin(yaw)+lz*Math.cos(yaw))*size,y:ly*size,vx:Math.sin(yaw)*speed*.65+Math.cos(a)*3*scale,vz:Math.cos(yaw)*speed*.65+Math.sin(a)*3*scale,vy:2.8+j%3,life,total:life,size:size*partSize,yaw,spin:4+j*.7,color:part==='wheel'?0x353237:(e.color||0x81706b)})
 }
}
export function xpOrbLook(tier,time,x,z){const r=.13+tier*.045;return {radius:r,y:r+.14+.07*Math.sin(time*4+x*.13+z*.17),glow:1.5*r}}

export function mortarPose(z){const t=clamp(1-z.life/z.total);return {x:z.startX+(z.x-z.startX)*t,z:z.startZ+(z.z-z.startZ)*t,y:.5+Math.sin(Math.PI*t)*8,progress:t,yaw:Math.atan2(z.x-z.startX,z.z-z.startZ)}}

// Reserve space for nearby major wrecks without ever evicting player impact sparks.
export function reserveWreckParticles(s,count=32){
 const list=s.pyro??=[];let need=Math.max(0,list.length+count-PYRO_CAP);
 for(let i=0;i<list.length&&need>0;){if(!list[i].impact){list.splice(i,1);need--}else i++}
}
// Player impacts have guaranteed admission even when ordinary wrecks fill the pool.
export function impactFragments(s,x,z,angle,severity,color){
 const list=s.pyro??=[],count=3+Math.round(severity*7);
 // Evict old decorative debris/smoke before fresh impact fragments. Contention
 // is limited to actual player impacts, not every enemy destruction.
 if(list.length+count>PYRO_CAP){
  let need=list.length+count-PYRO_CAP;
  for(let i=0;i<list.length&&need>0;){if(!list[i].impact){list.splice(i,1);need--}else i++}
  if(need>0)list.splice(0,need);
 }
 for(let i=0;i<count;i++){
  const a=angle+Math.PI/2+(i%2?Math.PI:0)+Math.sin(i*7.23+x+z)*.8,speed=3+severity*8+(i%3)*1.3,life=.18+severity*.12+(i%3)*.045;
  list.push({type:'debris',part:'spark',impact:true,x,z,y:.48,vx:Math.cos(a)*speed,vz:Math.sin(a)*speed,vy:1.2+severity*2.5,life,total:life,size:.065+severity*.055,yaw:a,spin:8,color});
 }
}

// Eases purely rendered height from mounted muzzle to the existing projectile plane.
export function projectileHeight(b){return Number.isFinite(b.launchY)?.6+(b.launchY-.6)*clamp((.12-Math.max(0,b.totalLife-b.life))/.12):.6}
