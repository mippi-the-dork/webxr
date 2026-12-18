import {hit} from './stats.mjs';
import {circuitTime,cycleIndex} from './stages.mjs';
import {HAZARDS} from './tuning.mjs';
// Deterministic stationary road hazards. No RNG calls, so existing combat seeds remain stable.
export const hazardDefs=HAZARDS;
const layout={'scrap-city':['debris','heat','debris','oil','heat','debris'],terminal:['boost','oil','boost','jam','boost','oil'],gridlock:['oil','debris','jam','oil','debris','jam'],training:['boost','boost','boost'],final:['heat','jam','debris','oil','heat','jam','debris','heat']};
export function hazardDefinitions(stage){return (layout[stage]||[]).map((kind,i)=>({id:i,kind,radius:hazardDefs[kind].radius,phase:i*1.7}))}
export function hazardActive(h,s){if(h.kind==='heat'||h.kind==='jam'){const t=(circuitTime(s)+h.phase)%8;return t>=2&&t<6}return true}
export function hazardWarning(h,s){return (h.kind==='heat'||h.kind==='jam')&&(circuitTime(s)+h.phase)%8<2}
export function hazardColor(h,s){return hazardWarning(h,s)?0xffdf85:hazardActive(h,s)?hazardDefs[h.kind].color:0x626966}
export function tickHazards(s,dt){s.hazardNotice='';let speed=1;for(const h of s.hazards||[]){const def=hazardDefs[h.kind];if(Math.hypot(s.p.x-h.x,s.p.z-h.z)>h.radius)continue;if(hazardWarning(h,s)){s.hazardNotice=def.label+' warning';continue}if(!hazardActive(h,s))continue;s.hazardNotice=def.label;if(def.slow)speed=Math.min(speed,def.slow);if(def.damage){h.cooldown=Math.max(0,(h.cooldown||0)-dt);if(!h.cooldown){const before=s.p.hp;if(hit(s,def.damage,h)){h.cooldown=1;if(s.metrics)s.metrics.hazardDamage=(s.metrics.hazardDamage||0)+Math.max(0,before-s.p.hp)}}}if(def.jam)s.jamTimer=Math.max(s.jamTimer||0,.3);if(def.refill){const before=s.nitro;s.nitro=Math.min(s.stats.nitroCapacity,s.nitro+def.refill*dt);if(s.metrics)s.metrics.stripNitro=(s.metrics.stripNitro||0)+s.nitro-before}}return speed}
