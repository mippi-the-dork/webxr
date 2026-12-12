// Board-wide cosmetic composition, independent of occupancy and targeting.
export function dioramaFootprint(points){const radius=Math.max(.62,...points.map(([x,z])=>Math.hypot(x,z)+.64));return {radius:radius*1.035+.48,shadowRadius:radius*1.15+.48,depth:.16,trim:.045};}
export function terrainPigment(index){const v=((Math.imul(index+1,1664525)+1013904223)>>>0)%5;return 1+(v-2)*.022;}
export function tintPigment(color,factor){return [16,8,0].reduce((n,shift)=>n+ (Math.max(0,Math.min(255,Math.round(((color>>shift)&255)*factor)))<<shift),0);}

// Low-profile peripheral props, never part of the playable board.
export function tabletopProps(points,radius){const out=[];for(let i=0;i<12;i++){const a=(i+.5)*Math.PI/6,x=Math.cos(a)*(radius-.25),z=Math.sin(a)*(radius-.25);if(points.every(([px,pz])=>Math.hypot(px-x,pz-z)>.9))out.push({x,z,kind:i%3===0?'obelisk':i%3===1?'crystal':'ruin',angle:a});}return out.slice(0,8);}
