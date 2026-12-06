// View-only beat and audio cues: no changes to game simulation.
import { segmentTiming,TYPES,flavorOf,isDirty } from './sim.mjs?v=20261206-4';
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

// Visual motion only. Timing and hit tests always use the original path distance.
// Equal-speed cones never need to pass; faster cones take the right-hand lane.
export function passingOffset(c,carriers){
 let offset=0;
 for(const other of carriers){
  if(other.id===c.id||other.route!==c.route)continue;
  const gap=Math.abs(c.s-other.s);
  if(gap>=1.35)continue;
  const speed=c.speed??c.pace??1,otherSpeed=other.speed??other.pace??1;
  const side=speed===otherSpeed?(c.id>other.id?1:-1):speed>otherSpeed?1:-1;
  const t=Math.max(0,Math.min(1,(1.35-gap)/.85)),e=t*t*(3-2*t);
  if(Math.abs(offset)<.35*e)offset=side*.35*e;
 }
 return offset;
}
export function displayConePosition(c,carriers,pathAt){
 const p=pathAt(c.s,c.route),a=pathAt(c.s-.30,c.route),b=pathAt(c.s+.30,c.route),dx=b.x-a.x,dz=b.z-a.z,n=Math.hypot(dx,dz)||1,side=passingOffset(c,carriers);
 return {...p,x:p.x-dz/n*side,z:p.z+dx/n*side,side};
}
