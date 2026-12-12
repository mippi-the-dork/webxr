import {nearestVisual} from './render-performance.mjs';
// Visual-only weather and lighting. No simulation RNG or collision changes.
export const nightThemes={'dead-end':{fog:0x1b202a,rain:1.3,light:0x8799b6},'scrap-city':{fog:0x28201e,rain:1,light:0xbba08c},terminal:{fog:0x202b39,rain:1.25,light:0x91b2df},gridlock:{fog:0x29282e,rain:.9,light:0xa7a1b7},training:{fog:0x303238,rain:.35,light:0xb8c0ce},final:{fog:0x251b24,rain:1.6,light:0xc1a0ab}};
export function nightTheme(id){return nightThemes[id]||nightThemes['dead-end']}
export function stormFlash(t){const phase=((t%19)+19)%19;return phase<.12?Math.sin(phase/.12*Math.PI)*.32:phase>.21&&phase<.31?Math.sin((phase-.21)/.1*Math.PI)*.18:0}
export function rainLine(i,t,w,h){const mod=(x,n)=>((x%n)+n)%n;return {x:mod(i*137.37+t*110,w+40)-20,y:mod(i*71.29+t*610,h+60)-30,length:12+i%13}}
export function nearbyLights(s,max=12){return [s.p,...nearestVisual(s.enemies,s.p,Math.max(1,max-1),e=>e.hp>0).slice(0,Math.max(0,max-1))]}

// Ground mist is cosmetic, deterministic and independent of simulation RNG.
export const FOG_CAP=48;
const fogDensity={'dead-end':.78,'scrap-city':.72,terminal:.8,gridlock:.9,training:.4,final:1};
export function groundMist(stage,time,px,pz){const density=fogDensity[stage]??.78,out=[];for(let i=0;i<FOG_CAP;i++){const a=i*2.399963,phase=time*(.065+(i%5)*.009)+i*.37,r=6+((i*17)%43),x=px+Math.cos(a+phase*.2)*r+Math.sin(phase)*3,z=pz+Math.sin(a+phase*.2)*r+Math.cos(phase*.8)*2;const distance=Math.hypot(x-px,z-pz),fade=Math.min(1,Math.max(0,(distance-9)/12))*Math.min(1,Math.max(0,(48-distance)/8));out.push({x,z,y:.12+(i%3)*.10,w:9+i%7,l:3+i%4,yaw:a+phase*.08,alpha:density*fade*(.65+.35*Math.sin(phase+i)),color:0x87909f})}return out}
export function mistPixels(size=64){const data=new Uint8Array(size*size*4);for(let y=0;y<size;y++)for(let x=0;x<size;x++){const u=(x+.5)/size*2-1,v=(y+.5)/size*2-1,r=Math.hypot(u,v),edge=Math.max(0,1-r*r),noise=.72+.13*Math.sin(u*8+v*5)+.10*Math.cos(v*13-u*4);const i=(y*size+x)*4;data[i]=data[i+1]=data[i+2]=255;data[i+3]=Math.round(255*edge*edge*noise)}return data}
