// The persistent detailed report is independent of the short-lived celebration.
export function resultReportVisibility(phase,collapsed=false){
 const available=['failed','complete','won'].includes(phase);
 return {panel:available&&!collapsed,button:available&&collapsed,outcome:phase==='failed'?'fail':'pass'};
}
