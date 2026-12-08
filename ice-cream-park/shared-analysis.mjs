// Link metadata is creator-reported, not a substitute for replay verification.
export const PASS_CAP=100000, MASTERY_CAP=1000;
export function sanitizeAnalysis(rows,length){
 if(!Array.isArray(rows)||rows.length!==length)return null;
 const result=rows.map(r=>{
  if(!Array.isArray(r)||r.length!==4)return null;
  const [p,m,pDone,mDone]=r;
  if(!Number.isInteger(p)||p<0||p>PASS_CAP+1||!Number.isInteger(m)||m<0||m>MASTERY_CAP+1||m>p||![0,1].includes(pDone)||![0,1].includes(mDone))return null;
  return [p,m,p===PASS_CAP+1?1:pDone,m===MASTERY_CAP+1?1:mDone];
 });
 return result.some(Boolean)?result:null;
}
export function summaryForDraft(draft,code,length){
 if(draft.analysisCode!==code)return null;
 return sanitizeAnalysis(Array.from({length},(_,i)=>{
  const r=draft.analysisResults?.[i];
  return r&&r.countCap===PASS_CAP&&r.masteryCap===MASTERY_CAP?[r.passing,r.mastery,Number(!!(r.exact||r.passingDone)),Number(!!(r.exact||r.masteryDone))]:null;
 }),length);
}
export function sharedCountLabel(value,cap,done){
 if(value>cap)return cap.toLocaleString('en-US')+'+';
 return (done?'':'≥')+value.toLocaleString('en-US');
}
