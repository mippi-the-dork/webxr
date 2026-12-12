import {trackPoint,normal} from './track.mjs';
// Deterministic visual-only scenery. No collision, rewards or simulation RNG.
const themes={
'dead-end':{height:1,industrial:0,trees:1,seed:13,colors:[0x625951,0x51494a,0x52545b,0x69615b]},
'scrap-city':{height:.8,industrial:1,trees:.55,seed:29,colors:[0x674a3b,0x4e4845,0x52413c,0x63534b]},
terminal:{height:.85,industrial:.7,trees:.6,seed:47,colors:[0x485766,0x56616c,0x3f4957,0x5f5d60]},
gridlock:{height:1.65,industrial:.15,trees:.7,seed:61,colors:[0x514d5d,0x585151,0x625955,0x424952]},
training:{height:.65,industrial:0,trees:1.35,seed:73,colors:[0x655b50,0x60504a,0x55565a,0x6c6560]},
final:{height:1.4,industrial:.7,trees:.45,seed:89,colors:[0x623a36,0x45414a,0x5b4745,0x50413c]}};
export function scenery(id){const t=themes[id]||themes['dead-end'];let seed=t.seed;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};const buildings=[],trees=[],lamps=[],benches=[];for(let i=0;i<96;i++){const angle=(i+.5)*Math.PI*2/96,industrial=rng()<t.industrial,height=(3.8+rng()*5.5)*t.height*(industrial?.8:1),width=4.8+rng()*1.8,depth=5+rng()*3;buildings.push({angle,radius:123+depth/2,height,width,depth,industrial,color:t.colors[Math.floor(rng()*t.colors.length)],floors:Math.max(1,Math.min(5,Math.floor(height/2.1))),roof:rng()<.55?'equipment':'parapet'});if(i%3===0)lamps.push({angle,radius:120.2});if(i%8===0)benches.push({angle,radius:79.8});}
for(let i=0;i<Math.round(70*t.trees);i++){const angle=(i+rng()*.5)*Math.PI*2/Math.round(70*t.trees);trees.push({angle,radius:74+rng()*4,height:1.8+rng()*2.3,width:1+rng()*1.2,color:[0x403b38,0x514740,0x625449][Math.floor(rng()*3)]})}return {buildings,trees,lamps,benches}}
export function radialPoint(angle,radius,tangent=0){const p=trackPoint(angle,radius),n=normal(angle);return {x:p.x-n.z*tangent,z:p.z+n.x*tangent}}
