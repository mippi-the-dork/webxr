// Attempt presentation only. The last result remains available until the next attempt.
export const emptyReport=()=>({event:null,mode:'hidden',remaining:0,pinned:false});
export const newReport=(event,remaining)=>({event,mode:'expanded',remaining,pinned:false});
export function collapseReport(report){return report.event?{...report,mode:'collapsed'}:report;}
export function reopenReport(report){return report.event?{...report,mode:'expanded',pinned:true}:report;}
export function tickReport(report,dt){
 if(report.remaining<=0)return report;
 const remaining=Math.max(0,report.remaining-dt);
 return {...report,remaining,mode:remaining===0&&!report.pinned?'collapsed':report.mode};
}
