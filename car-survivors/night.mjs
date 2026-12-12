// Visual-only weather and lighting. No simulation RNG or collision changes.
export const nightThemes={'dead-end':{fog:0x1b202a,rain:1.3,light:0x8799b6},'scrap-city':{fog:0x28201e,rain:1,light:0xbba08c},terminal:{fog:0x202b39,rain:1.25,light:0x91b2df},gridlock:{fog:0x29282e,rain:.9,light:0xa7a1b7},training:{fog:0x303238,rain:.35,light:0xb8c0ce},final:{fog:0x251b24,rain:1.6,light:0xc1a0ab}};
export function nightTheme(id){return nightThemes[id]||nightThemes['dead-end']}
export function stormFlash(t){const phase=((t%19)+19)%19;return phase<.12?Math.sin(phase/.12*Math.PI)*.32:phase>.21&&phase<.31?Math.sin((phase-.21)/.1*Math.PI)*.18:0}
export function rainLine(i,t,w,h){const mod=(x,n)=>((x%n)+n)%n;return {x:mod(i*137.37+t*110,w+40)-20,y:mod(i*71.29+t*610,h+60)-30,length:12+i%13}}
export function nearbyLights(s,max=12){return [s.p,...s.enemies.filter(e=>e.hp>0).sort((a,b)=>Math.hypot(a.x-s.p.x,a.z-s.p.z)-Math.hypot(b.x-s.p.x,b.z-s.p.z)).slice(0,max-1)]}
