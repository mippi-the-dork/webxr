import {trackPoint} from './track.mjs';
import {nearestVisual} from './render-performance.mjs';
// Visual-only weather and lighting. No simulation RNG or collision changes.
export const nightThemes={'dead-end':{fog:0x1b202a,rain:1.3,light:0x8799b6},'scrap-city':{fog:0x28201e,rain:1,light:0xbba08c},terminal:{fog:0x202b39,rain:1.25,light:0x91b2df},gridlock:{fog:0x29282e,rain:.9,light:0xa7a1b7},training:{fog:0x303238,rain:.35,light:0xb8c0ce},final:{fog:0x251b24,rain:1.6,light:0xc1a0ab}};
export function nightTheme(id){return nightThemes[id]||nightThemes['dead-end']}
export function stormFlash(t){const phase=((t%19)+19)%19;return phase<.12?Math.sin(phase/.12*Math.PI)*.32:phase>.21&&phase<.31?Math.sin((phase-.21)/.1*Math.PI)*.18:0}
const fract=x=>x-Math.floor(x),hash=i=>fract(Math.sin(i*127.1+311.7)*43758.5453),mod=(x,n)=>((x%n)+n)%n;
export function rainLine(i,t,w,h){const depth=hash(i+9),speed=480+depth*980,wind=100+depth*250;return {x:mod(hash(i+1)*(w+160)+t*wind,w+160)-80,y:mod(hash(i+2)*(h+200)+t*speed,h+200)-100,length:18+depth*48,dx:8+depth*18,depth}}
export function rainCount(stage,w,h){return Math.min(1600,Math.max(80,Math.round(w*h/1700*nightTheme(stage).rain)))}
export function nearbyLights(s,max=12){return [s.p,...nearestVisual(s.enemies,s.p,Math.max(1,max-1),e=>e.hp>0).slice(0,Math.max(0,max-1))]}

// Ground mist is cosmetic, deterministic and independent of simulation RNG.
export const FOG_CAP=96;
const fogDensity={'dead-end':.78,'scrap-city':.72,terminal:.8,gridlock:.9,training:.4,final:1};
export function groundMist(stage,time,px,pz){const density=fogDensity[stage]??.78,out=[],center=Math.atan2(pz,px),count=384,base=Math.round(center*count/(Math.PI*2)-time*.65);for(let j=-48;j<48;j++){const i=mod(base+j,count),phase=time*.22+i*.91,a=(i+time*.65)/count*Math.PI*2+Math.sin(phase)*.015,r=83+hash(i+77)*35+Math.sin(phase*.7)*5,p=trackPoint(a,r),distance=Math.hypot(p.x-px,p.z-pz),fade=Math.min(1,Math.max(0,(distance-9)/12))*Math.min(1,Math.max(0,(74-distance)/14)),bank=.25+.75*(.5+.5*Math.sin(i*.37+time*.13))**2;out.push({x:p.x,z:p.z,y:.14+hash(i+11)*.28,w:13+hash(i+45)*14,l:6+hash(i+90)*8,yaw:-a+Math.PI/2+Math.sin(phase*.3)*.2,alpha:density*fade*bank,color:0xabb7c5})}return out}
export function mistPixels(size=64){const data=new Uint8Array(size*size*4);for(let y=0;y<size;y++)for(let x=0;x<size;x++){const u=(x+.5)/size*2-1,v=(y+.5)/size*2-1,r=Math.hypot(u,v),edge=Math.max(0,1-r*r),noise=.65+.18*Math.sin(u*6+v*5)+.13*Math.cos(v*9-u*4)+.07*Math.sin(u*17+v*11);const i=(y*size+x)*4;data[i]=data[i+1]=data[i+2]=255;data[i+3]=Math.round(255*edge*edge*noise)}return data}
