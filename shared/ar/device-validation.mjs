import {physicalAcceptance,measurementLimits} from './acceptance.mjs';
// Local, explicitly human-observed physical checks. No automatic certification.
export const validationVariants=['native','tinyvio','tinyvio-sync','tinyvio-calibrated','mindar','marker'];
export const physicalChecks=[
 ['permissions','Permissions and startup','Allow camera/motion access. Verify the rear camera appears and startup does not hang.'],
 ['placement','Placement','Lay a ruler on a textured table. Place the board (or scan the printed target). Check that it sits on the surface.'],
 ['scale','Physical scale','Compare across the five tiles with a ruler. The tile pitch is 40 mm and the full board is 197 mm across. Enter the observed width in mm.'],
 ['stationary','Stationary drift','Hold the phone still for 30 seconds. Compare the board against a stationary reference mark on the table. Enter the largest observed offset in mm.'],
 ['movement','Movement and return','Move slowly around the board, then return to the starting point. Check that it remains aligned and tap a tile.'],
 ['loss','Loss and reacquisition','Cover the camera briefly. Confirm content/input stop while tracking is lost; uncover and verify alignment before confirming.'],
 ['marker','Marker behavior','For image tracking: cover/uncover the target. For hybrid: lock scale by moving sideways, leave the marker briefly, then return. Verify that expired tracking is blocked.'],
 ['orientation','Orientation and interruption','Rotate the phone, background the tab, then return. Check for a clear restart/confirmation requirement and no invalid interaction.'],
 ['repeat','Repeated startup and denial','Exit AR, then start and exit three times. If possible, deny permission once, then grant it. Verify the camera stops and the UI remains usable.'],
 ['endurance','Endurance','Run for at least 10 minutes, moving occasionally. Note heat, visible stutter, unexpected interruptions or crashes. Enter duration in minutes.']
];
export const applicableChecks=variant=>physicalChecks.filter(([id])=>id!=='marker'||['mindar','marker'].includes(variant));
const labels=new Set(['pass','fail','skipped']);
const finite=(x,min=0,max=1e12)=>typeof x==='number'&&Number.isFinite(x)&&x>=min&&x<=max?x:null;
export function sanitizeLabReport(r){
 if(!r||r.schema!==1||!['native','tinyvio','mindar','marker'].includes(r.provider)||!r.capabilities||finite(r.frames)===null||finite(r.durationMs)===null)throw Error('Not an AR Tracking Lab diagnostic report.');
 const nums=['durationMs','frames','trackedFrames','trackingPercent','firstTrackingMs','trackingAcquisitionMs','recoveryMaxMs','losses','recoveries','renderFps','frameP95Ms','maxPlanes','placementFrames','motionEvents','orientationEvents','taps'];
 const sample=r.lastSample??{},caps=r.capabilities,t=sample.timing??{},m=sample.marker??{},timing={};
 const processing=p=>p?Object.fromEntries(['calls','windowSamples','p50Ms','p95Ms','maxMs','budgetMs','overBudget'].map(k=>[k,finite(p[k])])):null;
 for(const key of ['processed','observed','busy','duplicates','clockRejected','engineRejected','lateMotion','frameAgeMs','motionAgeMs'])timing[key]=finite(t[key]);
 return {schema:1,provider:r.provider,...Object.fromEntries(nums.map(k=>[k,finite(r[k])])),capabilities:Object.fromEntries(['secure','camera','motion','motionPermission','orientation','webXR','wasm','videoFrame','worker','webgl2'].map(k=>[k,!!caps[k]])),userAgent:String(caps.userAgent??'').slice(0,300),
  lastSample:{tracking:['tracking','searching','restart required','starting'].includes(sample.tracking)?sample.tracking:null,metric:!!sample.metric,calibrationSource:['estimated','local profile','profile mismatch'].includes(sample.calibrationSource)?sample.calibrationSource:null,videoSize:Array.isArray(sample.videoSize)&&sample.videoSize.length===2?sample.videoSize.map(v=>finite(v,1,16384)):null,
  cameraFreshness:sample.cameraFreshness?{fresh:!!sample.cameraFreshness.fresh,sequence:finite(sample.cameraFreshness.sequence),generation:finite(sample.cameraFreshness.generation),ageMs:finite(sample.cameraFreshness.ageMs),scheduler:['video callback','video frame counter'].includes(sample.cameraFreshness.scheduler)?sample.cameraFreshness.scheduler:null}:null,imageTracking:sample.imageTracking?{recoveries:finite(sample.imageTracking.recoveries),dropped:finite(sample.imageTracking.dropped),processing:processing(sample.imageTracking.processing)}:null,timing:sample.timing?{...timing,processing:processing(t.processing)}:null,marker:sample.marker?{state:['marker','bridged','searching'].includes(m.state)?m.state:null,scale:finite(m.scale),pairs:finite(m.pairs),fitError:finite(m.fitError),recoveries:finite(m.recoveries),detectionMs:finite(m.detectionMs),processing:processing(m.processing),widthMeters:finite(m.widthMeters)}:null},errorCount:Array.isArray(r.errors)?r.errors.length:0,errors:Array.isArray(r.errors)?r.errors.slice(0,20).map(e=>String(e).slice(0,500)):[]};
}
export class PhysicalValidation{
 constructor(variant){if(!validationVariants.includes(variant))throw Error('Unknown provider');this.variant=variant;this.results={};this.reports=[];this.measurements={};}
 record(id,outcome,notes=''){if(!applicableChecks(this.variant).some(c=>c[0]===id)||!labels.has(outcome))throw Error('Invalid observation');this.results[id]={outcome,notes:String(notes).slice(0,1000)};}
 measure(id,value){const limits=measurementLimits;if(!limits[id])throw Error('Unknown measurement');if(value===''||value===null){delete this.measurements[id];return;}const n=finite(Number(value),...limits[id]);if(n===null)throw Error('Measurement out of range');this.measurements[id]=n;}
 addReport(raw){
  if(this.reports.length>=12)throw Error('Maximum 12 reports per comparison. Export before adding more.');
  const report=sanitizeLabReport(raw),expected=this.variant.startsWith('tinyvio')?'tinyvio':this.variant;
  if(report.provider!==expected)throw Error('Diagnostic provider does not match selected test mode.');
  if(this.variant==='tinyvio-sync'&&(!report.lastSample.timing||report.lastSample.calibrationSource==='local profile'))throw Error('Report does not show synchronized timing.');
  if(this.variant==='tinyvio-calibrated'&&(report.lastSample.calibrationSource!=='local profile'||report.lastSample.timing))throw Error('Report does not show an applied calibration profile.');
  if(this.variant==='tinyvio'&&(report.lastSample.timing||report.lastSample.calibrationSource==='local profile'))throw Error('Choose synchronized or calibrated mode for this report.');
  this.reports.push(report);
 }
 snapshot(){
  const checks=applicableChecks(this.variant).map(([id,title])=>({id,title,...(this.results[id]??{outcome:'not tested',notes:''})}));
  return {schema:'ar-physical-validation-1',variant:this.variant,observations:checks,measurements:{...this.measurements},acceptance:physicalAcceptance(this.measurements,checks),diagnostics:this.reports.map(r=>structuredClone(r)),completed:checks.filter(c=>c.outcome!=='not tested').length,total:checks.length,assessment:'Human observations and browser telemetry only; no automatic certification. Skipped or missing results are not passes.'};
 }
}
