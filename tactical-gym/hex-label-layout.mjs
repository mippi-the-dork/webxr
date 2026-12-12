// Deterministic screen-space placement, independent of DOM and renderer.
export function placeLabels(items,width,height,gap=4){
 const placed=[],result={};const overlaps=(a,b)=>a.x<b.x+b.w+gap&&a.x+a.w+gap>b.x&&a.y<b.y+b.h+gap&&a.y+a.h+gap>b.y;
 for(const item of [...items].sort((a,b)=>b.priority-a.priority||a.y-b.y||a.id.localeCompare(b.id))){
  const w=Math.min(item.w,width),h=item.h,clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));let choice=null;
  for(const dy of [0,-h-gap,h+gap,-2*(h+gap),2*(h+gap)]){for(const dx of [0,-w*.55,w*.55,-w,w]){const r={x:clamp(item.x-w/2+dx,0,width-w),y:clamp(item.y-h+dy,0,Math.max(0,height-h)),w,h};if(!placed.some(p=>overlaps(r,p))){choice=r;break;}}if(choice)break;}
  if(choice){placed.push(choice);result[item.id]={x:choice.x+w/2,y:choice.y+h,hidden:false};}else result[item.id]={x:item.x,y:item.y,hidden:true};
 }return result;
}
export function shouldRenderPulse(now,last,visible,animating,preview,coarse=false){return visible&&!animating&&!preview&&now-last>=1000/(coarse?18:24);}
