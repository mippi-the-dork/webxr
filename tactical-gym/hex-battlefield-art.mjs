import {terrainPigment,tintPigment} from './hex-diorama.mjs?v=hex-99';
// Shared terrain art direction. No gameplay state is changed.
export function battlefieldPalette(tile,index=0){
 const heights=[0xa48269,0x93a18a,0x83b18d,0xb4c8a1,0xe4d9bc],h=Math.max(-2,Math.min(2,tile.h)),base=tile.wall?0x728583:tile.surface==='mud'?0xb88b65:tile.surface==='water'?0x438f9f:heights[h+2];
 return {cap:tile.wall||tile.surface==='water'?base:tintPigment(base,terrainPigment(index)),side:tile.wall?0x566664:h<0?0x65766a:h>0?0x75866b:0x607e6d,edge:tile.surface==='water'?0x8bc2c7:tile.surface==='mud'?0x795d46:0x4c6b60,texture:tile.wall?'stone':tile.surface==='water'?'water':tile.surface==='mud'?'mud':h===2?'stone':'grass',variant:index%3};
}
export function boardFraming(width,height,hudHeight,topHeight=0){const usable=Math.max(height*.42,height-hudHeight-topHeight),center=(topHeight+usable/2)/height;return {offset:Math.max(-.08,Math.min(.28,.5-center)),scale:Math.max(.78,Math.min(1,usable/(height*.70)))};}
export const targetingInk={tile:0x6ec5ff,enemy:0xffae74,unit:0xffae74,terrain:0xd7b1ff,ally:0x8be0b1};
