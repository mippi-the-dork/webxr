// Nonblocking encounter presentation; never changes simulation state.
export const DEPLOY_DURATION=520,RESULT_DURATION=660;
export function encounterPose(kind,phase,elapsed,index=0){
 const delay=Math.min(index,5)*32,duration=phase==='deploy'?DEPLOY_DURATION:RESULT_DURATION;
 const t=Math.max(0,Math.min(1,(elapsed-delay)/(duration-delay))),pulse=Math.sin(Math.PI*t),settle=1-Math.pow(1-t,3);
 if(t===1)return {lift:0,scale:1,lean:0,roll:0,weapon:0};
 const heavy=['vanguard','bulwark','pikeman','geomguard'].includes(kind),caster=['geomancer','medic','saboteur'].includes(kind),archer=['ranger','marksman'].includes(kind);
 if(phase==='deploy'){const landing=Math.max(0,(t-.55)/.45),compression=Math.sin(Math.PI*landing)*.035;return {lift:Math.max(0,1-t/.55)**2*(heavy?.22:caster?.34:.28),scale:.88+.12*settle-compression,lean:heavy?pulse*.08:-pulse*.06,roll:0,weapon:0};}
 if(phase==='defeat')return {lift:0,scale:1-.045*pulse,lean:(heavy?.09:.16)*pulse,roll:archer?.035*pulse:0,weapon:.16*pulse};
 return {lift:pulse*(heavy?.045:caster?.13:.085),scale:1+.035*pulse,lean:caster?-.07*pulse:heavy?-.04*pulse:0,roll:archer?-.08*pulse:0,weapon:pulse*(heavy?-.58:caster?-.38:-.28)};
}
export function encounterPresentation(state,seen,visible,reduced){return visible&&!reduced&&state!==seen&&!state.outcome&&state.round===1&&state.stats.actions===0;}

// A single outcome clock survives renderer changes and redraws; restored outcomes reveal immediately.
export function outcomeTimeline(now,start,impactDuration,reduced=false){const elapsed=Math.max(0,now-start),impact=reduced?0:Math.max(0,impactDuration),duration=reduced?0:RESULT_DURATION;return {phase:elapsed<impact?'impact':elapsed<impact+duration?'pose':'complete',poseElapsed:Math.max(0,Math.min(duration,elapsed-impact)),remaining:Math.max(0,impact+duration-elapsed)};}
export function flatEncounterFrames(kind,phase){const duration=phase==='deploy'?DEPLOY_DURATION:RESULT_DURATION;return [0,.25,.5,.75,1].map(t=>{const p=encounterPose(kind,phase,t*duration);return {offset:t,transform:'translateY('+(-p.lift*24)+'px) rotate('+p.roll*57.3+'deg) scale('+p.scale+')',opacity:phase==='deploy'?.4+.6*t:1};});}

export function deploymentTiming(index){const delay=Math.min(Math.max(0,index),5)*32;return {delay,duration:DEPLOY_DURATION-delay};}
export function encounterFacts(state){const squad=state.units.filter(u=>u.team==='player'),enemy=state.units.filter(u=>u.team==='enemy'&&u.hp>0);return {squad:squad.filter(u=>u.hp>0).length,enemies:enemy.length,fallen:squad.filter(u=>u.hp<=0).length,terrain:state.stats.terrain??0,damage:state.stats.damage??0};}
