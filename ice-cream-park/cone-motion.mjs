// Presentation only. Stack identity and order always come from the simulation.
import {beatBob} from './presentation.mjs';
const clamp=n=>Math.max(0,Math.min(1,Number.isFinite(n)?n:0));
export function stackTransition(previous,next){
 if(!previous)return {kind:'initial',index:-1};
 if(next.length===previous.length+1&&previous.every((k,i)=>k===next[i]))return {kind:'add',index:next.length-1};
 if(next.length===previous.length-1&&next.every((k,i)=>k===previous[i]))return {kind:'remove',index:next.length-1};
 return {kind:'none',index:-1};
}
export function scoopPose(transition,index,age,{cherry=false,reduced=false}={}){
 const neutral={lift:0,x:1,y:1,z:1};
 if(reduced||!transition||index!==transition.index||index<0||!Number.isFinite(age)||age<0)return neutral;
 if(transition.kind==='add'){
  const duration=cherry?.22:.30;if(age>=duration)return neutral;
  const t=clamp(age/duration),lift=(cherry?.12:.17)*(1-t)*(1-t);
  const settle=Math.sin(Math.PI*clamp((t-.30)/.70))*(cherry?.04:.075);
  return {lift,x:1+settle,y:1-settle*.65,z:1+settle};
 }
 if(transition.kind==='remove'&&age<.20){
  const settle=.035*Math.sin(Math.PI*clamp(age/.20));
  return {lift:0,x:1+settle,y:1-settle*.65,z:1+settle};
 }
 return neutral;
}
export function carrierPose(fraction,{ghost=false,delivery=false,reduced=false}={}){
 if(delivery||reduced)return {lift:0,x:1,y:1,z:1};
 const t=clamp(fraction),land=t>.88&&t<1?Math.sin(Math.PI*(t-.88)/.12):0;
 const compression=land*(ghost?.018:.035);
 return {lift:beatBob(t),x:1+compression,y:1-compression,z:1+compression};
}

// Renderer-independent lifetime tracking for flat carriers. Initial stacks never pop.
export class StackMotionTracker {
 constructor(){this.entries=new Map();}
 clear(){this.entries.clear();}
 retain(ids){const live=new Set(ids);for(const id of this.entries.keys())if(!live.has(id))this.entries.delete(id);}
 observe(id,stack,clock){let e=this.entries.get(id);const signature=stack.join(',');if(!e||e.signature!==signature||clock<e.changedAt){e={signature,stack:stack.slice(),transition:stackTransition(e&&clock>=e.changedAt?e.stack:null,stack),changedAt:clock};this.entries.set(id,e);}return e;}
}
