// Camera framing only. Preserve the complete HUD-safe projected board.
export function cameraFitDistance(points,target,dir,right,up,halfX,halfY){
 let distance=5;
 const dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z;
 for(const point of points){const p={x:point.x-target.x,y:point.y-target.y,z:point.z-target.z};distance=Math.max(distance,dot(p,dir)+Math.max(Math.abs(dot(p,right))/Math.max(.001,halfX),Math.abs(dot(p,up))/Math.max(.001,halfY)));}
 return distance*1.025;
}
export function cameraDistanceLimits(fitted,boardWidth,boardHeight){
 const span=Math.max(boardWidth,boardHeight,1);
 return {min:Math.min(fitted*.65,Math.max(3.5,span*.32)),max:Math.max(fitted*2.2,span*3,12)};
}
export function cameraDirection(portrait,compact){
 // Higher viewing angle reduces stand/tree occlusion on shallow displays.
 return {x:portrait?.12:compact?.08:.42,y:compact?.88:portrait?1.45:1.38,z:1};
}
