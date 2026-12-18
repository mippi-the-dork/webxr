// Composition and local formation guidance. No private paths or per-agent route builds.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const specialists=new Set(['charger','repairer','jammer','bomber']);
function weighted(weights,random,allowed=()=>true){
 const entries=Object.entries(weights).filter(([k,v])=>v>0&&allowed(k));
 if(!entries.length)return null;
 let roll=random()*entries.reduce((n,[,v])=>n+v,0);
 for(const [k,v] of entries){roll-=v;if(roll<0)return k}
 return entries.at(-1)?.[0]||null;
}
export function waveGroups(w,weights,n,random){
 const result=[];const side=random()<.5?-1:1;
 // Pincer uses opposing wings, including when the population budget is odd.
 const sizes=w.identity==='pincer'&&n>1?[Math.ceil(n/2),Math.floor(n/2)]:[];
 if(!sizes.length)for(let left=n;left>0;left-=5)sizes.push(Math.min(5,left));
 for(let g=0;g<sizes.length;g++){
  const count=sizes[g],wing=w.identity==='pincer'?(g%2?-side:side):side;
  const kinds=[],used=new Set();
  for(let i=0;i<count;i++){
   const allowed=k=>!specialists.has(k)||!used.has(k);
   // A heavy group has a screen, not an arbitrary fast vehicle as its anchor.
   const lead=i===0&&count>1&&w.identity==='heavy'?weighted(weights,random,k=>k==='truck'||k==='armored'):null;
   const kind=lead||weighted(weights,random,allowed)||weighted(weights,random)||'car';
   kinds.push(kind);if(specialists.has(kind))used.add(kind);
  }
  // A repair van belongs behind its screen; bombers and jammers likewise
  // enter behind the point vehicle, not as the first contact.
  if(kinds.length>1&&['heavy','pincer'].includes(w.identity)){
   const lead=kinds.findIndex(k=>!['repairer','jammer','bomber'].includes(k));
   if(lead>0)kinds.unshift(...kinds.splice(lead,1));
  }
  const slots=[1,2,3,4];
  if(w.identity==='swarm')for(let i=slots.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[slots[i],slots[j]]=[slots[j],slots[i]]}
  result.push({identity:w.identity,wing,kinds,slots});
 }
 return result;
}
// Heading-relative preferred sector. Pincer wings are opposite diagonals,
// so a narrow straight can still supply opposite approaches.
export function spawnDirection(yaw,identity,wing){
 if(!['pursuit','pincer','heavy'].includes(identity))return null;
 const fx=Math.sin(yaw||0),fz=Math.cos(yaw||0),rx=fz,rz=-fx;
 const forward=identity==='pursuit'?-1:identity==='heavy'?1:wing*.65;
 const lateral=identity==='pincer'?wing:wing*.22;
 const len=Math.hypot(forward,lateral);
 return {x:(fx*forward+rx*lateral)/len,z:(fz*forward+rz*lateral)/len};
}
// Local coordinates: negative forward is behind the point vehicle. Five
// distinct lanes, jittered on placement; a short batch leaves open lanes.
export function formationSlot(identity,index,wing,kind,spacing){
 const sign=index%2?wing:-wing,row=Math.ceil(index/2);
 if(kind==='repairer')return {lateral:sign*spacing*.65,forward:-spacing*1.7};
 if(identity==='heavy')return {lateral:sign*spacing*.85,forward:-row*spacing*1.1};
 if(identity==='swarm')return {lateral:sign*row*spacing,forward:-spacing*.4*(row-1)};
 return {lateral:sign*row*spacing*.82,forward:-row*spacing*.85};
}
export function formationPoint(anchor,yaw,slot){
 const fx=Math.sin(yaw),fz=Math.cos(yaw);
 return {x:anchor.x+fx*slot.forward+fz*slot.lateral,z:anchor.z+fz*slot.forward-fx*slot.lateral};
}
// Snapshot the point vehicles before movement; followers do not chase a
// moving target updated earlier in the same simulation tick.
export function tickEnemyFormations(enemies,player,dt){
 let leaders=null;
 for(const e of enemies){
  if(e.formationTarget)e.formationTarget=null;
  if(!e.formation||typeof e.formation!=='object')continue;
  if(!leaders)leaders=new Map();
  if(e.formation.role==='leader'&&e.hp>0)leaders.set(e.trafficId,e);
 }
 if(!leaders)return;
 for(const e of enemies){
  const f=e.formation;if(!f||typeof f!=='object')continue;
  f.remaining-=dt;
  const leader=leaders.get(f.leaderId);
  const near=Math.hypot(e.x-player.x,e.z-player.z)<(f.identity==='heavy'?17:14);
  if(f.remaining<=0||!leader||leader.hp<=0||leader.frozen>0||leader.warning>0||leader.chargeTime>0||leader.abilityRecovery>0||near||e.hp<=0||e.entry){e.formation=null;continue}
  if(f.role==='leader'||e.kind==='interceptor'||e.frozen>0||e.warning>0||e.chargeTime>0||e.abilityRecovery>0)continue;
  const distance=Math.hypot(e.x-leader.x,e.z-leader.z);
  if(distance>18){e.formation=null;continue}
  const yaw=leader.yaw||0,ahead=clamp(leader.velocity||0,0,12)*.25;
  e.formationTarget=formationPoint(leader,yaw,{forward:f.forward+ahead,lateral:f.lateral});
 }
}
