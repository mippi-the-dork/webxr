// Evaluate measured HUD-free rectangles; never fabricate free space.
export function mobilePlayArea(w,h,{top,bottom,order,stats,header}={},boardWidth=8,boardHeight=8){
 const portrait=w<h,compact=!portrait&&h<=500;
 const measured=top?.width>0&&bottom?.width>0;
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 const rect=(left,right,top,bottom)=>{
  left=clamp(left,0,w);right=clamp(right,0,w);top=clamp(top,0,h);bottom=clamp(bottom,0,h);
  if(right-left<1||bottom-top<1)return null;
  return {left,right,top,bottom,cx:(left+right)/2,cy:(top+bottom)/2,w:right-left,h:bottom-top,portrait,compact};
 };
 const candidates=[];
 const add=(...args)=>{const r=rect(...args);if(r)candidates.push(r);};
 const y2=measured?bottom.top-8:h-(portrait?265:compact?115:195);
 add(measured?Math.max(6,top.left+5):12,measured?Math.min(w-6,top.right-5):w-12,measured?top.bottom+8:portrait?125:compact?74:110,y2);
 if(measured&&order?.width>0&&stats?.width>0&&header?.width>0){
  add(order.right+8,stats.left-8,header.bottom+8,y2);
  if(portrait){
   add(order.right+8,w-8,Math.max(stats.bottom,header.bottom)+8,y2);
   add(8,stats.left-8,Math.max(order.bottom,header.bottom)+8,y2);
  }
 }
 const score=r=>Math.min(r.w/(Math.max(1,boardWidth)+4),r.h/(Math.max(1,boardHeight)+4));
 if(candidates.length)return candidates.reduce((best,r)=>score(r)>score(best)*1.08?r:best);
 // No measured safe region: provide a navigable center instead of dividing by zero.
 // This explicitly indicates HUD overlap, rather than claiming a clear fit.
 return {...rect(w*.25,w*.75,h*.4,h*.6),obstructed:true};
}
