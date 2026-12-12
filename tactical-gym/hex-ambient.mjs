// Low-amplitude deterministic water motion. No simulation state or RNG.
export function waterRipple(seconds,index){const p=seconds*.9+index*1.618;return {scale:1+.12*Math.sin(p),opacity:.18+.08*Math.cos(p),rotation:p*.12};}
export function ambientAllowed(visible,reduced,animating,previewing){return visible&&!reduced&&!animating&&!previewing;}

// Deterministic, restrained wind and lighting. Never change tile silhouette or occupancy.
export function vegetationPose(seconds,index){const phase=seconds*1.15+index*.71;return {lean:.035*Math.sin(phase)+.018*Math.sin(phase*1.7),roll:.024*Math.cos(phase*.82)};}
export function atmosphereProfile(tiles){const n=Math.max(1,tiles.length),water=tiles.filter(t=>t.surface==='water').length/n,mud=tiles.filter(t=>t.surface==='mud').length/n,high=tiles.filter(t=>t.h>0).length/n;return {water,mud,high,key:1-.07*water-.04*mud,fill:1+.18*water,ambient:1+.04*high};}
export function lightBreeze(seconds){return 1+.012*Math.sin(seconds*.43);}
