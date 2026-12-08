// Developer-only instrumentation. Nothing here predicts a player's layout.
import {WAVES,fresh,freshBonus,build,sell,upgrade,start,step,next,orderFor,mastery,boardFor,cartCount,machineCost} from './sim.mjs?v=20261208-25';
import {BONUS_ORDER_COUNT,bonusLevelIndex,bonusOrderIndex,isBonusWave} from './bonus-orders.mjs';
import {loadProgress,saveProgress,record,checkpoint,resume,canSelectOrder} from './progression.mjs?v=20261208-25';
import {debugProgressSummary,presetDetails,makeDebugProgress} from './debug-progress.mjs?v=20261208-persist1';
export const DEBUG_RATES=[1,2,4,8,16];
export const debugRate=n=>DEBUG_RATES.includes(n)?n:1;
export function referenceGame(wave,plans,g=null){
 if(!Number.isInteger(wave)||wave<0||wave>=WAVES.length+BONUS_ORDER_COUNT)throw RangeError('Invalid reference order');
 const bonus=isBonusWave(wave),layout=bonus?plans.bonus[wave-WAVES.length]:plans.campaign[wave];
 if(!Array.isArray(layout))throw Error('Missing verified layout for order '+wave);
 if(!g){g=bonus?freshBonus(bonusLevelIndex(wave),bonusOrderIndex(wave)):fresh(Math.floor(wave/5));g.wave=wave;if(!bonus)g.credits+=wave%5;}
 if(g.wave!==wave||g.phase!=='plan')throw Error('Reference requires a planning state');
 for(let i=0;i<g.machines.length;i++)if(g.machines[i]&&!g.machines[i].fixed&&!sell(g,i))throw Error('Cannot clear reference layout');
 // Campaign proofs were certified with construction followed by upgrades.
 for(const m of layout)if(!build(g,m.id,m.type,bonus?m.pattern:'area'))throw Error('Invalid reference placement: '+wave+' / '+m.id);
 if(!bonus){step(g,9);for(const m of layout)if(m.pattern!=='area'&&!upgrade(g,m.id,m.pattern))throw Error('Invalid reference upgrade: '+wave+' / '+m.id);}
 return g;
}
export async function loadReferencePlans(fetcher=fetch){
 const read=async path=>{const r=await fetcher(new URL(path,import.meta.url));if(!r.ok)throw Error('Reference data unavailable ('+r.status+')');return r.json();};
 const [campaign,bonus]=await Promise.all([read('./tests/solutions.json'),read('./tests/bonus-solutions.json')]);return {campaign,bonus};
}
export function runReference(g,dt=1/60){
 if(!start(g))throw Error('Cannot start reference');
 for(let i=0;i<Math.ceil(600/dt)&&g.phase==='run';i++)step(g,dt);
 if(g.phase==='run')throw Error('Reference timed out');
 return g;
}
// The final order in a persisted preset has a real board, results and cone history.
export function prepareProgressPreset(id,plans){
 const d=presetDetails(id);
 if(d.count<WAVES.length)return makeDebugProgress(id);
 const g=referenceGame(d.wave,plans);
 if(d.master)return makeDebugProgress(id,runReference(g,.25));
 // A late sale deliberately misses Steady (no changes during production) without
 // inventing a failed cone, stand cost, or result history. Verify it really passes.
 if(!start(g))throw Error('Cannot run preset reference');
 let lastRun=null;
 for(let i=0;i<2400&&g.phase==='run';i++){lastRun=structuredClone(g);step(g,.25);}
 if(g.phase!=='won'||!lastRun)throw Error('Preset reference did not finish');
 for(let i=0;i<lastRun.machines.length;i++){
  if(!lastRun.machines[i]||lastRun.machines[i].fixed)continue;
  const candidate=structuredClone(lastRun);
  if(!sell(candidate,i))continue;
  step(candidate,.25);
  if(candidate.phase==='won'&&candidate.correct===orderFor(candidate).count&&!mastery(candidate).steady)
   return makeDebugProgress(id,candidate);
 }
 throw Error('No passing non-mastery reference checkpoint');
}
// A sequential in-memory campaign, including save/reload and bonus gates.
export async function validateReferences(plans,{onProgress=()=>{},yieldControl=()=>Promise.resolve(),cancelled=()=>false,dt=.25}={}){
 const storage={value:null,getItem(){return this.value;},setItem(_k,v){this.value=v;}};
 let p=loadProgress(storage),g=fresh();const report={total:WAVES.length+BONUS_ORDER_COUNT,checked:0,failures:[],cones:0};
 for(let wave=0;wave<report.total;wave++){
  if(cancelled())return {...report,cancelled:true,progress:debugProgressSummary(p)};
  try{
   if(!canSelectOrder(p,wave))throw Error('Order not unlocked');
   g=runReference(referenceGame(wave,plans,wave<WAVES.length?g:null),dt);
   if(g.correct!==orderFor(g).count||g.failed||!Object.values(mastery(g)).every(Boolean))throw Error('Reference did not achieve full mastery');
   report.cones+=g.correct;record(p,g);checkpoint(p,g);
   if(!saveProgress(storage,p))throw Error('Save failed');
   p=loadProgress(storage);g=resume(p);
   if(!['complete','won'].includes(g.phase)||g.wave!==wave||!p.records[wave])throw Error('Checkpoint did not survive reload');
   if(wave<WAVES.length-1&&!next(g))throw Error('Cannot advance campaign');
  }catch(e){report.failures.push({wave,message:String(e.message||e)});break;}
  report.checked++;onProgress({...report});if(wave%4===3)await yieldControl();
 }
 return {...report,progress:debugProgressSummary(p)};
}
export function frameMonitor(limit=180){
 const samples=[];return {add(ms){if(Number.isFinite(ms)&&ms>0){samples.push(ms);if(samples.length>limit)samples.shift();}},clear(){samples.length=0;},stats(){if(!samples.length)return {frames:0,fps:null,averageMs:null,p95Ms:null};const ordered=[...samples].sort((a,b)=>a-b),avg=samples.reduce((a,b)=>a+b,0)/samples.length;return {frames:samples.length,fps:Math.round(1000/avg),averageMs:+avg.toFixed(1),p95Ms:+ordered[Math.ceil(ordered.length*.95)-1].toFixed(1)};}};
}
export function diagnosticSnapshot(g,{view='2D',rate=1,frames={},render=null,art=null,progress=null,validation=null}={}){
 return {schema:1,view,rate,frames,render:render?{calls:render.calls,triangles:render.triangles,points:render.points,lines:render.lines}:null,art:art?{mode:art.mode,loaded:art.loaded,fallback:art.fallback}:null,order:{wave:g.wave,phase:g.phase,pulse:g.pulse,seconds:+g.time.toFixed(2),tiles:boardFor(g).tiles.length,stands:cartCount(g),investment:machineCost(g),credits:g.credits,activeCones:g.carriers.length,correct:g.correct,failed:g.failed,runEdits:g.runEdits},progress:progress?debugProgressSummary(progress):null,validation};
}
