// Each composite owns one coordinated controller. No independent component
// triggers are dispatched. Existing damage, projectile, escort and fuel paths
// are used for attribution, collision and presentation.
import {compositeAttackStats} from './composite-progression.mjs';
import {damageEnemy} from './combat-effects.mjs';
import {activateNew} from './new-combat.mjs';
import {combatRoad} from './road-combat-geometry.mjs';
import {reachablePursuitTarget} from './road-flow-destination.mjs';
import {emitFX} from './combat-vfx.mjs';
import {sound} from './audio-events.mjs';
import {noteActivation,noteCondition} from './weapon-feedback.mjs';
import {BOOST_DOT} from './damage-footprint.mjs';
import {FUEL_CAP} from './fuel-trail.mjs';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const near=(grid,p,r)=>[...grid.near(p.x,p.z,r)].filter(e=>e.hp>0&&!e.entry&&dist(e,p)<=r);
const closest=(grid,p,r)=>near(grid,p,r).sort((a,b)=>dist(a,p)-dist(b,p));
const resist=e=>e.crate||['boss','warden','overlord'].includes(e.kind)?.25:e.kind==='elite'?.55:1;
const forward=p=>({x:Math.sin(p.yaw||0),z:Math.cos(p.yaw||0)});
const position=p=>({x:p.x,z:p.z});
const angle=(a,b)=>Math.atan2(b.z-a.z,b.x-a.x);
const line=(s,kind,a,b,life=.2,width=.2,refreshKey)=>emitFX(s,kind,a.x,a.z,{shape:kind==='chain'?'beam':'line',angle:angle(a,b),radius:dist(a,b),life,width,refreshKey,priority:kind==='chain'?2:undefined});
const cue=(s,w,kind,count=1)=>sound(s,kind,s.p.x,s.p.z,{weapon:w.id,mechanic:w.id,advanced:true,composite:true,count});
function activate(s,w,v,kind){w.cooldown=v.interval;noteActivation(w,w,s.time,v.interval);cue(s,w,kind,v.count)}
function ready(w,dt){w.cooldown=Math.max(0,(w.cooldown||0)-dt);return w.cooldown<=1e-8}
function tug(e,target,force,dt){const d=dist(e,target);if(d<.5)return;const k=force*resist(e)*Math.min(1,dt*8);e.kx=Math.max(-30,Math.min(30,(e.kx||0)+(target.x-e.x)/d*k));e.kz=Math.max(-30,Math.min(30,(e.kz||0)+(target.z-e.z)/d*k))}
function burst(s,grid,at,r,damage,source,seen=null){for(const e of near(grid,at,r)){if(seen?.has(e))continue;seen?.add(e);damageEnemy(e,damage,at.x,at.z,5,s,source)}emitFX(s,'rocket',at.x,at.z,{shape:'burst',radius:r,life:.35});sound(s,'explosion',at.x,at.z,{radius:r})}
function mark(s,w,e,v,life=5){if(e.wreckMark)return false;e.wreckMark={source:w.id,life,damage:v.markDamage,radius:v.markRadius,triggerOnly:true};emitFX(s,'mark',e.x,e.z,{shape:'burst',radius:1.3,life:.3});return true}
function consumeMark(s,grid,w,e,seen){const m=e.wreckMark;if(!m||m.source!==w.id||!m.triggerOnly)return false;delete e.wreckMark;burst(s,grid,e,m.radius,m.damage,w.id,seen);return true}
function takeMarks(w,q,v){const records=[];for(const e of q.marked){const m=e.wreckMark;if(e.hp>0&&dist(q,e)<=v.radius&&m?.source===w.id&&m.triggerOnly){records.push({...position(e),damage:m.damage,radius:m.radius});delete e.wreckMark}}return records}
function clearMarks(w,marks){for(const e of marks||[])if(e.wreckMark?.source===w.id&&e.wreckMark.triggerOnly)delete e.wreckMark}
function ensureEscorts(s,w,v,count){
 const existing=(s.sentries??=[]).filter(q=>q.source===w.id&&q.life>0);
 if(existing.length<count){const before=new Set(s.sentries);activateNew(s,s.grid,{id:w.id,mechanicId:'gun-nest'},{count:count-existing.length,life:v.escortLife,damage:v.escortDamage,radius:v.radius},'sentry');for(const q of s.sentries)if(!before.has(q)){q.coordinated=true;q.burst=0;q.fireInterval=v.escortFireInterval}}
 return s.sentries.filter(q=>q.source===w.id&&q.life>0);
}
function weaponRoadHammer(s,w,v,dt){
 w.hammerCharge=Math.min(v.chargeDistance*v.reserveSlots,(w.hammerCharge||0)+Math.max(0,s.travelDelta||0));w.charge=w.hammerCharge;
 noteCondition(w,w,'distance',v.chargeDistance,s);
 if(!ready(w,dt)||!s.boosting||w.hammerCharge+1e-8<v.chargeDistance)return;
 const fronts=s.compositeFronts??=[];if(fronts.length>=24)return;
 w.hammerCharge-=v.chargeDistance;w.charge=w.hammerCharge;noteCondition(w,w,'distance',v.chargeDistance,s);
 fronts.push({...position(s.p),...{dx:forward(s.p).x,dz:forward(s.p).z},remaining:v.radius,speed:v.frontSpeed,width:v.frontWidth,damage:v.damage,source:w.id,hits:new Set()});activate(s,w,v,'boost-arc');
}
function weaponCrosswind(s,grid,w,v,dt,fire){
 if(w.crosswindPending){
  const q=w.crosswindPending;q.delay-=dt;if(q.delay>0){emitFX(s,'crosswind-corridor',q.anchor.x,q.anchor.z,{shape:'burst',radius:v.corridorWidth,life:.1,refreshKey:q});return}
  const target=closest(grid,q.anchor,v.corridorWidth)[0]||q.anchor,p=s.p,d=forward(p);
  for(const side of [-1,1]){const origin={x:p.x+side*d.z*.8,z:p.z-side*d.x*.8};for(let i=0;i<v.count;i++)fire(s,angle(origin,target)+(i-(v.count-1)/2)*.055,{...v,radius:v.projectileRadius},'rear',w.id,origin)}
  line(s,'rear',p,target,.25,.4);w.crosswindPending=null;activate(s,w,v,'rear');return;
 }
 if(!ready(w,dt))return;
 const p=s.p,d=forward(p),anchor=reachablePursuitTarget(combatRoad(s),p,{x:p.x-d.x*v.radius*.65,z:p.z-d.z*v.radius*.65},.05);if(!anchor)return;
 for(const side of [-1,1]){const a=Math.atan2(d.z,d.x)+side*Math.PI/2;for(let i=0;i<v.count;i++){const b=fire(s,a+(i-(v.count-1)/2)*.16,{...v,radius:v.projectileRadius},'broadside',w.id);if(b)b.crosswindPull={anchor,force:v.pullImpulse}}}
 w.crosswindPending={anchor,delay:v.convergenceDelay};emitFX(s,'crosswind-corridor',anchor.x,anchor.z,{shape:'burst',radius:v.corridorWidth,life:.1,refreshKey:w.crosswindPending});cue(s,w,'broadside',2*v.count);
}
export function applyCompositeProjectileHit(s,b,e){if(b.crosswindPull&&e.hp>0)tug(e,b.crosswindPull.anchor,b.crosswindPull.force,.125)}
function weaponKillSwitch(s,grid,w,v,dt){
 if(w.killPending){const q=w.killPending;q.delay-=dt;if(q.delay>0)return;
  let at=s.p;const hit=new Set(),blastHits=new Set();
  for(let i=0;i<v.linkBudget;i++){
   const targets=near(grid,at,v.radius).filter(e=>!hit.has(e)).sort((a,b)=>Number(b.wreckMark?.source===w.id)-Number(a.wreckMark?.source===w.id)||dist(a,at)-dist(b,at));
   const e=targets[0];if(!e)break;hit.add(e);line(s,'chain',at,e,.25,.25);
   // Consume before damage; a killed marked target cannot also death-detonate.
   consumeMark(s,grid,w,e,blastHits);if(e.hp>0)damageEnemy(e,v.damage,at.x,at.z,0,s,w.id);at=e;
  }
  clearMarks(w,q.marks);w.killPending=null;activate(s,w,v,'chain');return;
 }
 if(!ready(w,dt))return;
 const marks=closest(grid,s.p,v.radius*1.8).filter(e=>!e.wreckMark).slice(0,v.count).filter(e=>mark(s,w,e,v,v.markLife));
 if(marks.length){w.killPending={marks,delay:v.markDelay};cue(s,w,'mark',marks.length)}
}
function weaponSiege(s,grid,w,v,dt){
 const escorts=ensureEscorts(s,w,v,v.count);if(!escorts.length)return;
 if(w.siegePending){
  const q=w.siegePending;q.delay-=dt;if(q.target.hp<=0||q.target.entry||!escorts.includes(q.escort)||dist(q.target,q.escort)>v.radius*1.5){w.siegePending=null;w.cooldown=v.interval*.5;return}
  for(const pair of [q,...q.companions]){if(pair.target.hp<=0||!escorts.includes(pair.escort))continue;pair.cableFX??={};line(s,'harpoon',pair.escort,pair.target,.08,.15,pair.cableFX);emitFX(s,'siege-target',pair.target.x,pair.target.z,{shape:'burst',radius:v.impactRadius,life:.12,refreshKey:pair})}if(q.delay>0)return;
  for(const pair of [q,...q.companions]){if(pair.target.hp<=0||!escorts.includes(pair.escort)||dist(pair.target,pair.escort)>v.radius*1.5)continue;const at=position(pair.target);line(s,'siege-target',pair.escort,at,.25,.4);burst(s,grid,at,v.impactRadius,v.damage,w.id);pair.escort.burstUntil=(s.evolutionClock||0)+2+v.escortBurst*v.escortFireInterval;pair.escort.burst=v.escortBurst;pair.escort.burstAnchor=at;pair.escort.cooldown=0;}w.siegePending=null;activate(s,w,v,'mortar');return;
 }
 if(!ready(w,dt))return;
 for(const escort of escorts){const target=closest(grid,escort,v.radius)[0];if(target){const companions=[],reserved=new Set([target]);for(const other of escorts){if(other===escort||companions.length>=v.designations-1)continue;const t=closest(grid,other,v.radius).find(e=>!reserved.has(e));if(t){reserved.add(t);companions.push({escort:other,target:t});line(s,'harpoon',other,t,.25,.2)}}w.siegePending={escort,target,delay:v.lockDelay,companions};line(s,'harpoon',escort,target,.25,.2);cue(s,w,'sentry');break}}
}
function startAnchor(s,grid,w,v,final){
 const p=s.p,d=forward(p);let target,escort;
 if(final){const escorts=ensureEscorts(s,w,v,v.escortCount);for(const q of escorts){const found=closest(grid,q,v.radius*1.8)[0];if(found){target=found;escort=q;break}}if(!target)return false}
 else target=closest(grid,{x:p.x+d.x*5,z:p.z+d.z*5},v.radius)[0];
 if(!target)return false;
 const at=reachablePursuitTarget(combatRoad(s),p,position(target),.1);if(!at)return false;
 w.anchorMission={...at,target,escort,phase:final?'designate':'gather',delay:final?v.lockDelay:v.anchorLife,marked:[],seen:new Set(),collapsed:false};cue(s,w,final?'sentry':'vortex');return true;
}
function anchorMission(s,grid,w,v,dt,final){
 if(final)ensureEscorts(s,w,v,v.escortCount);
 const q=w.anchorMission;
 if(!q){if(!ready(w,dt))return;if(startAnchor(s,grid,w,v,final)&&final&&!w.zonesRemaining)w.zonesRemaining=v.zoneCount;return}
 q.delay-=dt;
 if(q.phase==='designate'){
  if(q.target.hp<=0||q.target.entry||!s.sentries.includes(q.escort)){w.anchorMission=null;w.zonesRemaining=0;w.cooldown=v.interval*.5;return}
  const at=reachablePursuitTarget(combatRoad(s),q,position(q.target),.1);if(at){q.x=at.x;q.z=at.z}
  line(s,'harpoon',q.escort,q,.08,.2,q);q.designationFX??={};emitFX(s,'siege-target',q.x,q.z,{shape:'burst',radius:v.impactRadius,life:.12,refreshKey:q.designationFX});if(q.delay>0)return;q.phase='gather';q.delay=v.anchorLife;
 }
 if(q.phase==='gather'){
  if(!final&&v.anchorSpeed&&q.target.hp>0){const d=dist(q,q.target);if(d>.1){const step=Math.min(d,v.anchorSpeed*dt),to={x:q.x+(q.target.x-q.x)/d*step,z:q.z+(q.target.z-q.z)/d*step},at=reachablePursuitTarget(combatRoad(s),q,to,.1);if(at){q.x=at.x;q.z=at.z}}}
  for(const e of closest(grid,q,v.radius)){tug(e,q,v.anchorForce,dt);if(q.marked.length<v.count&&mark(s,w,e,v,v.anchorLife+3))q.marked.push(e)}
  emitFX(s,'vortex',q.x,q.z,{shape:'burst',radius:v.radius,life:.12,refreshKey:q});
  if(q.delay>0)return;
  if(final){if(s.sentries.includes(q.escort)){q.escort.burstUntil=(s.evolutionClock||0)+2+v.escortBurst*v.escortFireInterval;q.escort.burst=v.escortBurst;q.escort.burstAnchor=position(q);q.escort.cooldown=0}line(s,'siege-target',q.escort,q,.3,.5);cue(s,w,'mortar');q.eligible=takeMarks(w,q,v);clearMarks(w,q.marked);burst(s,grid,q,v.impactRadius,v.damage,w.id);emitFX(s,'singularity-collapse',q.x,q.z,{shape:'burst',radius:v.radius,life:.35});q.phase='collapse';q.delay=v.collapseSpacing;return}
  for(const e of takeMarks(w,q,v))burst(s,grid,e,e.radius,e.damage,w.id,q.seen);
  burst(s,grid,q,v.radius,v.damage,w.id);emitFX(s,'singularity-collapse',q.x,q.z,{shape:'burst',radius:v.radius,life:.35});clearMarks(w,q.marked);w.anchorMission=null;activate(s,w,v,'vortex');return;
 }
 if(q.phase==='collapse'&&q.delay<=0){
  const e=q.eligible.shift();if(e)burst(s,grid,e,e.radius,e.damage,w.id,q.seen);
  if(q.eligible.length){q.delay=v.collapseSpacing;return}
  burst(s,grid,q,v.radius,v.damage*.5,w.id);emitFX(s,'singularity-collapse',q.x,q.z,{shape:'burst',radius:v.radius,life:.35});clearMarks(w,q.marked);w.anchorMission=null;w.zonesRemaining=Math.max(0,(w.zonesRemaining||1)-1);activate(s,w,v,'vortex');if(w.zonesRemaining)w.cooldown=.35;
 }
}
function weaponRedline(s,grid,w,v,dt){
 if(w.redlineField){
  ready(w,dt);const q=w.redlineField;q.life-=dt;if(q.life<=0||(s.p.velocity||0)<v.fieldSpeed){w.redlineField=null;w.charge=0;noteCondition(w,w,'charge',1,s);return}
  w.charge=1;noteCondition(w,w,'charge',1,s);q.pulse-=dt;const p=s.p,d=forward(p);if(q.pulse<=0){q.pulse=.3;for(const e of near(grid,p,v.radius)){const dx=e.x-p.x,dz=e.z-p.z;if((dx*d.x+dz*d.z)/Math.max(.001,Math.hypot(dx,dz))>=BOOST_DOT)damageEnemy(e,v.damage*.42,p.x,p.z,6,s,w.id)}}
  emitFX(s,'boost-arc',p.x,p.z,{shape:'beam',angle:Math.atan2(d.z,d.x),radius:v.radius,life:.08,width:.55,refreshKey:q});return;
 }
 if(!ready(w,dt))return;w.redlinePhase??='cruise';
 if(w.redlinePhase!=='cruise'){w.redlineExpiry=(w.redlineExpiry||0)-dt;if(w.redlineExpiry<=0){w.redlinePhase='cruise';w.cruise=v.cruiseDistance*v.retention;w.boostTime=0;w.ramReady=false}}
 if(w.redlinePhase==='cruise'){if(!s.boosting&&(s.p.velocity||0)>=v.fieldSpeed)w.cruise=Math.min(v.cruiseDistance,(w.cruise||0)+Math.max(0,s.travelDelta||0));if((w.cruise||0)>=v.cruiseDistance){w.redlinePhase='boost';w.redlineExpiry=v.phaseWindow}}
 else if(w.redlinePhase==='boost'&&s.boosting&&(s.p.velocity||0)>=v.fieldSpeed){w.boostTime=(w.boostTime||0)+dt;if(w.boostTime>=v.boostCharge){w.redlinePhase='impact';w.redlineExpiry=v.phaseWindow}}
 else if(w.redlinePhase==='impact'&&w.ramReady){w.ramReady=false;w.redlinePhase='cruise';w.cruise=0;w.boostTime=0;w.redlineField={life:v.fieldDuration,pulse:0};activate(s,w,v,'charge')}
 w.charge=w.redlineField?1:w.redlinePhase==='cruise'?(w.cruise||0)/v.cruiseDistance*.33:w.redlinePhase==='boost'?.33+.33*(w.boostTime||0)/v.boostCharge:.84;noteCondition(w,w,'charge',1,s);
}
export function recordCompositeRam(s){for(const w of s.weapons||[])if(w.id==='weapon-redline'&&w.redlinePhase==='impact'&&!w.redlineField)w.ramReady=true}
function layAfterburn(s,w,v){
 const p=s.p,last=w.afterburnPose;w.afterburnPose=position(p);
 // A teleport or engine restart cannot generate a strip across the map.
 if(!last||dist(last,p)>8){w.stripCarry=0;w.stripStart=position(p);return}
 const traveled=dist(last,p);if(traveled<.001)return;
 w.stripCarry=(w.stripCarry||0)+traveled;if(w.stripCarry<v.stripSpacing)return;w.stripCarry%=v.stripSpacing;
 const road=combatRoad(s),a=reachablePursuitTarget(road,p,w.stripStart||last,.05);w.stripStart=position(p);
 if(!a||dist(a,p)<.3||s.zones.length>=150)return;
 const b=position(p);s.zones.push({kind:'black-ice',source:w.id,x:(a.x+b.x)/2,z:(a.z+b.z)/2,a,b,radius:v.stripWidth,life:v.stripLife,total:v.stripLife,cure:v.ignitionAge,slip:v.slipStrength,damage:v.damage*.3,timer:0,entered:new WeakSet(),laid:s.evolutionClock||0,ignited:false});
}
function weaponAfterburn(s,w,v,dt,fire){
 layAfterburn(s,w,v);if(!ready(w,dt))return;
 const p=s.p,d=forward(p),a=Math.atan2(-d.z,-d.x);
 for(let i=0;i<v.count;i++)fire(s,a+(i-(v.count-1)/2)*.18,{...v,radius:v.projectileRadius},'rear',w.id);
 const now=s.evolutionClock||0,list=s.fuelTrails??=[];
 for(const z of s.zones){if(z.source!==w.id||z.ignited||z.kind!=='black-ice'||now-z.laid>v.ignitionAge)continue;const dx=z.x-p.x,dz=z.z-p.z,r=Math.hypot(dx,dz);if(r<.1||r>v.radius||(dx*d.x+dz*d.z)/r>-.6)continue;
  if(list.length+2>FUEL_CAP)break;z.ignited=true;z.burningUntil=now+v.burnLife;z.life=Math.max(z.life,v.burnLife+2);z.cure=0;
  for(const side of [-1,1])list.push({x:z.x,z:z.z,source:w.id,life:v.burnLife,total:v.burnLife,radius:z.radius*.8,initialRadius:z.radius*.4,damage:v.damage,burnDamage:v.damage*.4,burnDuration:1.5,drift:{x:d.z*side*1.5,z:-d.x*side*1.5}});
  emitFX(s,'afterburn-ignite',z.x,z.z,{shape:'burst',radius:z.radius,life:.35});cue(s,w,'fuel',2);
 }
 activate(s,w,v,'rear');
}
export function tickCompositeWeapon(s,grid,w,dt,fire){
 const v=compositeAttackStats(w.id,w.rank,s.stats);if(!v)return false;
 switch(w.id){
 case 'weapon-road-hammer':weaponRoadHammer(s,w,v,dt);break;
 case 'weapon-crosswind':weaponCrosswind(s,grid,w,v,dt,fire);break;
 case 'weapon-kill-switch':weaponKillSwitch(s,grid,w,v,dt);break;
 case 'weapon-siege-engine':weaponSiege(s,grid,w,v,dt);break;
 case 'weapon-event-horizon':anchorMission(s,grid,w,v,dt,false);break;
 case 'weapon-redline':weaponRedline(s,grid,w,v,dt);break;
 case 'weapon-afterburn':weaponAfterburn(s,w,v,dt,fire);break;
 case 'weapon-final-verdict':anchorMission(s,grid,w,v,dt,true);break;
 }
 const pending=w.crosswindPending||w.killPending||w.siegePending||w.anchorMission;
 if(!['weapon-road-hammer','weapon-redline'].includes(w.id)){const total=w.crosswindPending?v.convergenceDelay:w.killPending?v.markDelay:w.siegePending?v.lockDelay:pending?.phase==='designate'?v.lockDelay:pending?.phase==='gather'?v.anchorLife:v.collapseSpacing;w.coordinationProgress=pending?Math.min(1,Math.max(0,pending.delay/total)):0;noteCondition(w,w,'coordination',1,s)}
 return true;
}
export function tickCompositeEffects(s,grid,dt){
 for(const f of s.compositeFronts||[]){
  const step=Math.min(f.remaining,f.speed*dt),start=position(f),end={x:f.x+f.dx*step,z:f.z+f.dz*step},at=reachablePursuitTarget(combatRoad(s),start,end,.1);
  if(step<=0)continue;if(!at||dist(at,start)<step*.5){f.remaining=0;continue}
  const moved=dist(at,start);f.x=at.x;f.z=at.z;f.remaining-=moved;
  for(const e of near(grid,f,f.width+step)){const dx=e.x-start.x,dz=e.z-start.z,along=dx*f.dx+dz*f.dz,cross=Math.abs(dx*f.dz-dz*f.dx);if(along>=-.5&&along<=moved+.5&&cross<=f.width&&!f.hits.has(e)){f.hits.add(e);damageEnemy(e,f.damage,start.x,start.z,15,s,f.source)}}
  emitFX(s,'weapon-road-hammer',f.x-f.dz*f.width,f.z+f.dx*f.width,{shape:'line',angle:Math.atan2(-f.dx,f.dz),radius:2*f.width,life:.08,width:.55,refreshKey:f});
 }
 s.compositeFronts=(s.compositeFronts||[]).filter(f=>f.remaining>1e-6);
 // Aborted/dismantled composite marks never produce ordinary death blasts.
 for(const w of s.weapons||[])if(s.engine==='off'||s.engine==='cranking'){
  if(w.id==='weapon-redline'){w.redlineField=null;w.charge=0;w.redlinePhase='cruise';w.cruise=0;w.boostTime=0;w.ramReady=false}
  if(w.id==='afterburn'){w.afterburnPose=null;w.stripStart=null;w.stripCarry=0}
 }
}







