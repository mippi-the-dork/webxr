// Board-wide cosmetic composition, independent of occupancy and targeting.
export function dioramaFootprint(points){const radius=Math.max(.62,...points.map(([x,z])=>Math.hypot(x,z)+.64));return {radius:radius*1.035,shadowRadius:radius*1.15,depth:.16,trim:.045};}
export function terrainPigment(index){const v=((Math.imul(index+1,1664525)+1013904223)>>>0)%5;return 1+(v-2)*.022;}
export function tintPigment(color,factor){return [16,8,0].reduce((n,shift)=>n+ (Math.max(0,Math.min(255,Math.round(((color>>shift)&255)*factor)))<<shift),0);}
