// View-only beat and audio cues: no changes to game simulation.
import { segmentTiming,TYPES,flavorOf,isDirty } from './sim.mjs';
export function segmentDisplay(pulse,fraction){
 const timing=segmentTiming(pulse,fraction),complete=timing.flashes[3]>0;
 return {...timing,complete,fill:complete?1:timing.progress};
}
export function sfxVolume(type,base,musicMuted){
 return base*(musicMuted&&(type==='tick'||type==='tickEnd')?1.4:1);
}

// Streaks are emitted behind the moving cone and taper as they recede.
export function speedStreakSample(clock,i){
 const age=((clock*2.8+i/3)%1+1)%1,fade=Math.sin(Math.PI*age);
 return {lag:.26+age*.86,length:.16+.30*fade,fade,side:[-.19,.19,0][i],height:[.33,.48,.20][i]};
}
export function rejectionReason(result){
 if(result.ok)return '';
 const {stack,expected=[]}=result,name=k=>TYPES[flavorOf(k)]?.name||flavorOf(k);
 const dirty=stack.find(isDirty);
 if(dirty)return 'Bird droppings spoiled the '+name(dirty)+'. Remove it before the exit.';
 let i=0;while(i<stack.length&&i<expected.length&&stack[i]===expected[i])i++;
 if(i===stack.length)return 'Missing: '+expected.slice(i).map(name).join(', ')+'.';
 if(i===expected.length)return 'Extra: '+stack.slice(i).map(name).join(', ')+'.';
 return 'Scoop '+(i+1)+' should be '+name(expected[i])+', not '+name(stack[i])+'.';
}

// The ticket records actual exits, not spawn slots. Preserve cone IDs for history.
export function arrivalMarkers(results,count){
 return Array.from({length:count},(_,i)=>{
  const result=results[i];
  return {state:result?(result.ok?'pass':'fail'):'pending',id:result?.id??null};
 });
}
