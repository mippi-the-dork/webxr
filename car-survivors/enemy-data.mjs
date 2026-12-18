import { SPECIALIST_ENEMIES, ENEMY_ABILITIES } from './tuning.mjs';
export const specialists=SPECIALIST_ENEMIES;
export function specialistWeights(w,weights){const m=w.minute,identity=w.identity,out={...weights};if(identity==='relief')return out;if(m>=4&&(identity==='heavy'||identity==='pincer'))out.armored=1+(m>=18?2:0);if(m>=7&&(identity==='pursuit'||identity==='pincer'))out.charger=2;if(m>=9&&identity==='heavy')out.repairer=1;if(m>=14&&identity==='pincer')out.jammer=1;if(m>=18)out.bomber=identity==='swarm'?3:1;return out}
export function enemyColor(e){
 if(e.frozen>0)return 0x99eeff;
 const base=specialists[e.kind]?.color||({bike:0xffab57,truck:0x987dbe,interceptor:0x82c8ff,elite:0xe9a1ff,boss:0xff5555})[e.kind]||0xb95f4e;
 if(!(e.warning>0))return base;
 // Keep the role's hue during windup. The warning ring/corridor and equipment
 // lamps are the primary tells, with a small warm paint lift for reinforcement.
 let color=0;for(const shift of [0,8,16])color|=Math.round(((base>>shift)&255)*.72+((0xffefd0>>shift)&255)*.28)<<shift;
 return color;
}

// Shared by behavior and warning presentation.
export const abilityDefs=Object.freeze(ENEMY_ABILITIES);
