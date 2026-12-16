// Legacy ring population compatibility for historical regression fixtures.
import {garageEntry} from './enemy-entry.mjs';
import {viewFor,spawnPosition,distant} from './visibility.mjs';
import {planFormation} from './formations.mjs';
import {stageWave} from './stage-encounters.mjs';
import {circuitTime,cycleIndex} from './stages.mjs';
export function legacySpawnPosition(s,d,side,position,random){return position||(!d.crate&&(s.nextTrafficId||0)%5===4?garageEntry(s,side):null)||spawnPosition(s,side,random)}
export function legacyPopulationView(s){const view=viewFor(s.p,s.view);return {isDistant:e=>distant(s.p,e,view),canRetire:e=>!e.crate}}
export function legacyFormationSlots(s,type,lead,count,random){return planFormation(s,type,lead,count,random)}
// Recycle only living ordinary enemies outside the expanded viewport.
export function recycleLegacyEnemies(s,random){const view=viewFor(s.p,s.view),w=stageWave(s,circuitTime(s)),target=Math.min(350,Math.ceil(w.population*s.rules.pressure*s.stats.threat*(1+.5*cycleIndex(s)))+Math.floor(s.stats.density));if(w.identity==='relief'&&s.enemies.filter(e=>!e.crate&&e.hp>0).length>target)return 0;let moved=0;for(const e of s.enemies){if(e.entry||e.crate||e.hp<=0||moved>=8||!distant(s.p,e,view))continue;if((e.recycledAt??-Infinity)+2>s.time)continue;const pos=spawnPosition(s,random()<.5?-1:1,()=>random(),view);if(!pos)continue;Object.assign(e,pos);e.kx=e.kz=0;e.velocity=0;e.headingReady=false;e.visualYaw=undefined;e.formation=null;e.roadBypass=null;e.warning=0;e.chargeTime=0;e.abilityCooldown=2;e.recycledAt=s.time;moved++}return moved}

