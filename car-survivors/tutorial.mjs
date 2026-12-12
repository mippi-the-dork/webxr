export const tutorialSteps=[
{id:'drive',title:'Get moving',desc:'Use WASD / arrows, or press and hold a point on the road to steer.',highlight:null},
{id:'boost',title:'Give it some Nitro',desc:'While moving, hold Shift or the Nitro button. Release to let Nitro recover.',highlight:'dial-nitro'},
{id:'collect',title:'Collect the salvage',desc:'Weapons fire automatically. Drive close to the glowing XP left by wrecks.',highlight:'dial-xp'},
{id:'upgrade',title:'Build your vehicle',desc:'Collect enough XP to level up, then choose a weapon or equipment upgrade.',highlight:'dial-xp'},
{id:'done',title:'Keep driving',desc:'Keep moving, avoid enemy contact and experiment with upgrades. Your Scrap can improve future runs in the Garage.',highlight:null}
];
export function readTutorial(storage){try{const raw=JSON.parse(storage.getItem('wreckoning-tutorial-v1'));return {complete:raw?.complete===true,dismissed:raw?.dismissed===true}}catch{return {complete:false,dismissed:false}}}
export function saveTutorial(storage,state){try{storage.setItem('wreckoning-tutorial-v1',JSON.stringify({complete:!!state.complete,dismissed:!!state.dismissed}))}catch{}}
export function beginTutorial(s){return {step:0,distance:0,boostTime:0,x:s.p.x,z:s.p.z,xp:s.metrics.rawCollected,level:s.level,doneTime:0}}
export function advanceTutorial(t,s,dt){const dist=Math.hypot(s.p.x-t.x,s.p.z-t.z);t.x=s.p.x;t.z=s.p.z;t.distance+=Math.min(dist,2);if(s.boosting)t.boostTime+=dt;const old=t.step;switch(t.step){case 0:if(t.distance>=8)t.step++;break;case 1:if(t.boostTime>=.5)t.step++;break;case 2:if(s.metrics.rawCollected>t.xp)t.step++;break;case 3:if(s.level>t.level&&!s.pending.length&&!s.reward)t.step++;break;case 4:t.doneTime+=dt;if(t.doneTime>=5)t.step++;break}return t.step!==old}
