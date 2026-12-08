// Proposed physical acceptance targets, not inferred from synthetic telemetry.
// Only independently measured values can satisfy these checks.
export const physicalTargets=Object.freeze([
 {id:'widthMm',label:'Board width (mm)',min:187,max:207,expected:'197 ± 10 mm'},
 {id:'driftMm',label:'Stationary drift (mm)',min:0,max:10,expected:'≤ 10 mm over 30 seconds'},
 {id:'positionJitterMm',label:'Positional jitter RMS (mm)',min:0,max:3,expected:'≤ 3 mm'},
 {id:'rotationJitterDeg',label:'Angular jitter RMS (degrees)',min:0,max:1,expected:'≤ 1°'},
 {id:'acquisitionSeconds',label:'Acquisition after permission (s)',min:0,max:3,expected:'≤ 3 seconds'},
 {id:'recoverySeconds',label:'Recovery after uncovering (s)',min:0,max:2,expected:'≤ 2 seconds'},
 {id:'sustainedFps',label:'Sustained rendered FPS',min:30,max:Infinity,expected:'≥ 30 FPS during movement'},
 {id:'minutes',label:'Endurance (minutes)',min:10,max:Infinity,expected:'≥ 10 minutes'},
 {id:'progressLosses',label:'Progress losses',min:0,max:0,expected:'0 (verify in game separately)'},
 {id:'cameraLeaks',label:'Camera release failures',min:0,max:0,expected:'0'}
]);
export const measurementLimits=Object.freeze({widthMm:[1,2000],driftMm:[0,2000],minutes:[0,1440],positionJitterMm:[0,2000],rotationJitterDeg:[0,180],acquisitionSeconds:[0,300],recoverySeconds:[0,300],sustainedFps:[0,240],progressLosses:[0,100],cameraLeaks:[0,100]});
export function physicalAcceptance(measurements,observations=[]){
 const checks=physicalTargets.map(({id,label,min,max,expected})=>{const value=measurements[id];return {id,label,expected,value:Number.isFinite(value)?value:null,outcome:!Number.isFinite(value)?'not tested':value>=min&&value<=max?'pass':'fail'};});
 const all=[...checks,...observations].map(c=>c.outcome);
 return {checks,status:all.includes('fail')?'fail':all.every(c=>c==='pass')?'pass':'incomplete',note:'Proposed screening targets for this physical test, not automatic device certification.'};
}
