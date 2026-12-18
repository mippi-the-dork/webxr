export const specialists={
armored:{name:'Ironclad',hp:22.5,speed:4.75,contact:40,xp:5,size:1.45,armor:.35,ramResistance:.55,color:0x79866b,family:'tank'},
charger:{name:'Redline',hp:7.5,speed:10,contact:32,xp:3,size:.95,color:0xe4673c,family:'racer',ability:'charge'},
repairer:{name:'Pit Crew',hp:10,speed:6.875,contact:16,xp:5,size:1.1,color:0x68c5a0,family:'van',ability:'repair'},
jammer:{name:'Blackout',hp:12.5,speed:6.25,contact:20,xp:5,size:1.15,color:0xc5a0e0,family:'van',ability:'jam'},
bomber:{name:'Powder Keg',hp:6.25,speed:7.5,contact:24,xp:4,size:1.05,color:0xf2c256,family:'truck',ability:'bomb'},
warden:{name:'Road Warden',hp:20,levelScale:true,speed:6.25,contact:52,xp:22,size:1.9,crate:true,color:0x758ba9,family:'tank',armor:.2,ramResistance:.35,ability:'bomb'},
overlord:{name:'Overlord',hp:27.5,levelScale:true,speed:6.875,contact:60,xp:30,size:2.2,crate:true,color:0xdf4b78,family:'monster',ability:'charge'}
};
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
export const abilityDefs=Object.freeze({
 charge:{range:22,windup:.65,duration:1.4,multiplier:1.85,cooldown:5,recovery:1.15,wallRecovery:1.65,recoverySpeed:.45},
 bomb:{range:9,windup:1,radius:5,cooldown:6},
 jam:{range:10,windup:.85,radius:10,cooldown:5},
 repair:{range:40,radius:9,cooldown:4}
});
