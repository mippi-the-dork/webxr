import {divineProfile} from './hex-casting.mjs?v=hex-125';
// Presentation-only timing; committed simulation is never delayed or modified.
export function impactProfile(cues){
 const events=cues.events??[],has=t=>events.some(e=>e.type===t),kind=has('fall')?'fall':has('collision')?'collision':has('edge')?'edge':cues.moves?.some(m=>m.pushed)?'shove':cues.terrain?.length?'terrain':cues.shot?'ranged':cues.strike?'melee':cues.moves?.length?'move':'other';
 const table={fall:[620,380,'Fall'],collision:[500,220,'Collision'],edge:[500,220,'Edge impact'],shove:[480,210,'Displaced'],terrain:[520,300,'Terrain shifted'],ranged:[420,230,''],melee:[400,150,''],move:[420,340,''],other:[360,120,'']};
 if(cues.action==='climb'&&kind==='move')return {kind,duration:680,impact:580,label:'Climb',fallen:false};
 const divine=divineProfile(cues.action);const [duration,impact,label]=divine?[divine.duration,divine.impact,table[kind][2]]:table[kind];const colossus=cues.actorRole==='drownedcolossus'&&cues.action==='shove';const architect=cues.actorRole==='fallenarchitect'&&['raise','lower'].includes(cues.action);const mire=cues.actorRole==='miresovereign'&&cues.action==='bog';return {kind,duration:duration+(colossus?110:architect?100:mire?80:0),impact:impact+(colossus?90:architect?65:mire?35:0),label,fallen:cues.hits?.some(h=>h.fallen)??false};
}
export const smooth=t=>t*t*(3-2*t);
export function movementProgress(t,pushed=false){return pushed?1-Math.pow(1-t,2):smooth(t);}
export function colossusLunge(t,impact){if(t<=0||t>=1)return 0;const wind=impact*.72;if(t<wind)return -.32*Math.sin(Math.PI*t/wind);if(t<impact)return smooth((t-wind)/Math.max(.001,impact-wind));return 1-smooth((t-impact)/Math.max(.001,1-impact));}
export function lungeProgress(t){return t<=0||t>=1?0:t<.18?-.12*Math.sin(t/.18*Math.PI):t<.38?(t-.18)/.20:1-smooth((t-.38)/.62);}
