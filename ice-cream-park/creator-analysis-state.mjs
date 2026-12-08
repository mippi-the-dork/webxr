// Retain confirmed analysis only for the exact authored draft, not a changed
// park or a previous order definition. Counts from different runs overlap.
export function restoreAnalysis(draft,code){
 return draft.analysisCode===code&&Array.isArray(draft.analysisResults)?structuredClone(draft.analysisResults):[];
}
export function retainAnalysis(draft,code,index,result){
 const results=restoreAnalysis(draft,code),prev=results[index];
 if(prev&&prev.countCap===result.countCap&&prev.masteryCap===result.masteryCap){
  const passingDone=!!(prev.exact||prev.passingDone||result.exact||result.passingDone),masteryDone=!!(prev.exact||prev.masteryDone||result.exact||result.masteryDone);
  result={...result,passing:Math.max(prev.passing,result.passing),mastery:Math.max(prev.mastery,result.mastery),passingDone,masteryDone,exact:passingDone&&masteryDone,examples:{passing:result.examples?.passing??prev.examples?.passing??null,mastery:result.examples?.mastery??prev.examples?.mastery??null}};
 }
 results[index]={...result,finished:true};
 draft.analysisCode=code;draft.analysisResults=results;
 return results[index];
}
