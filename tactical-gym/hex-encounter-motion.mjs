// Nonblocking encounter presentation; never changes simulation state.
export const DEPLOY_DURATION=520,RESULT_DURATION=660;
export function encounterPose(kind,phase,elapsed,index=0){
 const delay=Math.min(index,5)*32,duration=phase==='deploy'?DEPLOY_DURATION:RESULT_DURATION;
 const t=Math.max(0,Math.min(1,(elapsed-delay)/(duration-delay))),pulse=Math.sin(Math.PI*t),settle=1-Math.pow(1-t,3);
 if(t===1)return {lift:0,scale:1,lean:0,roll:0,weapon:0};
 const heavy=['vanguard','bulwark','pikeman','geomguard'].includes(kind),caster=['geomancer','medic','saboteur'].includes(kind),archer=['ranger','marksman'].includes(kind);
 if(phase==='deploy')return {lift:(1-settle)*.28,scale: .88+.12*settle,lean:heavy?pulse*.08:-pulse*.06,roll:0,weapon:0};
 if(phase==='defeat')return {lift:0,scale:1-.045*pulse,lean:.12*pulse,roll:0,weapon:0};
 return {lift:pulse*(heavy?.045:caster?.13:.085),scale:1+.035*pulse,lean:caster?-.07*pulse:0,roll:archer?-.08*pulse:0,weapon:pulse*(heavy?-.42:caster?-.28:-.18)};
}
export function encounterPresentation(state,seen,visible,reduced){return visible&&!reduced&&state!==seen&&!state.outcome&&state.round===1&&state.stats.actions===0;}
