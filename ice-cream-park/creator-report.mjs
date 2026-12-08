// Creator-only local feedback. Reports never enter shared links, campaign saves,
// or the verification proof. A failed report is not a passing proof.
import {loadLibrary,storeLibrary,proofLayout} from './creative-core.mjs?v=20261208-36';
import {encodeLevel,validateLevel} from './level-codec.mjs?v=20261208-25';
import {coneSpec,orderFor,machineCost,cartCount,mastery} from './sim.mjs?v=20261208-25';
const REASONS=new Set(['clash','capped','bird','log','empty']);
export function playtestReport(g){
 if(!g?.customLevel||!['complete','won','failed'].includes(g.phase)||g.testOrder)return null;
 const w=orderFor(g),results=new Map(g.results.map(r=>[r.id,r]));
 const cones=Array.from({length:w.count},(_,id)=>{
  const r=results.get(id),expected=coneSpec(w,id,g.routeChoice).recipe,reasons={};
  for(const h of r?.history||[])if(REASONS.has(h.reason))reasons[h.reason]=(reasons[h.reason]||0)+1;
  return {id,state:r?(r.ok?'accepted':'rejected'):'unserved',expected:[...(r?.expected||expected)],actual:r?[...r.stack]:null,reasons};
 });
 return {passed:g.phase!=='failed',correct:g.correct,total:w.count,required:w.required??w.count,peakCost:g.peakCost??machineCost(g),peakCarts:g.peakCarts??cartCount(g),mastery:mastery(g),layout:proofLayout(g),cones};
}
export function saveCreatorReport(storage,id,code,g){
 const all=loadLibrary(storage),draft=all.find(d=>d.id===id),report=playtestReport(g);
 if(!draft||!report||!Number.isInteger(g.wave))return false;
 try{const current=validateLevel(draft.park);if(encodeLevel(current)!==code||encodeLevel(g.customLevel)!==code||g.wave<0||g.wave>=current.orders.length)return false;}catch{return false;}
 if(draft.reportCode!==code||!Array.isArray(draft.reports)){draft.reportCode=code;draft.reports=[];}
 draft.reports[g.wave]=report;return storeLibrary(storage,all);
}
export function creatorReport(draft,code,index){
 if(draft.reportCode!==code)return null;
 const r=draft.reports?.[index];return r&&Array.isArray(r.cones)&&r.cones.length<=12?r:null;
}
