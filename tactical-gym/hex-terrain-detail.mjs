// Decorative geometry remains within the existing tile footprint.
export function terrainDetails(tile,index){const seed=(Math.imul(index+1,1664525)+1013904223)>>>0;return {layers:Math.max(0,Math.min(3,tile.h+1)),decoration:tile.wall||tile.surface==='water'||tile.surface==='mud'?null:seed%5===0?'stones':seed%5===1?'grass':null,angle:(seed%360)*Math.PI/180};}
export function cliffStrata(tile){return Array.from({length:terrainDetails(tile,0).layers},(_,i)=>({fraction:(i+1)/(terrainDetails(tile,0).layers+1),color:i%2?0x69796a:0x84907a}));}
