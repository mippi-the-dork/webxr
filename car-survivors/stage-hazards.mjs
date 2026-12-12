import {trackPoint} from './track.mjs';
import {hit} from './stats.mjs';
import {circuitTime,cycleIndex} from './stages.mjs';
// Deterministic stationary road hazards. No RNG calls, so existing combat seeds remain stable.
export const hazardDefs={oil:{label:'Oil Spill',color:0x51486d,radius:4.5,slow:.65},debris:{label:'Debris Field',color:0x9d7650,radius:3.5,slow:.72,damage:6},heat:{label:'Hot Zone',color:0xf19d40,radius:4.5,damage:9},jam:{label:'Signal Interference',color:0xa78cdb,radius:5,jam:true},boost:{label:'Boost Strip',color:0x6ac9a5,radius:3.5,refill:12}};
const layout={'scrap-city':['debris','heat','debris','oil','heat','debris'],terminal:['boost','oil','boost','jam','boost','oil'],gridlock:['oil','debris','jam','oil','debris','jam'],training:['boost','boost','boost'],final:['heat','jam','debris','oil','heat','jam','debris','heat']};
export function makeHazards(stage){return (layout[stage]||[]).map((kind,i,all)=>{const a=(i+.5)*2*Math.PI/all.length,lane=92+(i%3)*8;return {id:i,kind,...trackPoint(a,lane),radius:hazardDefs[kind].radius,phase:i*1.7}})}
export function hazardActive(h,s){if(h.kind==='heat'||h.kind==='jam'){const t=(circuitTime(s)+h.phase)%8;return t>=2&&t<6}return true}
export function hazardWarning(h,s){return (h.kind==='heat'||h.kind==='jam')&&(circuitTime(s)+h.phase)%8<2}
export function hazardColor(h,s){return hazardWarning(h,s)?0xffdf85:hazardActive(h,s)?hazardDefs[h.kind].color:0x626966}
export function tickHazards(s,dt){s.hazardNotice='';let speed=1;for(const h of s.hazards||[]){const def=hazardDefs[h.kind];if(Math.hypot(s.p.x-h.x,s.p.z-h.z)>h.radius)continue;if(hazardWarning(h,s)){s.hazardNotice=def.label+' warning';continue}if(!hazardActive(h,s))continue;s.hazardNotice=def.label;if(def.slow)speed=Math.min(speed,def.slow);if(def.damage){h.cooldown=Math.max(0,(h.cooldown||0)-dt);if(!h.cooldown&&hit(s,def.damage))h.cooldown=1}if(def.jam)s.jamTimer=Math.max(s.jamTimer||0,.3);if(def.refill)s.nitro=Math.min(s.stats.nitroCapacity,s.nitro+def.refill*dt)}return speed}
