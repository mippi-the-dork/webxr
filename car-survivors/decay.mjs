// Static, visual-only roadside deterioration; never occupies the drivable road.
import {radialPoint} from './scenery.mjs';
export const DECAY_CAP=384;
const cache=new Map();
export function decayLayout(stage){if(cache.has(stage))return cache.get(stage);let seed=29;for(const c of stage)seed=(Math.imul(seed,31)+c.charCodeAt(0))>>>0;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};const parts=[];const add=(angle,radius,t,y,w,h,d,color,kind='block')=>{if(parts.length<DECAY_CAP)parts.push({angle,radius,t,y,w,h,d,color,kind,...radialPoint(angle,radius,t)})};const density=stage==='training'?8:stage==='final'?24:16;
for(let j=0;j<density;j++){const a=(j+.18+rand()*.35)*Math.PI*2/density;
 // Abandoned, stripped vehicles on the inner verge. Muted paint, no active lamps.
 const r=76.5;add(a,r,0,.37,2.7,.48,1.35,0x514645);add(a,r,.15,.77,1.45,.42,1.08,0x37353a);for(const x of [-.9,.9])for(const z of [-.67,.67])add(a,r+z,x,.18,.42,.36,.27,0x262429);add(a,r,-1.65,.12,.54,.18,.72,0x5b504b);
 // Broken pavement and rubble clusters behind the curb.
 for(let k=0;k<4;k++)add(a,119.9+rand()*1.6,(rand()-.5)*4,.09+rand()*.16,.35+rand()*.65,.16+rand()*.25,.3+rand()*.6,0x625653);
 // Low utility boxes and torn barricades on the exterior verge.
 if(j%2===0){add(a,121.2,2.6,.48,.85,.96,.65,0x4b4849);add(a,121.2,2.6,1.02,.92,.12,.73,0x756458);add(a,120.7,-2.7,.22,1.6,.24,.42,0x78614b)}
}cache.set(stage,parts);return parts}
export function lampFlicker(index,time){if(index%5!==2)return 1;const phase=((time+index*1.371)%8+8)%8;if(phase<.28)return .18+.22*Math.abs(Math.sin(phase*54));if(phase>4.1&&phase<4.25)return .38;return 1}
