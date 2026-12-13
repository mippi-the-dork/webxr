// Oil reduces steering authority and speed without interrupting enemy abilities.
export function applyOil(e,source){if(e.hp<=0)return;const advanced=source==='black-ice'||source==='afterburn',resist=e.crate?.5:1;const strength=(advanced?.60:.35)*resist;e.oilSlow=Math.max(e.oilSlow||0, strength);e.oilTimer=Math.max(e.oilTimer||0,advanced?1.2:.7)}
export function tickOil(e,dt){e.oilTimer=Math.max(0,(e.oilTimer||0)-dt);if(!e.oilTimer)e.oilSlow=0}
export function oilHandling(e){const n=e.oilTimer>0?e.oilSlow||0:0;return {speed:1-n,turn:1-n*.65}}
export function statusVisuals(s){const out=[];for(const e of s.enemies||[]){if(e.hp<=0||Math.hypot(e.x-s.p.x,e.z-s.p.z)>65)continue;const size=e.size||.72;if(e.frozen>0)out.push({x:e.x,z:e.z,r:size*1.25,color:0xa8eaff,kind:'frost',alpha:Math.min(1,e.frozen*3)});if(e.oilTimer>0)out.push({x:e.x,z:e.z,r:size*.95,color:0x9783bc,kind:'oil',alpha:Math.min(1,e.oilTimer*3)}); }return out}
