import {bossWarningVisible,bossWarningProgress} from './boss-patterns.mjs';
// Presentation-only equipment. The existing chassis remains the sole authority
// for handling, collision and mass. Both renderers read the exact same kit.
import {chassis} from './chassis.mjs';
import {specialists,abilityDefs} from './enemy-data.mjs';
export const ENEMY_KIT_CAP=12,ENEMY_SIGNAL_CAP=4;
const dark=0x343239,steel=0x77787c,light=0xaaa49b,black=0x201f25,red=0xa44335;
const cache=new Map();
const kinds=new Set(['interceptor','elite','boss',...Object.keys(specialists)]);
export function enemyEquipment(kind){
 if(!kinds.has(kind))return null;
 if(cache.has(kind))return cache.get(kind);
 const c=chassis(null,kind),w=c.width,l=c.length,top=c.bodyY+c.height/2,roof=c.cabinY+c.cabinHeight/2,parts=[],signals=[];
 const add=(color,x,y,z,w,h,l)=>parts.push({color,x,y,z,w,h,l});
 const lamp=(channel,color,x,y,z,w,h,l)=>signals.push({channel,color,x,y,z,w,h,l});
 const pair=fn=>{for(const side of [-1,1])fn(side)};
 if(kind==='interceptor'){
  // Low pursuit silhouette: twin vertical fins and a central blue roof stripe.
  pair(side=>{add(steel,side*w*.43,top+.20,-l*.36,w*.14,.40,l*.30);add(dark,side*w*.34,top+.04,l*.30,w*.18,.08,l*.26)});
  add(dark,0,roof+.04,c.cabinZ,w*.52,.08,.28);lamp('identity',0x81d7ff,0,roof+.10,c.cabinZ,w*.40,.045,.16);
 }else if(kind==='elite'){
  add(dark,0,top+.17,l*.34,w*.70,.33,l*.31);
  add(steel,0,top+.22,l*.51,w*.96,.25,.24);
  pair(side=>{add(steel,side*w*.44,roof+.02,-l*.22,w*.16,.30,l*.32);lamp('identity',0xe9acff,side*w*.44,roof+.19,-l*.22,w*.11,.04,.20)});
  add(light,0,roof+.07,c.cabinZ,w*.18,.08,l*.45);
 }else if(kind==='armored'){
  // Heavy split wedge, segmented side armor and a low armored roof.
  add(dark,0,top+.12,l*.34,w*.88,.34,l*.34);
  add(light,0,c.bodyY+.04,l*.55,w*1.07,.34,.23);
  pair(side=>{add(steel,side*w*.49,c.bodyY+.12,l*.12,w*.19,.43,l*.46);add(steel,side*w*.49,c.bodyY+.12,-l*.25,w*.19,.43,l*.24);add(dark,side*w*.27,roof+.10,c.cabinZ,w*.36,.21,l*.35)});
  add(steel,0,roof+.24,c.cabinZ,w*.63,.08,.24);
  lamp('identity',0xb9d4a0,0,roof+.30,c.cabinZ,w*.42,.045,.12);
 }else if(kind==='charger'){
  // Distinct long nose ram and two exposed boost cylinders behind the cabin.
  add(red,0,top+.12,l*.39,w*.89,.25,l*.28);
  add(light,0,c.bodyY,l*.55,w*.96,.18,.22);
  pair(side=>{add(dark,side*w*.31,roof+.02,-l*.32,w*.34,.38,l*.38);add(steel,side*w*.31,roof+.16,-l*.28,w*.30,.10,l*.26);lamp('ability',0xff813a,side*w*.31,roof+.22,-l*.44,w*.24,.08,.22)});
  lamp('ability',0xffb16b,0,top+.27,l*.40,w*.50,.06,.12);
 }else if(kind==='repairer'){
  // Tool van: roof toolbox and a high-contrast repair cross, side service arms.
  add(dark,0,roof+.16,c.cabinZ,w*.80,.30,l*.58);
  pair(side=>{add(steel,side*w*.46,top+.14,-l*.22,w*.18,.30,l*.45);add(light,side*w*.43,roof+.10,-l*.30,w*.14,.14,.28)});
  add(0x235d52,0,roof+.35,c.cabinZ,w*.68,.08,l*.43);
  lamp('ability',0x9dffbd,0,roof+.41,c.cabinZ,w*.15,.04,l*.34);
  lamp('ability',0x9dffbd,0,roof+.43,c.cabinZ,w*.53,.04,l*.10);
 }else if(kind==='jammer'){
  // Tall antenna rack + broad transverse emitter, no shared repair cross.
  add(dark,0,roof+.13,-l*.15,w*.73,.27,l*.40);
  add(steel,0,roof+.43,-l*.15,w*.24,.38,.23);
  add(dark,0,roof+.66,-l*.15,w*.87,.12,.53);
  pair(side=>{add(steel,side*w*.34,roof+.53,-l*.15,w*.10,.43,.15);lamp('ability',0xd9a1ff,side*w*.34,roof+.78,-l*.15,w*.12,.10,.16)});
  lamp('ability',0xbf77ff,0,roof+.74,-l*.15,w*.52,.055,.13);
 }else if(kind==='bomber'){
  // Two exposed explosive packs with dark retaining straps and amber fuses.
  pair(side=>{add(dark,side*w*.27,top+.22,-l*.22,w*.46,.46,l*.55);add(0xc48c31,side*w*.27,top+.47,-l*.22,w*.39,.14,l*.46);add(black,side*w*.27,top+.56,-l*.22,w*.43,.07,l*.12);lamp('ability',0xffbb49,side*w*.27,top+.62,-l*.39,w*.20,.07,.18)});
  add(steel,0,c.bodyY,l*.54,w*.94,.20,.20);
 }else if(kind==='warden'){
  // Armored artillery chassis: single large high mortar and blast canisters.
  add(dark,0,roof+.13,-l*.10,w*.81,.26,l*.58);
  add(steel,0,roof+.43,-l*.10,w*.48,.43,l*.31);
  add(black,0,roof+.67,-l*.10,w*.37,.08,l*.24);
  lamp('boss',0xff8f62,0,roof+.73,-l*.10,w*.24,.045,l*.14);
  pair(side=>{add(steel,side*w*.43,top+.20,l*.30,w*.25,.42,l*.37);add(0xa36e3c,side*w*.43,top+.43,l*.30,w*.19,.09,l*.31);lamp('ability',0xffbc63,side*w*.43,top+.50,l*.38,w*.13,.045,.18)});
  add(light,0,c.bodyY,l*.55,w*1.03,.29,.23);
 }else if(kind==='overlord'){
  // Three-barrel volley rack plus a separate charging front bumper.
  add(dark,0,roof+.14,-l*.11,w*.90,.28,l*.50);
  for(const side of [-1,0,1]){
   add(steel,side*w*.30,roof+.39,l*.14,w*.24,.33,l*.55);
   lamp('boss',0xff6a91,side*w*.30,roof+.59,l*.37,w*.17,.055,.20);
  }
  add(red,0,top+.16,l*.48,w*1.02,.28,.26);
  lamp('ability',0xffa354,0,top+.33,l*.48,w*.70,.06,.13);
  pair(side=>add(dark,side*w*.49,c.bodyY+.2,0,w*.18,.38,l*.58));
 }else if(kind==='boss'){
  // Generic boss retains a recognizable twin artillery installation.
  add(dark,0,top+.21,-l*.18,w*.86,.42,l*.58);
  pair(side=>{add(steel,side*w*.24,top+.56,-l*.18,w*.36,.53,l*.36);add(black,side*w*.24,top+.86,-l*.18,w*.26,.09,l*.26);lamp('boss',0xff7358,side*w*.24,top+.93,-l*.18,w*.17,.06,l*.17)});
  add(light,0,c.bodyY,l*.55,w*1.02,.32,.22);
 }
 const result=Object.freeze({parts:Object.freeze(parts.map(Object.freeze)),signals:Object.freeze(signals.map(Object.freeze))});
 if(parts.length>ENEMY_KIT_CAP||signals.length>ENEMY_SIGNAL_CAP)throw Error('Enemy equipment exceeds instance budget: '+kind);
 cache.set(kind,result);return result;
}
// One scan per frame; never mistake a canceled/recycled attack for a cue.
export function enemyBossCues(s){
 const result=new Map();
 for(const q of s.bossWarnings||[])if(bossWarningVisible(q))result.set(q.owner,Math.max(result.get(q.owner)||0,bossWarningProgress(q)));
 return result;
}
export function enemyCue(e,bossProgress){
 if(e.frozen>0)return {mode:'frozen',ability:0,boss:0};
 const def=abilityDefs[specialists[e.kind]?.ability],warn=e.warning>0&&def?.windup?Math.max(0,Math.min(1,1-e.warning/def.windup)):null;
 if(warn!==null)return {mode:'windup',ability:.65+.35*warn,boss:0};
 if(e.chargeTime>0)return {mode:'charge',ability:1,boss:0};
 if(bossProgress!==undefined)return {mode:'boss',ability:0,boss:.65+.35*bossProgress};
 if(e.bossRecovery>0||e.abilityRecovery>0)return {mode:'recovery',ability:0,boss:0};
 if(e.kind==='repairer'&&e.abilityCooldown>3.65)return {mode:'repair',ability:1,boss:0};
 return {mode:'idle',ability:0,boss:0};
}
const blend=(from,to,t)=>{let c=0;for(const shift of [0,8,16])c|=Math.round(((from>>shift)&255)*(1-t)+((to>>shift)&255)*t)<<shift;return c};
export function enemySignalColor(signal,cue,time=0){
 if(cue.mode==='recovery'&&['boss','ability'].includes(signal.channel))return blend(signal.color,0x423c38,.72);
 if(cue.mode==='frozen')return blend(signal.color,0x81c6e5,.74);
 const strength=cue[signal.channel]||0;
 // Lamps retain their signature color while inactive; a tell pulses brighter,
 // never fully off, so the equipment stays visible in a crowded scene.
 const idle=blend(signal.color,0x28262d,signal.channel==='identity'?.22:.47);
 return strength>0?blend(idle,0xffffff,strength*(.54+.28*Math.sin(time*15)**2)):idle;
}
