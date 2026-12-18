// Camera-relative authored-road spawn candidates. No fallback to visible positions.
import {roadCameraLocal} from './road-camera.mjs';
import {sweepRoadBoundary} from './road-sweep.mjs';
export function roadSpawnView(camera,width,height,mode='3d'){
 width=Math.max(1,width);height=Math.max(1,height);
 return {...camera,width,height,mode,scale:Math.min(width/78,height/51)*33/camera.distance};
}
export function roadSpawnVisible(view,p,margin=0,padding=48){
 const [u,v]=roadCameraLocal(view,p.x,p.z);
 if(view.mode==='2d')return Math.abs(u)*view.scale<=view.width/2+padding+margin*view.scale&&Math.abs(v)*view.scale<=view.height/2+padding+margin*view.scale;
 // Conservative projection of the vehicle's enclosing box, including tall mounts.
 const tan=Math.tan(Math.PI/8),aspect=view.width/view.height;
 // A box entirely behind the near plane is not visible. A box crossing
 // the near plane remains conservatively visible.
 const maxDepth=(2*view.distance+v+margin)/Math.SQRT2,minDepth=(2*view.distance+v-margin-5)/Math.SQRT2;
 if(maxDepth<=.1)return false;
 if(minDepth<=.1)return true;
 let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
 for(const x of [u-margin,u+margin])for(const z of [v-margin,v+margin])for(const y of [0,5]){
  const depth=(2*view.distance+z-y)/Math.SQRT2;
  if(depth<=.1)return true; // conservative near-plane rejection
  const px=x/(depth*tan*aspect)*view.width/2,py=(z+y)/Math.SQRT2/(depth*tan)*view.height/2;
  minX=Math.min(minX,px);maxX=Math.max(maxX,px);minY=Math.min(minY,py);maxY=Math.max(maxY,py);
 }
 return minX<=view.width/2+padding&&maxX>=-view.width/2-padding&&minY<=view.height/2+padding&&maxY>=-view.height/2-padding;
}
// Classify nested visibility bands from one projection.
export function roadSpawnVisibilityBand(view,p,margin=0,inner=48,outer=160){
 const [u,v]=roadCameraLocal(view,p.x,p.z);
 if(view.mode==='2d'){
  const x=Math.abs(u)*view.scale,y=Math.abs(v)*view.scale,m=margin*view.scale;
  const visible=padding=>x<=view.width/2+padding+m&&y<=view.height/2+padding+m;
  return visible(inner)?2:visible(outer)?1:0;
 }
 // Conservative projection of the vehicle's enclosing box, including tall mounts.
 const tan=Math.tan(Math.PI/8),aspect=view.width/view.height;
 // A box entirely behind the near plane is not visible. A box crossing
 // the near plane remains conservatively visible.
 const maxDepth=(2*view.distance+v+margin)/Math.SQRT2,minDepth=(2*view.distance+v-margin-5)/Math.SQRT2;
 if(maxDepth<=.1)return 0;
 if(minDepth<=.1)return 2;
 let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
 for(const x of [u-margin,u+margin])for(const z of [v-margin,v+margin])for(const y of [0,5]){
  const depth=(2*view.distance+z-y)/Math.SQRT2;
  if(depth<=.1)return 2; // conservative near-plane rejection
  const px=x/(depth*tan*aspect)*view.width/2,py=(z+y)/Math.SQRT2/(depth*tan)*view.height/2;
  minX=Math.min(minX,px);maxX=Math.max(maxX,px);minY=Math.min(minY,py);maxY=Math.max(maxY,py);
 }
 const visible=padding=>minX<=view.width/2+padding&&maxX>=-view.width/2-padding&&minY<=view.height/2+padding&&maxY>=-view.height/2-padding;
 return visible(inner)?2:visible(outer)?1:0;
}
const staticPoints=new WeakSet(),clearanceCache=new WeakMap();
const MAX_CACHED_MARGINS=16;
// Only explicitly immutable candidate lists participate in view-dependent reuse.
const immutableLists=new WeakSet(),eligibleCache=new WeakMap();
function eligibleFrame(road,points,view,player){
 if(!immutableLists.has(points)||!Object.isFrozen(road))return null;
 const frame=[player.x,player.z,view.x,view.z,view.angle,view.distance,view.width,view.height,view.mode,view.scale];
 if(!frame.every(v=>typeof v==='string'||Number.isFinite(v)))return null;
 let entry=eligibleCache.get(points);
 if(!entry||entry.road!==road||!frame.every((v,i)=>Object.is(v,entry.frame[i]))){entry={road,frame,queries:[]};eligibleCache.set(points,entry)}
 return entry.queries;
}
function candidateClearance(road,margin){
 if(!Object.isFrozen(road)||!Number.isFinite(margin)||margin<0)return null;
 let margins=clearanceCache.get(road);if(!margins){margins=new Map();clearanceCache.set(road,margins)}
 if(margins.has(margin))return margins.get(margin);
 if(margins.size>=MAX_CACHED_MARGINS)return null;
 const result=new WeakMap();margins.set(margin,result);return result;
}
function containsCandidate(road,p,margin,cache){
 if(!cache||!staticPoints.has(p))return road.contains(p,margin);
 const known=cache.get(p);if(known&&known.x===p.x&&known.z===p.z)return known.valid;
 const valid=road.contains(p,margin);cache.set(p,{x:p.x,z:p.z,valid});return valid;
}
export function createRoadSpawnCandidates(road,{step=6,layout='scattered',immutable=false}={}){
 if(!['scattered','regular'].includes(layout))throw Error('Invalid spawn layout');
 if(!Number.isFinite(step)||step<=0)throw Error('Invalid spawn sample step');
 const {nodes,edges,width}=road.map.graph,points=[];
 let seed=0x65ac49;const jitter=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 for(const e of edges){
  const a=nodes[e.a],b=nodes[e.b],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
  if(!len)continue;
  const n=Math.max(1,Math.ceil(len/step));
  for(let i=0;i<n;i++)for(const lane of layout==='regular'?[-.28,0,.28]:[-.36,-.18,0,.18,.36]){
   const t=layout==='regular'?(i+.5)/n:(i+.12+jitter()*.76)/n,offset=(lane+(layout==='regular'?0:(jitter()-.5)*.12))*width;
   points.push({x:a.x+dx*t-dz/len*offset,z:a.z+dz*t+dx/len*offset});
  }
 }
 for(const p of points){staticPoints.add(p);if(immutable)Object.freeze(p)}
 if(immutable){Object.freeze(points);immutableLists.add(points)}
 return points;
}
export function roadSpawnPosition(road,points,view,player,margin,{random=Math.random,occupied=[],minDistance=18,maxDistance=150,padding=48,profile=null,direction=null,preferred=null,requirePreferred=false,anchor=null}={}){
 let mark=profile?profile.begin():0;
 const finish=value=>{if(profile){profile.phase('occupancySelection',mark);profile.end()}return value};
 const free=p=>occupied.every(e=>Math.hypot(e.x-p.x,e.z-p.z)>margin+(e.margin??margin));
 // Try a real formation slot before scanning the normal scattered candidates.
 // It obeys exactly the same footprint, visibility, distance and occupancy contract.
 if(preferred){
  const valid=p=>{const d=Math.hypot(p.x-player.x,p.z-player.z);return d>=minDistance&&d<=maxDistance&&!roadSpawnVisible(view,p,margin,padding)&&road.contains(p,margin)&&free(p)&&(!anchor||road.clearInteriorMotion?.(anchor,p,Math.min(margin,anchor.margin??margin))||!sweepRoadBoundary(road.boundary,anchor,p,Math.min(margin,anchor.margin??margin),road.boundaryIndex))};
  for(const [dx,dz] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){
   const p={x:preferred.x+dx,z:preferred.z+dz};if(valid(p))return finish(p);
  }
  if(requirePreferred)return finish(null);
 }
 // Only geometry, camera and player-dependent work is reusable. Occupancy
 // and RNG are always evaluated against the current request.
 const queries=[margin,minDistance,maxDistance,padding].every(Number.isFinite)?eligibleFrame(road,points,view,player):null;
 const hit=queries?.find(q=>Object.is(q.margin,margin)&&Object.is(q.minDistance,minDistance)&&Object.is(q.maxDistance,maxDistance)&&Object.is(q.padding,padding));
 let eligible=hit?.eligible,nearby=hit?.nearby;
 if(!hit){
  eligible=[];const cache=candidateClearance(road,margin);
  for(const p of points){
   const d=Math.hypot(p.x-player.x,p.z-player.z);
   if(d<minDistance||d>maxDistance||roadSpawnVisible(view,p,margin,padding)||!containsCandidate(road,p,margin,cache))continue;
   eligible.push({p,d});
  }
 }
 if(profile)mark=profile.phase('candidateFilter',mark);
 if(!hit){
  eligible.sort((a,b)=>a.d-b.d);
  // Select from the closest offscreen band, with modest distribution.
  const limit=eligible.length?eligible[0].d+24:-Infinity;
  nearby=eligible.filter(q=>q.d<=limit);
  if(queries&&queries.length<MAX_CACHED_MARGINS)queries.push({margin,minDistance,maxDistance,padding,eligible,nearby});
 }
 if(profile)mark=profile.phase('candidateOrdering',mark);
 if(!eligible.length)return finish(null);
 // Direction is a preference, never a reason to stall a wave. Filter the
 // cached geometry on demand (player heading is not part of its cache key).
 if(direction){
  const sector=eligible.filter(({p,d})=>(p.x-player.x)*direction.x+(p.z-player.z)*direction.z>=d*.20);
  if(sector.length){
   const nearest=sector[0].d,band=sector.filter(q=>q.d<=nearest+24);
   const start=Math.min(band.length-1,Math.floor(random()*band.length));
   for(let i=0;i<band.length;i++){const p=band[(start+i)%band.length].p;if(free(p))return finish({...p})}
   for(let i=band.length;i<sector.length;i++)if(free(sector[i].p))return finish({...sector[i].p});
  }
 }
 const start=Math.min(nearby.length-1,Math.floor(random()*nearby.length));
 // Prefer a little breathing room, not a packed line of touching vehicles.
 // Bounded probes preserve spawn cost and the existing fallback capacity.
 let best=null,bestScore=-Infinity;
 for(let i=0;i<Math.min(12,nearby.length);i++){
  const p=nearby[i===0?start:Math.min(nearby.length-1,Math.floor(random()*nearby.length))].p;
  let gap=Infinity;
  for(const e of occupied){
   const dx=e.x-p.x,dz=e.z-p.z,m=e.margin??margin;
   // A conservative axis bound avoids expensive hypot for distant vehicles.
   // Keep a full unit of slack to preserve floating-point boundary behavior.
   if(Number.isFinite(m)&&m>=0&&Number.isFinite(margin)&&margin>=0&&Math.max(Math.abs(dx),Math.abs(dz))>margin+m+4)continue;
   gap=Math.min(gap,Math.hypot(dx,dz)-margin-m);
  }
  if(gap<=0)continue;
  const score=Math.min(3,gap);if(score>bestScore){best=p;bestScore=score}if(score>=3)break;
 }
 if(best)return finish({...best});
 for(let i=0;i<nearby.length;i++){
  const p=nearby[(start+i)%nearby.length].p;
  if(free(p))return finish({...p});
 }
 // Expand only after exhausting the preferred band. All candidates already
 // passed visibility, distance and road-clearance checks.
 for(let i=nearby.length;i<eligible.length;i++){
  const p=eligible[i].p;if(free(p))return finish({...p});
 }
 return finish(null);
}

// Encounter enemies persist; a larger relocation radius lets them chase longer.
export const persistentRoadEnemy=e=>!!e.crate||['elite','warden','boss','overlord'].includes(e.kind);
// Sandbox population tests deliberately include reward-bearing and boss vehicles.
export const sandboxRecycleEligible=e=>e.hp>0&&!e.entry&&!(e.frozen>0);

// A camera-relative recycle is a relocation, not a new enemy. Preserve health,
// identity and stats. Never relocate an enemy that may still be visible.
export function recycleRoadEnemies(road,points,view,player,enemies,now,{random=Math.random,budget=8,attemptBudget=budget*2,cooldown=2,recycleDistance=100,persistentDistance=recycleDistance*1.4,padding=100,spawnPadding=48,marginFor,onRecycle=()=>{},eligible=sandboxRecycleEligible,profile=null,spawnProfile=null}={}){
 if(typeof marginFor!=='function')throw Error('Recycling requires vehicle clearance');
 if(!Number.isInteger(budget)||budget<0||!Number.isInteger(attemptBudget)||attemptBudget<0||![now,cooldown,recycleDistance,persistentDistance,padding,spawnPadding].every(Number.isFinite)||cooldown<0||recycleDistance<0||persistentDistance<recycleDistance||padding<0||spawnPadding<0)throw Error('Invalid recycle settings');
 let mark=profile?profile.begin():0;
 const live=enemies.filter(e=>e.hp>0),occupied=live.map(e=>({enemy:e,x:e.x,z:e.z,margin:marginFor(e)}));
 // Oldest attempted first, then farthest away. Failed searches must not
 // monopolize the next budget. Sort a copy so occupancy remains authoritative.
 if(profile)mark=profile.phase('occupancyPreparation',mark);
 const candidates=occupied.filter(({enemy:e,margin})=>eligible(e)&&(e.recycledAt??-Infinity)+cooldown<=now&&Math.hypot(e.x-player.x,e.z-player.z)>(persistentRoadEnemy(e)?persistentDistance:recycleDistance)&&!roadSpawnVisible(view,e,margin,padding));
 if(profile)mark=profile.phase('eligibility',mark);
 candidates.sort((a,b)=>{const at=a.enemy.recycleAttemptAt??-Infinity,bt=b.enemy.recycleAttemptAt??-Infinity;return (at===bt?0:at<bt?-1:1)||Math.hypot(b.x-player.x,b.z-player.z)-Math.hypot(a.x-player.x,a.z-player.z)});
 if(profile)mark=profile.phase('ordering',mark);
 let moved=0,unavailable=0,attempted=0,deferred=0;
 for(const slot of candidates){
  if(moved>=budget||attempted>=attemptBudget){deferred++;continue}
  const e=slot.enemy;
  attempted++;e.recycleAttemptAt=now;
  if(profile)mark=profile.phase('dispatch',mark);
  const p=roadSpawnPosition(road,points,view,player,slot.margin,{random,occupied:occupied.filter(q=>q!==slot),padding:spawnPadding,maxDistance:Math.min(150,recycleDistance-8),profile:spawnProfile});
  if(profile)mark=profile.phase('positionSearch',mark);
  if(!p){unavailable++;continue}
  Object.assign(e,p,{velocity:0,kx:0,kz:0,headingReady:false,formation:null,formationTarget:null,roadBypass:null,warning:0,chargeTime:0,chargeYaw:undefined,abilityRecovery:0,rearPressure:0,rearSpeedCap:0,abilityCooldown:2,bossWindup:false,bossRecovery:0,bossCooldown:3,recycledAt:now});
  e.yaw=Math.atan2(player.x-e.x,player.z-e.z);
  slot.x=e.x;slot.z=e.z;moved++;
  onRecycle(e);
  if(profile)mark=profile.phase('applyRelocation',mark);
 }
 if(profile){profile.phase('dispatch',mark);profile.end()}
 return {moved,unavailable,attempted,deferred};
}
