import {radiusAt} from './track.mjs';
// Deterministic visual-only scenery. No collision, rewards or simulation RNG.
const themes={
'dead-end':{height:1,industrial:0,trees:1,seed:13,colors:[0xc5ab8a,0xb89173,0xa6a6a0,0xc2b79d]},
'scrap-city':{height:.8,industrial:1,trees:.55,seed:29,colors:[0x9d7961,0xa5a49a,0x786c60,0xb7a080]},
terminal:{height:.85,industrial:.7,trees:.6,seed:47,colors:[0x8fa8b1,0xa3b3b8,0x7d8993,0xc4b9a4]},
gridlock:{height:1.65,industrial:.15,trees:.7,seed:61,colors:[0x8b8996,0xa49a90,0xb9ad9c,0x78868c]},
training:{height:.65,industrial:0,trees:1.35,seed:73,colors:[0xc6b28b,0xc4a48b,0xa9b49a,0xd0c4aa]},
final:{height:1.4,industrial:.7,trees:.45,seed:89,colors:[0x936e5e,0x777579,0xa09589,0x82766b]}};
export function scenery(id){const t=themes[id]||themes['dead-end'];let seed=t.seed;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};const buildings=[],trees=[],lamps=[],benches=[];for(let i=0;i<96;i++){const angle=(i+.5)*Math.PI*2/96,industrial=rng()<t.industrial,height=(3.8+rng()*5.5)*t.height*(industrial?.8:1),width=4.8+rng()*1.8,depth=5+rng()*3;buildings.push({angle,radius:123+depth/2,height,width,depth,industrial,color:t.colors[Math.floor(rng()*t.colors.length)],floors:Math.max(1,Math.min(5,Math.floor(height/2.1))),roof:rng()<.55?'equipment':'parapet'});if(i%3===0)lamps.push({angle,radius:120.2});if(i%8===0)benches.push({angle,radius:79.8});}
for(let i=0;i<Math.round(70*t.trees);i++){const angle=(i+rng()*.5)*Math.PI*2/Math.round(70*t.trees);trees.push({angle,radius:74+rng()*4,height:1.8+rng()*2.3,width:1+rng()*1.2,color:[0x557849,0x6f8c4e,0x8a9b58][Math.floor(rng()*3)]})}return {buildings,trees,lamps,benches}}
export function radialPoint(angle,radius,tangent=0){radius=radiusAt(angle,radius);return {x:Math.cos(angle)*radius-Math.sin(angle)*tangent,z:Math.sin(angle)*radius+Math.cos(angle)*tangent}}
