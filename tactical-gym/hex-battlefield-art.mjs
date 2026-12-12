import {terrainPigment,tintPigment,tabletopTheme} from './hex-diorama.mjs?v=hex-127';
// Shared terrain art direction. No gameplay state is changed.
const environments={
 highland:{grass:0x80a77a,stone:0x82917e,mud:0xb88b65,water:0x438f9f,wall:0x728583,key:0xffdfb8,fill:0xb9d9ed},
 wetland:{grass:0x679c75,stone:0x728c81,mud:0xa67c55,water:0x398f9e,wall:0x778c8a,key:0xe8f1d8,fill:0xa8d9e6},
 ruins:{grass:0x9ca678,stone:0xaaa18b,mud:0xb78b63,water:0x468b99,wall:0x898d85,key:0xffe4c2,fill:0xc4d7e2},
 crystal:{grass:0x819a80,stone:0x928ca6,mud:0xb28b70,water:0x4984a8,wall:0x85879e,key:0xf0dcff,fill:0xb5c9ff},
 fortress:{grass:0x849979,stone:0x8b969d,mud:0xb38a61,water:0x478d9e,wall:0x77858e,key:0xf3e8d5,fill:0xb6cde2}
};
export function environmentPalette(id){return environments[tabletopTheme(id).key];}
export function blendColor(a,b,t){return [16,8,0].reduce((n,k)=>n+(Math.round(((a>>k)&255)*(1-t)+((b>>k)&255)*t)<<k),0);}
export function battlefieldPalette(tile,index=0,encounter=null){
 const heights=[0xa48269,0x93a18a,0x83b18d,0xb4c8a1,0xe4d9bc],h=Math.max(-2,Math.min(2,tile.h)),base=tile.wall?0x728583:tile.surface==='mud'?0xb88b65:tile.surface==='water'?0x438f9f:heights[h+2];
 const env=encounter===null?null:environmentPalette(encounter),themeColor=env?(tile.wall?env.wall:tile.surface==='mud'?env.mud:tile.surface==='water'?env.water:env.grass):base;
 const themed=blendColor(base,themeColor,tile.wall||tile.surface!=='grass'?.48:.30);
 // Height cues survive surface conversions: use subtle value steps on mud
 // and water rather than changing their recognizable hue families.
 const surfaceStep=[.88,.94,1,1.06,1.12][h+2];
 const cap=tile.wall?themed:tile.surface==='water'?tintPigment(themed,surfaceStep):tile.surface==='mud'?tintPigment(themed,surfaceStep*terrainPigment(index)):tintPigment(themed,terrainPigment(index));
 const sideBase=tile.wall?0x566664:[0x57655c,0x627367,0x607e6d,0x75866b,0x899578][h+2];
 const side=blendColor(sideBase,env?.stone??sideBase,env?.stone!==undefined?.26:0);
 const edgeBase=tile.surface==='water'?0x8bc2c7:tile.surface==='mud'?0x795d46:tile.wall?0x52656a:0x4c6b60;
 const edge=tintPigment(edgeBase,[.84,.92,1,1.09,1.18][h+2]);
 return {cap,side,edge,texture:tile.wall?'stone':tile.surface==='water'?'water':tile.surface==='mud'?'mud':h===2?'stone':'grass',variant:index%3};
}
export function boardFraming(width,height,hudHeight,topHeight=0){const usable=Math.max(height*.42,height-hudHeight-topHeight),center=(topHeight+usable/2)/height;return {offset:Math.max(-.08,Math.min(.28,.5-center)),scale:Math.max(.78,Math.min(1,usable/(height*.70)))};}
export const targetingInk={tile:0x6ec5ff,enemy:0xffae74,unit:0xffae74,terrain:0xd7b1ff,ally:0x8be0b1};
