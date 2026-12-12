import {burstParticles,tickPyro} from './pyro.mjs';
import {sound} from './audio-events.mjs';
// Cosmetic primitives only; no simulation RNG, damage, or collision effects.
export const COMBAT_FX_CAP=256,WARNING_CAP=362,MARK_CAP=128;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const palette={distance:0xd9b08b,charge:0x8fcaff,sentry:0xe9b17a,revenge:0xff7468,chain:0xc7a5ff,mark:0xff5447,vortex:0x99d9c8,radial:0xffbd70,rail:0xe9efff,rear:0xffae60,'boost-arc':0x65bcff,harpoon:0xc9b4a4,oil:0x746989,broadside:0xffca8c,seeker:0xef673f,repulsor:0x82c4ee,gun:0xffe3a0,scatter:0xffbf65,rocket:0xff843e,saw:0xe2e5d9,ricochet:0xb8efc7,pulse:0x65d5ff,drone:0x7eead3,tesla:0xb7b0ff,cleaver:0xf4e6bc,cryo:0x9deeff,repair:0x82e2a0,jam:0xc5a0ef,wreck:0xffa05a};
export function fxColor(kind){return palette[kind]||0xffe1ab}
function shapeIsExplosion(kind,options){return options.shape==='burst'&&(kind==='rocket'||kind==='wreck')}
export function emitFX(s,kind,x,z,options={}){if(shapeIsExplosion(kind,options))burstParticles(s,x,z,options.radius,kind);const list=s.combatFX??=[];if(list.length>=COMBAT_FX_CAP)return false;const total=options.life??.16;list.push({kind,x,z,total,life:total,angle:options.angle??0,radius:options.radius??1,shape:options.shape??'spark',width:options.width??.15});return true}
export function muzzleFX(s,kind,a){return emitFX(s,kind,s.p.x,s.p.z,{shape:'line',angle:a,radius:kind==='rocket'?1.8:kind==='scatter'?1.3:1.1,life:.075,width:.28})}
export function wreckFX(s,e){sound(s,'wreck',e.x,e.z);emitFX(s,'wreck',e.x,e.z,{shape:'burst',radius:Math.max(.9,(e.size||1)*2.4),life:.38});const marks=s.wreckMarks??=[];if(marks.length>=MARK_CAP)marks.shift();marks.push({x:e.x,z:e.z,yaw:e.yaw||0,size:e.size||1,life:3,total:3})}
export function tickCombatFX(s,dt){tickPyro(s,dt);for(const key of ['combatFX','wreckMarks']){const list=s[key]||[];for(const q of list)q.life-=dt;s[key]=list.filter(q=>q.life>0)}}
export function effectProgress(e){return clamp(1-e.life/(e.total||.22),0,1)}
// Geometry shared by canvas and instanced 3D: world-space segments, not damage tests.
export function effectSegments(e){const t=effectProgress(e),a=e.angle||0,r=e.radius||1,c=fxColor(e.kind),out=[];const add=(x1,z1,x2,z2,width=.12)=>out.push({x1,z1,x2,z2,width,color:c,alpha:1-t});
if(e.shape==='line'||e.shape==='beam'){const n=e.shape==='beam'?5:1;let x=e.x,z=e.z;for(let i=1;i<=n;i++){const k=i/n,wiggle=e.shape==='beam'&&i<n?Math.sin(i*8.7+a)*r*.035:0,xx=e.x+Math.cos(a)*r*k-Math.sin(a)*wiggle,zz=e.z+Math.sin(a)*r*k+Math.cos(a)*wiggle;add(x,z,xx,zz,e.width||.15);x=xx;z=zz}return out}
if(e.shape==='arc'){const half=e.half??.7;for(const side of [-1,1]){const center=a+side*Math.PI/2;for(let i=0;i<8;i++){const b=center-half+2*half*i/8,d=center-half+2*half*(i+1)/8;add(e.x+Math.cos(b)*r,e.z+Math.sin(b)*r,e.x+Math.cos(d)*r,e.z+Math.sin(d)*r,.22)}}return out}
const n=e.shape==='burst'?8:4;for(let i=0;i<n;i++){const b=a+i*Math.PI*2/n,inner=r*t*.65,outer=r*(.3+.7*t);add(e.x+Math.cos(b)*inner,e.z+Math.sin(b)*inner,e.x+Math.cos(b)*outer,e.z+Math.sin(b)*outer,e.width||.13)}return out}
export function warningShapes(s){const result=[];for(const e of s.enemies){if(e.hp<=0||e.frozen>0||!e.warning)continue;const bomb=e.kind==='bomber'||e.kind==='warden',total=bomb?1:.65;result.push({x:e.x,z:e.z,radius:bomb?5:Math.max(2,(e.size||1)*2.5),angle:Math.PI/2-e.yaw,kind:bomb?'bomb':'charge',progress:clamp(1-e.warning/total,0,1)})}return result}
export function projectileLook(kind){return ({gun:[.12,.12,.65],scatter:[.11,.11,.38],rocket:[.34,.34,.9],saw:[.75,.12,.75],ricochet:[.25,.25,.48]})[kind]||[.18,.18,.5]}
