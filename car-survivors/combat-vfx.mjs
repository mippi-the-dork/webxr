import {chevronEnds} from './rail-wave.mjs';
import {attackBoundary,CRYO_DOT,BOOST_DOT} from './damage-footprint.mjs';
import {muzzleOrigin} from './weapon-art.mjs';
import {burstParticles,tickPyro,vehicleDebris,reserveWreckParticles} from './pyro.mjs';
import {sound,destructionTier} from './audio-events.mjs';
import {specialists,abilityDefs} from './enemy-data.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';
import {sweepRoadBoundary} from './road-sweep.mjs';
// Cosmetic primitives only; no simulation RNG, damage, or collision effects.
export const COMBAT_FX_CAP=256,COMBAT_SEGMENT_CAP=COMBAT_FX_CAP*16,WARNING_CAP=386,MARK_CAP=128,VOLLEY_LINE_CAP=72;
import {volleyRay,bossWarningValid,bossWarningVisible,bossWarningProgress,VOLLEY_HIT_RADIUS} from './boss-patterns.mjs';
export {VOLLEY_OFFSETS,VOLLEY_SPEED,VOLLEY_LIFE} from './boss-patterns.mjs';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const palette={'crosswind-corridor':0x91dedb,'afterburn-ignite':0xff9b3c,'road-hammer':0xffb465,'siege-target':0xffd06a,'asphalt-disc':0xffae66,'overcharge-field':0x7edbff,'payback-bolt':0xff6959,'singularity-collapse':0x9ed9ce,'sun-flare':0xffa84f,'sun-spark':0xfff2b0,'rear-warning':0xffaf62,'black-ice':0x87cfe6,'frost-corridor':0x92e9ff,fortune:0xffc84e,bloodsteel:0xeb4659,'supply-freeze':0xa9eaff,'supply-blast':0xff7859,mine:0xd7a36a,mortar:0xffad62,fuel:0xff813a,shield:0x88dbff,distance:0xd9b08b,charge:0x8fcaff,sentry:0xe9b17a,revenge:0xff7468,chain:0xc7a5ff,mark:0xff5447,vortex:0x99d9c8,radial:0xffbd70,rail:0xe9efff,rear:0xffae60,'boost-arc':0x65bcff,harpoon:0xc9b4a4,oil:0x746989,broadside:0xffca8c,seeker:0xef673f,repulsor:0x82c4ee,gun:0xffe3a0,scatter:0xffbf65,rocket:0xff843e,saw:0xe2e5d9,ricochet:0xb8efc7,pulse:0x65d5ff,drone:0x7eead3,tesla:0xb7b0ff,cleaver:0xf4e6bc,cryo:0x9deeff,repair:0x82e2a0,jam:0xc5a0ef,wreck:0xffa05a};
export function fxColor(kind){return palette[kind]||0xffe1ab}
function shapeIsExplosion(kind,options){return options.shape==='burst'&&(kind==='rocket'||kind==='wreck')}
// Critical geometry wins over impact decoration, with proximity as a tie break.
// Refreshing an active controller's existing effect avoids building an artificial
// trail of identical rings every simulation tick.
const signatureKinds=new Set(['crosswind-corridor','afterburn-ignite','road-hammer','siege-target','rear-warning','asphalt-disc','shock-front','overcharge-field','singularity-collapse','dead-rail','aegis-barrier','frost-corridor','black-ice','sun-flare','sun-spark','supply-freeze','supply-blast','mark','bloodsteel','repair']);
export function effectPriority(e){
 if(e.priority!==undefined)return e.priority;
 if(e.shape==='barrier'||signatureKinds.has(e.kind))return 3;
 if(e.shape==='front'||e.shape==='chevron'||e.kind==='vortex'||(e.kind==='boost-arc'&&e.shape==='beam')||e.kind==='mine-link')return 2;
 if(e.muzzle||e.kind==='wreck'||e.shape==='spark')return 0;
 return 1;
}
const refreshMaps=new WeakMap();
function clearance(s,e){
 const p=s.p||{x:0,z:0},r=e.radius||0;
 if(e.shape==='line'||e.shape==='beam'){
  const dx=Math.cos(e.angle||0),dz=Math.sin(e.angle||0),t=clamp((p.x-e.x)*dx+(p.z-e.z)*dz,0,r);
  return Math.hypot(p.x-e.x-dx*t,p.z-e.z-dz*t);
 }
 return Math.max(0,Math.hypot(e.x-p.x,e.z-p.z)-r);
}
export function emitFX(s,kind,x,z,options={}){
 const list=s.combatFX??=[],total=options.life??.16;
 const effect={kind,x,z,total,life:total,angle:options.angle??0,radius:options.radius??1,shape:options.shape??'spark',width:options.width??.15,muzzle:!!options.muzzle,owner:options.owner,y:options.y,half:options.half,priority:options.priority};
 const key=options.refreshKey;let map,old;
 if(key&&typeof key==='object'){map=refreshMaps.get(s);if(!map){map=new WeakMap();refreshMaps.set(s,map)}old=map.get(key);if(old&&list.includes(old)){Object.assign(old,effect);return true}}
 if(list.length>=COMBAT_FX_CAP){
  const priority=effectPriority(effect),distance=clearance(s,effect);let victim=-1,lowest=Infinity,farthest=-Infinity;
  for(let i=0;i<list.length;i++){const item=list[i],p=effectPriority(item);if(p>priority||p>lowest)continue;const d=clearance(s,item);if(p===priority&&d+1<distance)continue;if(p<lowest||d>farthest){victim=i;lowest=p;farthest=d}}
  if(victim<0)return false;
  list.splice(victim,1);
 }
 if(shapeIsExplosion(kind,options))burstParticles(s,x,z,options.radius,kind,options.tier);
 list.push(effect);if(map)map.set(key,effect);return true;
}
export function muzzleFX(s,kind,a,owner){const p=muzzleOrigin(s,kind,a,owner);return emitFX(s,kind,p.x,p.z,{shape:'line',angle:a,radius:kind==='rocket'||kind==='seeker'?1.5:kind==='scatter'?1.25:kind==='mortar'?.9:1.1,life:kind==='mortar'?.18:.09,width:kind==='scatter'?.38:.23,muzzle:true,owner,y:p.y})}
export function wreckFX(s,e){
 const meta={mass:e.mass,size:e.size,boss:!!e.crate||e.kind==='boss'||e.kind==='warden'||e.kind==='overlord'},tier=destructionTier('wreck',meta);
 sound(s,'wreck',e.x,e.z,meta);
 const radius=Math.max(.9,(e.size||1)*2.4)*(tier===1?.8:tier===3?1.22:1);
 if(meta.boss&&Math.hypot(e.x-s.p.x,e.z-s.p.z)<22)reserveWreckParticles(s,34);
 vehicleDebris(s,e);
 emitFX(s,'wreck',e.x,e.z,{shape:'burst',radius,life:tier===1?.29:tier===3?.72:.46,tier,priority:meta.boss?2:tier===3?1:0});
 const marks=s.wreckMarks??=[];if(marks.length>=MARK_CAP)marks.shift();
 marks.push({x:e.x,z:e.z,yaw:e.yaw||0,size:e.size||1,life:6,total:6})
}
export function tickCombatFX(s,dt){tickPyro(s,dt);for(const key of ['combatFX','wreckMarks']){const list=s[key]||[];for(const q of list)q.life-=dt;s[key]=list.filter(q=>q.life>0)}}
export function effectProgress(e){return clamp(1-e.life/(e.total||.22),0,1)}
export function effectRadius(e){const t=effectProgress(e);return e.radius*(e.wave?t:.65+.35*t)}
// Geometry shared by canvas and instanced 3D: world-space segments, not damage tests.
export function effectSegments(e){const t=effectProgress(e),a=e.angle||0,r=e.radius||1,c=fxColor(e.kind),out=[];const add=(x1,z1,x2,z2,width=.12,color=c,alpha=1-t)=>out.push({x1,z1,x2,z2,width,color,alpha});const point=(angle,radius)=>[e.x+Math.cos(angle)*radius,e.z+Math.sin(angle)*radius];const segment=(b,rb,d,rd,width,color=c,alpha=1-t)=>add(...point(b,rb),...point(d,rd),width,color,alpha);
if(e.shape==='impact'){
 const color=e.kind==='impact-armor'?0xb5d9ef:e.kind==='impact-road'?0xffb36a:e.kind==='impact-pothole'?0xc8aa8e:0xffcc78;
 // Twin directional fans, with an expanding gap and hot initial contact core.
 for(const side of [-1,1])for(let j=0;j<4;j++){
  const b=a+side*(Math.PI/2+(j-1.5)*.24),reach=r*(.35+t*.8)*(1-j*.12);
  segment(b,r*t*.27,b,reach,e.width||.12,color,(1-t)*.9);
 }
 if(t<.38){segment(a+Math.PI/2,r*.25,a-Math.PI/2,r*.25,(e.width||.12)*2,0xfff4d4,1-t/.38)}
 return out;
}
if(e.kind==='mine-link'){segment(a,0,a,r,.065,0xffbd75,.32);return out}
if(e.shape==='barrier'){const half=e.half??.8;for(let j=0;j<12;j++){const b=a-half+2*half*j/12;segment(b,r,b+2*half/12,r,.26,0x9de9ff,.9)}return out}
if(e.kind==='asphalt-disc'&&e.shape==='front'){for(let j=0;j<12;j++){const b=a+j*Math.PI/6;segment(b,r,b+.32,r,.22,0xffb16d,1-t);segment(b,r*.65,b+.4,r*.95,.13,0xffe5a9,1-t)}return out}if(e.shape==='front'){for(let j=0;j<32;j++){const b=a+j*Math.PI/16;segment(b,r,b+Math.PI/16,r,.65,0x9de9ff,.7*(1-t));segment(b,r,b+Math.PI/16,r,.14,0xffffff,1-t)}return out}
if(e.shape==='chevron'){for(const end of chevronEnds(e.x,e.z,Math.cos(a),Math.sin(a),r)){add(e.x,e.z,end.x,end.z,1,e.kind==='rail'?0xd7edff:0x65c8ff,(1-t)*.65);add(e.x,e.z,end.x,end.z,.22,0xf0f8ff,1-t)}return out}
if(e.kind==='boost-arc'&&e.shape==='beam'){const half=Math.acos(BOOST_DOT);for(let j=0;j<8;j++){const b=a-half+2*half*j/8,d=a-half+2*half*(j+1)/8;segment(b,r,d,r,.13,0x65bcff,(1-t)*.8)}for(const side of [-1,1]){segment(a+side*.22,r*.12,a+side*half,r,.19,0xc9edff);segment(a+side*.22,r*.12,a+side*.48,r*.58,.12,c)}return out}
if(e.shape==='beam'&&['tesla','chain'].includes(e.kind)){const n=8,points=[[e.x,e.z]];for(let j=1;j<=n;j++){const f=j/n,wiggle=j===n?0:Math.sin(j*12.73+a+t*7)*Math.min(.9,r*.065);points.push([e.x+Math.cos(a)*r*f-Math.sin(a)*wiggle,e.z+Math.sin(a)*r*f+Math.cos(a)*wiggle]);add(...points[j-1],...points[j],e.width||.16,0xeef2ff,1-t)}for(let j=1;j<=4;j++){const k=j*2-1,p=points[k],b=a+(j%2?1:-1)*.95,len=Math.min(1.4,r*.12);add(...p,p[0]+Math.cos(b)*len,p[1]+Math.sin(b)*len,e.kind==='chain'?.045:.075,c,(1-t)*.8)}return out}
if(e.shape==='beam'&&e.kind==='cryo'){const half=Math.acos(CRYO_DOT);segment(a,0,a,r,.25,0xc9f6ff);for(const side of [-1,1])segment(a,0,a+side*half,r,.10,c,(1-t)*.75);for(let j=0;j<8;j++){const b=a-half+2*half*j/8,d=a-half+2*half*(j+1)/8;segment(b,r,d,r,.10,c,(1-t)*.65)}for(let j=0;j<5;j++){const b=a-half+2*half*j/4;segment(a,r*.12,b,r*(.55+.4*t),.09,0xc9f6ff,(1-t)*.55)}return out}
if(e.kind==='harpoon'&&e.shape==='beam'){const reach=t<.24?Math.min(1,.65+t/.24):1-(t-.24)/.76*.85,tip=r*reach;segment(a,0,a,tip,.075,0xbcb5a6,.95);for(const side of [-1,1])segment(a,tip,a+side*.08,Math.max(0,tip-.48),.14,0xe3d4b3,1-t*.5);return out}
if(e.muzzle&&e.kind==='seeker'){
 segment(a+Math.PI,0,a+Math.PI,r*.65,.23,0xff9b42,1-t);
 for(const side of [-1,1])segment(a,0,a+Math.PI+side*.28,r*.85,.12,0xffcc7a,1-t);
 segment(a,0,a,r*.32,.20,0xfff1b5,1-t);return out;
}
if(e.muzzle&&e.kind==='rocket'){
 segment(a,0,a,r,.33,0xffb55a,1-t);
 for(const side of [-1,1]){segment(a,0,a+side*.35,r*.65,.16,0xff7735,1-t);segment(a,0,a+Math.PI+side*.22,r*.45,.13,0xffcc7a,1-t)}
 return out;
}
if(e.muzzle&&e.kind==='ricochet'){
 segment(a,0,a,r,.16,0xd7ffe8,1-t);for(const side of [-1,1])segment(a,r*.15,a+side*.48,r*.66,.10,0x98e0b3,1-t);return out;
}
if(e.muzzle&&e.kind==='scatter'){for(let j=-2;j<=2;j++)segment(a,0,a+j*.17,r*(1-Math.abs(j)*.12),.13,0xffd4a0);return out}
if(e.shape==='line'||e.shape==='beam'){segment(a,0,a,r,e.width||.15,e.kind==='rail'?0xf1f3ff:c);if(e.shape==='line'&&['gun','scatter','rocket','rear','broadside','seeker'].includes(e.kind)){for(const side of [-1,1])segment(a,0,a+side*(e.kind==='scatter'?.32:.19),r*.65,.12,0xffb45d,(1-t)*.85)}return out}
if(e.shape==='arc'){const half=e.half??.7;for(const side of [-1,1]){const center=a+side*Math.PI/2;for(let i=0;i<8;i++){const b=center-half+2*half*i/8,d=center-half+2*half*(i+1)/8;add(e.x+Math.cos(b)*r,e.z+Math.sin(b)*r,e.x+Math.cos(d)*r,e.z+Math.sin(d)*r,.22)}}return out}
if(e.shape==='burst'&&['rocket','wreck'].includes(e.kind)){const radius=r*(.24+.76*t);for(let j=0;j<12;j++){const b=a+j*Math.PI/6;segment(b,radius,b+Math.PI/6,radius,.16,0xffa05a,(1-t)*.85)}for(let j=0;j<4;j++){const b=a+j*Math.PI/2+t*.3;segment(b,radius*.25,b,radius*1.15,.25,0xffe1ab,1-t)}return out}
if(e.shape==='burst'&&e.kind==='vortex'){for(let arm=0;arm<3;arm++)for(let j=0;j<5;j++){const k=j/5,k2=(j+1)/5,b=a+arm*Math.PI*2/3+k*2.3-t*2.5,d=a+arm*Math.PI*2/3+k2*2.3-t*2.5;segment(b,r*(.18+.82*k)*(1-.35*t),d,r*(.18+.82*k2)*(1-.35*t),.18,c)}return out}
if(e.shape==='burst'&&e.kind==='repulsor'){const radius=r*(.2+.8*t);for(let j=0;j<16;j++){const b=a+j*Math.PI/8;segment(b,radius,b+Math.PI/8,radius,.25,0xc0d9e4,(1-t)*.9)}return out}
if(e.shape==='burst'&&e.kind==='charge'){const radius=r*(.15+.85*t);for(let j=0;j<8;j++){const b=a+j*Math.PI/4;segment(b,radius*.36,b+.17,radius*.72,.20,0xe6f4ff);segment(b+.17,radius*.72,b,radius,.16,c)}return out}
if(e.shape==='burst'&&e.kind==='revenge'){for(let j=0;j<8;j++){const b=a+j*Math.PI/4;segment(b,r*.24,b+.15,r*(.48+.52*t),.30,0xff8067);segment(b+.15,r*(.48+.52*t),b+.32,r*.9,.14,0xffc39d)}return out}
if(e.shape==='burst'&&['pulse','drone','tesla'].includes(e.kind)){const radius=r*(.35+.65*t);for(let j=0;j<12;j++){const b=a+j*Math.PI/6;segment(b,radius,b+Math.PI/6,radius,.16,c)}for(let j=0;j<4;j++){const b=a+j*Math.PI/2;segment(b,radius*.5,b,radius,.13,0xc9efff,(1-t)*.7)}return out}
if(e.shape==='burst'&&['siege-target','crosswind-corridor'].includes(e.kind)){for(let j=0;j<16;j++){const b=a+j*Math.PI/8;segment(b,r,b+Math.PI/8*(e.kind==='crosswind-corridor'?.65:1),r,.14,c,.8)}for(let j=0;j<4;j++){const b=a+j*Math.PI/2;segment(b,r*.78,b,r*1.12,.2,c,.9)}return out}
if(e.shape==='burst'&&['singularity-collapse','afterburn-ignite'].includes(e.kind)){const radius=r*(e.kind==='singularity-collapse'?1-.8*t:.3+.7*t);for(let j=0;j<20;j++){const b=a+j*Math.PI/10;segment(b,radius,b+Math.PI/10,radius,.2,c,1-t)}for(let j=0;j<6;j++){const b=a+j*Math.PI/3;segment(b,radius*.68,b+.12,radius,.18,0xffecc6,1-t)}return out}
if(e.shape==='burst'&&e.kind==='mark'){for(let j=0;j<4;j++){const b=a+j*Math.PI/2;segment(b-.18,r,b+.18,r,.18,c);segment(b,r*.72,b,r,.12,0xffc1a0)}return out}
if(e.shape==='burst'&&e.kind==='distance'){for(let j=0;j<8;j++){const b=a+j*Math.PI/4;segment(b,r*.25,b+.25,r*(.55+.45*t),.24,0xffcc8b)}for(let j=0;j<4;j++){const b=a+j*Math.PI/2+t*2;segment(b,r*.12,b+.35,r*.48,.20,0xf1e0c4)}return out}
const n=e.shape==='burst'?8:4;for(let i=0;i<n;i++){const b=a+i*Math.PI*2/n,inner=r*t*.65,outer=r*(.3+.7*t);add(e.x+Math.cos(b)*inner,e.z+Math.sin(b)*inner,e.x+Math.cos(b)*outer,e.z+Math.sin(b)*outer,e.width||.13)}return out}
// Both renderers consume the same bounded, visibility-aware selection. Select
// whole effects instead of cutting a ring or warning midway through its segments.
export function combatRenderSegments(s,visible=()=>true,budget=COMBAT_SEGMENT_CAP){
 const events=[...(s.combatFX||[]),...mineLinkVisuals(s)].filter(e=>e.life>0);
 const ranked=events.map((e,i)=>({e,i,priority:effectPriority(e),distance:clearance(s,e)})).sort((a,b)=>b.priority-a.priority||a.distance-b.distance||b.i-a.i);
 const groups=[];let count=0;
 for(const {e} of ranked){
  const segments=[...attackBoundary(e),...effectSegments(e)].filter(q=>q.alpha>0&&visible(q,e));
  if(!segments.length||count+segments.length>budget)continue;
  groups.push({e,segments});count+=segments.length;
  if(count>=budget)break;
 }
 const out=[];for(let i=groups.length-1;i>=0;i--)for(const q of groups[i].segments)out.push({...q,y:groups[i].e.y??.55,kind:groups[i].e.kind});
 return out;
}
export function warningShapes(s){const result=[];for(const e of s.enemies){if(e.hp<=0||e.frozen>0||!e.warning)continue;const kind=specialists[e.kind]?.ability,def=abilityDefs[kind];if(!def?.windup)continue;result.push({x:e.x,z:e.z,radius:def.radius??Math.max(2,(e.size||1)*2.5),angle:Math.PI/2-(e.chargeYaw??e.yaw??0),kind,progress:clamp(1-e.warning/def.windup,0,1)})}for(const q of s.bossWarnings||[])if(bossWarningVisible(q)&&q.kind==='artillery')result.push({x:q.x,z:q.z,radius:q.radius,kind:q.pattern==='boss'?'bracket':'artillery',progress:bossWarningProgress(q)});return result.sort((a,b)=>clearance(s,a)-clearance(s,b)||b.progress-a.progress).slice(0,WARNING_CAP)}
export function projectileLook(kind){return ({gun:[.12,.12,.65],scatter:[.11,.11,.38],rocket:[.34,.34,.9],saw:[.75,.12,.75],ricochet:[.25,.25,.48],rear:[.14,.14,.65],broadside:[.19,.18,.65],seeker:[.28,.28,1.05],radial:[.28,.18,.48],'sun-flare':[.42,.22,.62],'sun-spark':[.10,.12,.85],'payback-bolt':[.28,.22,1.0]})[kind]||[.18,.18,.5]}

// Warning rays share the exact origin, direction and travel budget of the fired volley.
export function volleyWarnings(s){
 const road=s.roadSession?.road||s.roadRuntime,out=[];
 for(const q of s.bossWarnings||[]){
  if(q.kind!=='volley'||!bossWarningValid(q))continue;
  const end=volleyRay(road,q.owner,q.angle);
  out.push({x1:q.owner.x,z1:q.owner.z,x2:end.x,z2:end.z,progress:bossWarningProgress(q),width:2*VOLLEY_HIT_RADIUS,kind:'volley',sequence:q.sequence});
 }
 const distance=a=>clearance(s,{x:a.x1,z:a.z1,radius:Math.hypot(a.x2-a.x1,a.z2-a.z1),angle:Math.atan2(a.z2-a.z1,a.x2-a.x1),shape:'line'});
 return out.sort((a,b)=>distance(a)-distance(b)||b.progress-a.progress).slice(0,VOLLEY_LINE_CAP);
}

export function attackLaneWarnings(s){
 const road=s.roadSession?.road||s.roadRuntime,def=abilityDefs.charge,candidates=[];
 for(const e of s.enemies||[]){
  if(e.hp<=0||e.frozen>0||!(e.warning>0)||!Number.isFinite(e.chargeYaw)||specialists[e.kind]?.ability!=='charge')continue;
  const margin=vehicleClearance(e),len=(e.speed||5)*def.multiplier*def.duration,angle=Math.PI/2-e.chargeYaw;
  let end={x:e.x+Math.cos(angle)*len,z:e.z+Math.sin(angle)*len};
  if(road){const hit=sweepRoadBoundary(road.boundary,e,end,margin,road.boundaryIndex);if(hit)end={x:e.x+(end.x-e.x)*hit.t,z:e.z+(end.z-e.z)*hit.t}}
  candidates.push({x1:e.x,z1:e.z,x2:end.x,z2:end.z,width:2*margin,progress:clamp(1-e.warning/def.windup,0,1),kind:'charge'});
 }
 // Rank whole warning groups so a nearby charge cannot disappear behind remote volleys.
 const distance=a=>clearance(s,{x:a.x1,z:a.z1,radius:Math.hypot(a.x2-a.x1,a.z2-a.z1),angle:Math.atan2(a.z2-a.z1,a.x2-a.x1),shape:'line'});
 const volleys=volleyWarnings(s),groups=candidates.map(a=>[a]);
 for(const lane of volleys)groups.push([lane]);
 const ranked=groups.map(lines=>({lines,d:Math.min(...lines.map(distance)),progress:lines[0].progress})).sort((a,b)=>a.d-b.d||b.progress-a.progress),out=[];
 for(const {lines} of ranked)if(out.length+lines.length<=VOLLEY_LINE_CAP)out.push(...lines);
 return out;
}

// A bounded view of armed, linked mines. This never changes simulation state.
export function mineLinkVisuals(s){
 const mines=(s.mines||[]).filter(m=>m.life>0&&m.arm<=0&&m.linkRange&&Math.hypot(m.x-s.p.x,m.z-s.p.z)<65),out=[];
 for(let i=0;i<mines.length&&out.length<64;i++)for(let j=i+1;j<mines.length&&out.length<64;j++){
  const a=mines[i],b=mines[j],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);
  if(a.source!==b.source||d>Math.min(a.linkRange,b.linkRange)||d<.01)continue;
  out.push({kind:'mine-link',shape:'line',x:a.x,z:a.z,angle:Math.atan2(dz,dx),radius:d,width:.06,life:1,total:1,y:.12});
 }return out;
}
