// Slow, bounded diorama motion, independent of production.
export function titleCameraPose(clock,reduced=false){
 const t=reduced?0:clock;
 return {angle:.48+.085*Math.sin(t*.105),height:18.4+.55*Math.sin(t*.075),radius:18,margin:1.12+.025*(1-Math.cos(t*.105))};
}
export function titleCameraFrame(bounds,aspect,margin=1.12){
 const {minX,maxX,minY,maxY}=bounds;
 const span=Math.max(maxY-minY,(maxX-minX)/Math.max(.01,aspect))*margin;
 const x=(minX+maxX)/2,y=(minY+maxY)/2;
 return {left:x-span*aspect/2,right:x+span*aspect/2,top:y+span/2,bottom:y-span/2};
}
