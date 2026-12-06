// View-only beat and audio cues: no changes to game simulation.
import { segmentTiming } from './sim.mjs';
export function segmentDisplay(pulse,fraction){
 const timing=segmentTiming(pulse,fraction),complete=timing.flashes[3]>0;
 return {...timing,complete,fill:complete?1:timing.progress};
}
export function sfxVolume(type,base,musicMuted){
 return base*(musicMuted&&(type==='tick'||type==='tickEnd')?1.4:1);
}
