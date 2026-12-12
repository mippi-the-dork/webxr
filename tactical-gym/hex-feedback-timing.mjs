import {divineProfile} from './hex-casting.mjs?v=hex-125';
// Presentation-only timing; committed simulation is never delayed or modified.
export function impactProfile(cues){
 const events=cues.events??[],has=t=>events.some(e=>e.type===t),kind=has('fall')?'fall':has('collision')?'collision':has('edge')?'edge':cues.moves?.some(m=>m.pushed)?'shove':cues.terrain?.length?'terrain':cues.shot?'ranged':cues.strike?'melee':cues.moves?.length?'move':'other';
 const table={fall:[620,380,'Fall'],collision:[500,220,'Collision'],edge:[500,220,'Edge impact'],shove:[480,210,'Displaced'],terrain:[520,300,'Terrain shifted'],ranged:[420,230,''],melee:[400,150,''],move:[420,340,''],other:[360,120,'']};
 const divine=divineProfile(cues.action);const [duration,impact,label]=divine?[divine.duration,divine.impact,table[kind][2]]:table[kind];return {kind,duration,impact,label,fallen:cues.hits?.some(h=>h.fallen)??false};
}
export const smooth=t=>t*t*(3-2*t);
export function movementProgress(t,pushed=false){return pushed?1-Math.pow(1-t,2):smooth(t);}
export function lungeProgress(t){return t<=0||t>=1?0:t<.18?-.12*Math.sin(t/.18*Math.PI):t<.38?(t-.18)/.20:1-smooth((t-.38)/.62);}
