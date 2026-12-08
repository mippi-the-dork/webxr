// Board-relative compass markers. X increases east, Z increases south.
export const DIRECTIONS=Object.freeze([
 {key:'north',letter:'N',dx:0,dz:-1},
 {key:'east',letter:'E',dx:1,dz:0},
 {key:'south',letter:'S',dx:0,dz:1},
 {key:'west',letter:'W',dx:-1,dz:0}
]);
export const COMPASS_SIZE=1.52;
const radius=COMPASS_SIZE/2;
export function boardCompass(board,pavers=[]){
 const x=(board.minX+board.maxX)/2,z=(board.minZ+board.maxZ)/2;
 return DIRECTIONS.map(dir=>{
  const {dx,dz}=dir,span=dx?board.height:board.width;
  const edge=dx?board.width/2:board.height/2;
  // Prefer the middle of the edge, but stay clear of delivery/approach slabs.
  const shifts=[0];for(let i=1;i<=Math.floor(span/2);i++)shifts.push(i,-i);
  for(let extra=0;;extra++){
   for(const shift of shifts){
    const pos={...dir,x:x+dx*(edge+.95+extra)-dz*shift,z:z+dz*(edge+.95+extra)+dx*shift};
    if(!pavers.some(p=>Math.abs(p.x-pos.x)<radius+.5&&Math.abs(p.z-pos.z)<radius+.5))return pos;
   }
  }
 });
}
export function compassBounds(markers){
 return {minX:Math.min(...markers.map(p=>p.x-radius)),maxX:Math.max(...markers.map(p=>p.x+radius)),minZ:Math.min(...markers.map(p=>p.z-radius)),maxZ:Math.max(...markers.map(p=>p.z+radius))};
}
// Angle of an upward-pointing glyph in a Y-up screen coordinate system.
export const compassRotation=(dx,dy)=>Math.atan2(dy,dx)-Math.PI/2;
const ink='#70472e',cream='#fff5df';
export function paintCompassArrow(c){
 c.beginPath();c.moveTo(0,-.70);c.lineTo(.24,-.34);c.lineTo(0,-.41);c.lineTo(-.24,-.34);c.closePath();
 c.fillStyle=ink;c.fill();c.strokeStyle=cream;c.lineWidth=.045;c.lineJoin='round';c.stroke();
}
export function paintCompassLetter(c,letter){
 c.beginPath();c.arc(0,0,.39,0,Math.PI*2);c.fillStyle=cream;c.fill();c.strokeStyle='#9b704d';c.lineWidth=.032;c.stroke();
 c.save();c.scale(.01,.01);c.font='bold 57px system-ui, sans-serif';c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle=ink;const metrics=c.measureText(letter);c.fillText(letter,0,(metrics.actualBoundingBoxAscent-metrics.actualBoundingBoxDescent)/2);c.restore();
}
// On very small fallback boards, use a compact screen-sized label rather than
// shrinking the lettering to the size of a tile.
export function paintCompass2D(c,marker,pixelsPerTile=Infinity){
 c.save();c.translate(marker.x,marker.z);
 if(pixelsPerTile<18){
  c.scale(1/pixelsPerTile,1/pixelsPerTile);
  c.translate(marker.dx*Math.max(0,11-.95*pixelsPerTile),marker.dz*Math.max(0,7-.95*pixelsPerTile));
  c.beginPath();c.roundRect(-10,-6,20,12,3);c.fillStyle=cream;c.fill();c.strokeStyle='#9b704d';c.lineWidth=.7;c.stroke();
  c.font='bold 11px system-ui, sans-serif';c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle=ink;
  const m=c.measureText(marker.letter);c.fillText(marker.letter,marker.dx===-1?3:-3,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
  c.save();c.translate(marker.dx===-1?-5:5,0);c.rotate(Math.atan2(marker.dx,-marker.dz));c.beginPath();c.moveTo(0,-3);c.lineTo(2.5,2);c.lineTo(-2.5,2);c.closePath();c.fill();c.restore();
 }else{
  c.save();c.rotate(Math.atan2(marker.dx,-marker.dz));paintCompassArrow(c);c.restore();paintCompassLetter(c,marker.letter);
 }
 c.restore();
}
