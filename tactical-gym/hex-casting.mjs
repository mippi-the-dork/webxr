// Committed magical actions only. No predicted or speculative effects.
const divine={worldhammer:[820,360,'hammer',.12,-.24,.16],starfall:[900,430,'star',.13,-.12,.22],genesis:[960,410,'genesis',.28,-.09,.28],secondwind:[740,300,'tempo',.08,-.16,.18],gravitywell:[1000,390,'gravity',.16,-.08,.24],rebirth:[1050,460,'rebirth',.24,-.10,.32]};
export function divineProfile(action){const p=divine[action];return p?{duration:p[0],impact:p[1],kind:p[2],lift:p[3],lean:p[4],weapon:p[5]}:null;}
export function divinePose(action,t,impact=.5){
 const p=divineProfile(action);if(!p)return null;
 t=Math.max(0,Math.min(1,t));if(t===0||t===1)return {lift:0,lean:0,roll:0,scale:1,weapon:0};
 // Keep the mechanical impact fixed; shape the anticipation and recovery around it.
 impact=Math.max(.01,Math.min(.99,impact));
 const pre=t<impact,q=pre?t/impact:(t-impact)/(1-impact),pulse=Math.sin(q*Math.PI);
 const rise=Math.sin(q*Math.PI/2),release=Math.cos(q*Math.PI/2),e=pre?rise:release;
 switch(p.kind){
  case 'hammer': {const wind=pre?rise*rise:release**3;return {lift:p.lift*(pre?.3*wind:release+.2*pulse),lean:p.lean*wind*(pre?1:-.65),roll:0,scale:1-.06*wind,weapon:p.weapon*wind*(pre?1:-.85)};}
  case 'star': {const aim=pre?rise:release**2;return {lift:p.lift*aim,lean:p.lean*aim,roll:.035*pulse*(pre?1:-1),scale:1+.035*aim,weapon:p.weapon*aim*(pre?1:-.4)};}
  case 'genesis': {const growth=pre?rise:release;return {lift:p.lift*growth,lean:p.lean*growth*(pre?1:-.35),roll:0,scale:1+.065*growth,weapon:p.weapon*growth};}
  case 'tempo': {const beat=pre?rise:release;return {lift:p.lift*(beat+.35*pulse),lean:p.lean*beat*(pre?1:-.35),roll:.04*pulse,scale:1+.04*beat,weapon:p.weapon*beat*(pre?1:.25)};}
  case 'gravity': {const gather=pre?rise**2:release;return {lift:p.lift*gather,lean:p.lean*gather*(pre?1:-.5),roll:.12*pulse*(pre?1:-1),scale:1-.055*gather,weapon:p.weapon*gather*(pre?1:-.75)};}
  case 'rebirth': {const hold=pre?rise:release**.65;return {lift:p.lift*hold,lean:p.lean*hold*(pre?1:.3),roll:0,scale:1+.045*hold,weapon:p.weapon*hold};}
 }
 return {lift:p.lift*e,lean:p.lean*e,roll:0,scale:1,weapon:p.weapon*e};
}
export function revivalPose(t,impact){const q=Math.max(0,Math.min(1,(t-impact)/(1-impact)));return {visible:t>=impact,scale:.15+.85*(q*q*(3-2*q)),lift:Math.sin(q*Math.PI)*.24};}
const profiles={secondwind:{color:0xffdd99,charge:0xfff1c2,kind:'tempo',sound:'castGather'},gravitywell:{color:0xc7a0ff,charge:0x8061cf,kind:'gravity',sound:'castDescend'},rebirth:{color:0xffe6a7,charge:0xfff9d7,kind:'rebirth',sound:'castMend'},worldhammer:{color:0xffc36e,charge:0xffe1a0,kind:'hammer',sound:'castDescend'},starfall:{color:0xe6c2ff,charge:0xfff3b0,kind:'star',sound:'castGather'},genesis:{color:0xfff1a0,charge:0xd9b5ff,kind:'genesis',sound:'castGather'},raise:{color:0xe6c291,charge:0xc9a4ff,kind:'rise',sound:'castGather'},terraform:{color:0xe6c291,charge:0xc9a4ff,kind:'rise',sound:'castGather'},lower:{color:0xd29a72,charge:0xa38ce5,kind:'sink',sound:'castDescend'},excavate:{color:0xd29a72,charge:0xa38ce5,kind:'sink',sound:'castDescend'},bog:{color:0xb69978,charge:0xa9c38f,kind:'sink',sound:'castDescend'},pebble:{color:0xc1a9e4,charge:0xc9a4ff,kind:'stone',sound:'castGather'},rune:{color:0x8fe0b7,charge:0x8fe0b7,kind:'heal',sound:'castMend'},siphon:{color:0xc9a4ff,charge:0xc9a4ff,kind:'rune',sound:'castDescend'}};
export function castProfile(action,role){const base=profiles[action];if(!base)return null;if(role==='fallenarchitect'&&['raise','lower'].includes(action))return {...base,color:0xe3bc75,charge:0xffe2a0,kind:action==='raise'?'architectRise':'architectSink'};return base;}
export function castPose(elapsed,impact,duration,kind){const pre=Math.max(0,Math.min(1,elapsed/Math.max(1,impact))),post=Math.max(0,Math.min(1,(elapsed-impact)/Math.max(1,duration-impact))),release=elapsed>=impact,charge=release?Math.pow(1-post,2):Math.sin(pre*Math.PI/2),sink=kind==='sink',heal=kind==='heal',radius=release?(sink?1.1-.8*post:.4+(heal?.65:1.0)*post):.9-.5*pre;if(kind==='architectRise'||kind==='architectSink'){const rise=kind==='architectRise',r=release?(rise?.48+.65*post:1.02-.65*post):.95-.35*pre;return {charge,radius:r,glyphRadius:r*.78,rotation:(rise?1:-1)*elapsed*.003,lift:release?(rise?.18*post:.06*(1-post)):.025,visible:elapsed>0&&elapsed<duration};}if(['hammer','star','genesis','tempo','gravity','rebirth'].includes(kind)){
 const spread={hammer:1.7,star:1.35,genesis:1.5,tempo:1.8,gravity:1.45,rebirth:1.2}[kind],collapse=kind==='gravity',r=release?(collapse?Math.max(.12,spread*(1-post)):.35+spread*post):collapse?spread*(1-.6*pre):1-.65*pre;
 return {charge,radius:r,glyphRadius:r*(kind==='star'?.65:1.18),rotation:elapsed*.006*(collapse?-2:kind==='tempo'?2:1),lift:release?(kind==='rebirth'||kind==='genesis'?.65*post:kind==='star'?.5*(1-post):.08):.03,visible:elapsed>0&&elapsed<duration};
 }return {charge,radius,glyphRadius:radius*(sink?.8:heal?1.18:.95),rotation:(sink?-1:1)*elapsed*.006,lift:release?(sink?.10*(1-post):.04+(heal?.52:.36)*post):.03,visible:elapsed>0&&elapsed<duration};}
export function castSites(cues){return [...new Set([...(cues.terrain??[]).map(t=>t.pos),...(cues.heals??[]).map(t=>t.pos),...(cues.hits??[]).map(t=>t.pos),...(cues.moves??[]).map(t=>t.to),...(cues.events??[]).filter(e=>e.type==='refund'&&Number.isInteger(e.target)).map(e=>e.target),...(Number.isInteger(cues.target)?[cues.target]:[])])].slice(0,6);}
