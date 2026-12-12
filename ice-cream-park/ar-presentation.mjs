// Keep the placement preview and the placed park on exactly the same scale.
export function parkARScale(width,height,imageWidthMeters=null){
 return Number.isFinite(imageWidthMeters)&&imageWidthMeters>0?imageWidthMeters*1.5/Math.max(width,height):Math.min(.088,.98/width);
}
export function parkARFootprint(board,imageWidthMeters=null){
 const scale=parkARScale(board.width,board.height,imageWidthMeters);
 return {scale,width:(board.width+.12)*scale,height:(board.height+.12)*scale,x:(board.minX+board.maxX)*.5*scale,z:(board.minZ+board.maxZ)*.5*scale};
}
export function placementStatus(ready,image=false){
 return ready?'PARK FOOTPRINT READY · TAP TO PLACE':image?'POINT AT THE PRINTED IMAGE':'SCAN A FLAT SURFACE';
}
