// Application-owned interaction rules; no engine imports or simulated tracking provider.
export function interactionState({phase,cameraReady,normal,lastGood,now,hidden,placed,confirm}) {
 const ready=phase==='active'&&cameraReady===true&&normal===true&&Number.isFinite(lastGood)&&Number.isFinite(now)&&now>=lastGood&&now-lastGood<=250&&!hidden;
 return {ready,place:ready&&!placed,confirm:ready&&placed&&confirm,tap:ready&&placed&&!confirm,visible:ready&&placed};
}
export function isCurrentSession(epoch,generation,phase){
 return epoch===generation&&(phase==='starting'||phase==='active');
}
export function classifyIntegration({active,observed,videoReady,desktop,ended,blocked,clean,release,probe,terminalFailure}){
 if(!clean||desktop||!blocked||!ended||!release)return 'failed';
 if(active&&observed&&videoReady)return 'camera-smoke-passed';
 // Only a positive independent camera constraint failure plus a clean engine failure
 // establishes the known unavailable-camera path. Never accept a timeout as that path.
 if(!active&&!observed&&!videoReady&&terminalFailure&&probe?.ok===false&&probe.name==='OverconstrainedError')return 'camera-unavailable-handled';
 return 'failed';
}
