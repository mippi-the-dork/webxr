// Reproducible controlled combat exercise, not a campaign difficulty prediction.
// Uses actual combat handlers and a scripted driver/target course without enemy AI.
import {createCampaignFixture} from './test-campaign-fixture.mjs';
import {allWeapons} from './weapon-data.mjs';
import {tickWeapons,tickTraps,tickShots} from './weapons.mjs';
import {tickShield,tickZones} from './combat-effects.mjs';
import {tickSentries,tickWreckMarks} from './new-combat.mjs';
import {tickNitroWrath} from './evolution-traffic.mjs';
import {tickCombatFX,COMBAT_FX_CAP} from './combat-vfx.mjs';
import {tickWeaponMetrics,weaponReport} from './telemetry.mjs';
import {contact} from './ramming.mjs';
import {hit,refresh} from './stats.mjs';
import {FUEL_CAP} from './fuel-trail.mjs';
import {SENTRY_CAP} from './new-combat.mjs';
import {pathToFileURL} from 'node:url';
const limits={shots:1000,zones:150,sentries:SENTRY_CAP,fuelTrails:FUEL_CAP,combatFX:COMBAT_FX_CAP,compositeFronts:24,rearEmitters:24,chainGroups:8};
export function exercise(loadout,{seconds=12,seed=123,dt=1/30,gear={},dense=false}={}){
 const s=createCampaignFixture(seed);s.weapons=loadout.map(([id,rank])=>({id,rank,cooldown:0}));s.ranks={...gear,...Object.fromEntries(loadout)};refresh(s);s.started=true;s.engine='running';
 const origin={x:s.p.x,z:s.p.z},road=s.roadSession.road;
 const positions=[];for(let z=-10;z<=10;z+=dense?1:2)for(let x=-8;x<=8;x+=dense?1:2){if(x===0&&z===0)continue;const at={x:origin.x+x,z:origin.z+z};if(road.contains(at,.1))positions.push(at)}
 const make=at=>({...at,kind:'car',hp:80,maxHP:80,size:.72,mass:1,yaw:0,contact:1});
 s.enemies=positions.map(make);const peaks={},active=new Set();let externalKills=0;
 for(let i=0;i<Math.round(seconds/dt);i++){
  s.time=(i+1)*dt;const phase=s.time%4,prev={x:s.p.x,z:s.p.z},z=origin.z+4*Math.sin(s.time*2);const at={x:origin.x,z};
  if(road.contains(at,.5)){s.p.x=at.x;s.p.z=at.z}
  s.p.velocity=12;s.p.yaw=Math.cos(s.time*2)>=0?0:Math.PI;s.travelDelta=Math.hypot(prev.x-s.p.x,prev.z-s.p.z);s.boosting=phase>=2;
  s.p.hp=Math.max(s.p.hp,s.stats.hp*.4);s.invuln=0;
  for(const e of s.enemies){e.ramCooldown=Math.max(0,(e.ramCooldown||0)-dt);e.iceRecovery=Math.max(0,(e.iceRecovery||0)-dt);e.frozen=Math.max(0,(e.frozen||0)-dt)}
  s.grid.rebuild(s.enemies);tickShield(s,dt);tickNitroWrath(s,dt);
  if(i%30===0)hit(s,8,s.enemies.find(e=>e.hp>0)||s.p);
  // A successful real ram is deliberately exercised once per boost phase.
  if(i%120===100){const target=make({x:s.p.x+Math.sin(s.p.yaw),z:s.p.z+Math.cos(s.p.yaw)});s.enemies.push(target);s.grid.rebuild(s.enemies);contact(s,target,dt)}
  tickWeaponMetrics(s,dt);tickWeapons(s,s.grid,null,Infinity,dt);tickTraps(s,s.grid,dt);tickZones(s,s.grid,dt);tickShots(s,s.grid,dt);tickSentries(s,s.grid,dt);
  // External kills exercise death-mark and kill-trigger interactions without
  // crediting their initiating damage to the equipped weapon.
  if(i%30===29){const marked=s.enemies.find(e=>e.hp>0&&e.wreckMark&&!e.wreckMark.triggerOnly);if(marked){marked.hp=0;externalKills++}}
  tickWreckMarks(s,s.grid,dt);tickCombatFX(s,dt);
  for(const [key,cap] of Object.entries(limits)){const n=s[key]?.length||0;peaks[key]=Math.max(peaks[key]||0,n);if(n>cap)throw Error(key+' cap exceeded: '+n+'/'+cap)}
  for(const e of s.enemies){if(!Number.isFinite(e.hp))throw Error('Nonfinite enemy HP');if(e.hp<=0)s.kills++}
  s.enemies=s.enemies.filter(e=>e.hp>0);while(s.enemies.length<positions.length)s.enemies.push(make(positions[(s.enemies.length+i)%positions.length]));
  for(const e of s.audioEvents||[])if(e.meta?.weapon)active.add(e.meta.weapon);s.audioEvents=[];
 }
 const metrics=weaponReport(s);if(metrics.some(m=>Object.values(m).some(v=>typeof v==='number'&&!Number.isFinite(v))))throw Error('Nonfinite combat metric');
 return {loadout,seconds,targets:positions.length,metrics,peaks,kills:s.kills,externalKills,ramKills:s.ramKills||0,active:[...active].sort(),hp:s.p.hp};
}
export function benchmarkArsenal(options={}){return allWeapons.flatMap(w=>[1,w.max,w.max+5].map(rank=>exercise([[w.id,rank]],options)))}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){for(const row of benchmarkArsenal({seconds:Number(process.env.ARSENAL_SECONDS||12)}))console.log(JSON.stringify(row))}
