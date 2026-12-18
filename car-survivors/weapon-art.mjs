import {compositeSupports} from './composite-art.mjs';
import {evolutionParts,evolutionDesigns} from './evolution-art.mjs';
import {chassis} from './chassis.mjs';
import {allWeapons,weaponStats,componentStats} from './weapon-data.mjs';
// Shared authored silhouettes; local +Z is forward. Bounded immutable geometry per family.
export const weaponDesigns={"rail":[0.46,0.32,1.65,"rail"],"rear":[0.55,0.27,1.1,"twin"],"boost-arc":[0.95,0.28,0.75,"fork"],"harpoon":[0.55,0.32,1.1,"winch"],"oil":[0.75,0.4,0.7,"tank"],"broadside":[1.2,0.27,0.65,"side"],"seeker":[0.95,0.38,1.05,"rack"],"repulsor":[0.75,0.42,0.75,"dish"],"distance":[0.65,0.38,1.35,"drill"],"charge":[0.75,0.55,0.75,"battery"],"sentry":[0.85,0.36,0.85,"rack"],"revenge":[0.8,0.42,0.7,"battery"],"chain":[0.75,0.5,0.7,"fork"],"mark":[0.6,0.38,0.95,"dish"],"vortex":[0.85,0.45,0.85,"ring"],"radial":[0.85,0.3,0.85,"ring"],"gun":[0.35,0.23,1.25,"single"],"rocket":[0.65,0.34,1.1,"twin"],"scatter":[0.75,0.22,0.95,"twin"],"mine":[0.75,0.26,0.85,"rack"],"drone":[0.85,0.24,0.8,"rack"],"saw":[0.65,0.19,0.85,"saw"],"ricochet":[0.43,0.25,1.25,"single"],"tesla":[0.62,0.45,0.7,"fork"],"cleaver":[1.65,0.12,0.5,"blade"],"mortar":[0.52,0.48,0.95,"single"],"fuel":[0.65,0.38,0.8,"tank"],"cryo":[0.6,0.35,0.95,"rail"],"shield":[0.65,0.25,0.65,"dish"],"pulse":[0.68,0.35,0.68,"ring"]};
const cache=new Map();
export function weaponArt(behavior,advanced=false){const key=behavior+':'+advanced;if(cache.has(key))return cache.get(key);const [w,h,l,kit]=weaponDesigns[behavior]||weaponDesigns.gun,p=[],add=(x,y,z,w,h,l,role='mount')=>p.push(Object.freeze({x,y,z,w,h,l,role}));add(0,0,0,w*.82,h*.65,l*.58);const barrel=(x,z=0)=>{add(x,h*.23,z+l*.25,w*.22,h*.35,l*.85,'barrel');add(x,h*.23,z+l*.7,w*.29,h*.45,.09,'muzzle')};if(kit==='single')barrel(0);else if(kit==='twin'){barrel(-w*.23);barrel(w*.23)}else if(kit==='rail'){for(const x of [-w*.3,w*.3])add(x,h*.2,l*.24,w*.2,h*.36,l*.95,'barrel');add(0,h*.24,l*.28,w*.16,h*.18,l*.78,'core');add(0,h*.18,-l*.25,w*.8,h*.7,l*.28)}else if(kit==='fork'){for(const x of [-w*.36,w*.36]){add(x,h*.35,l*.17,w*.16,h*.6,l*.8,'barrel');add(x,h*.55,l*.55,w*.24,h*.18,.14,'core')}add(0,h*.4,-l*.2,w*.55,h*.35,l*.25,'core')}else if(kit==='winch'){add(0,h*.35,0,w*.82,h*.5,l*.4,'barrel');add(0,h*.2,l*.5,w*.17,h*.18,l*.75,'barrel');add(0,h*.2,l*.88,w*.7,h*.25,.1,'blade')}else if(kit==='tank'||kit==='battery'){for(const x of [-w*.25,w*.25]){add(x,h*.35,0,w*.4,h*.7,l*.68,'barrel');add(x,h*.69,0,w*.24,.06,l*.35,'core')}add(0,h*.1,-l*.46,w*.8,h*.3,.18,'muzzle')}else if(kit==='side'||kit==='blade'){for(const x of [-w*.44,w*.44]){add(x,h*.12,0,w*.45,h*.25,l*.82,kit==='blade'?'blade':'barrel');add(x*1.5,h*.12,0,.08,h*.4,l*.72,'muzzle')}}else if(kit==='rack'){for(const x of [-w*.28,0,w*.28]){add(x,h*.3,l*.12,w*.24,h*.7,l*.85,'barrel');add(x,h*.35,l*.6,w*.16,h*.4,.08,'core')}}else if(kit==='drill'||kit==='saw'){add(0,h*.24,l*.4,w*.8,h*.55,l*.8,'blade');for(const x of [-w*.28,w*.28])add(x,h*.3,l*.55,w*.13,h*.28,l*.55,'muzzle');add(0,h*.5,0,w*.35,h*.25,l*.35,'core')}else{for(const x of [-w*.32,w*.32])add(x,h*.26,0,w*.18,h*.5,l*.75,'barrel');for(const z of [-l*.32,l*.32])add(0,h*.26,z,w*.65,h*.5,l*.14,'barrel');add(0,h*.43,0,w*.42,h*.3,l*.42,'core')}if(advanced)add(0,h*.76,-l*.12,w*.65,.065,l*.35,'evolution');const result=Object.freeze(p);cache.set(key,result);return result}
export function attachmentColor(role,color){return role==='core'?color:role==='evolution'?0xd8b2ff:role==='blade'?0xb9b2b0:role==='muzzle'?0x29252b:role==='barrel'?0x827980:0x49434c}
export function markVisual(e,time){if(!e.wreckMark||e.hp<=0)return null;return {x:e.x,z:e.z,radius:Math.max(.8,(e.size||1)*1.3),alpha:.55+.35*Math.sin(time*8),color:0xff5149}}

// Composite assemblies share a mounting plate but each attack retains its own silhouette and aim.
const assemblyCache=new Map();
export function weaponAssembly(id){if(assemblyCache.has(id))return assemblyCache.get(id);const def=allWeapons.find(w=>w.id===id);if(!def)return [];const components=def.components||[id],n=components.length;const modules=components.map((component,i)=>{const d=allWeapons.find(w=>w.id===component),behavior=d.behavior;const scale=n===1?1:n===2?.62:n===3?.49:.43;const x=n===1?0:n===2?(i-.5)*.65:(i%2-.5)*.60;const z=n<=2?0:(Math.floor(i/2)-.5)*.75;return Object.freeze({id:component,behavior,x,z,scale,parts:evolutionParts(component,weaponDesigns[behavior])||weaponArt(behavior,def.advanced||d.advanced)})});const result=Object.freeze(modules);assemblyCache.set(id,result);return result}
export const ATTACHMENT_PART_CAP=192;

// Shared chassis-relative physical installation, independent of attack simulation.
const regionFor={distance:'front','boost-arc':'front',cleaver:'flanks',broadside:'flanks',rear:'rear',fuel:'rear',oil:'rear',mine:'rear'};
const mountCache=new Map();
export function weaponMounts(weapons,c){const key=JSON.stringify([c, weapons.slice(0,6).map(w=>w.id)]);if(mountCache.has(key))return mountCache.get(key);
 const groups=new Map();for(const w of weapons.slice(0,6))for(const m of weaponAssembly(w.id)){const region=regionFor[m.behavior]||'roof';if(!groups.has(region))groups.set(region,[]);groups.get(region).push({...m,owner:w.id,region})}
 const out=[];for(const [region,group] of groups)for(const [i,m] of group.entries()){
 const n=group.length,lane=(i+.5)/n-.5,bodyTop=c.bodyY+c.height/2,roof=c.cabinY+c.cabinHeight/2;
 let x=0,y=roof+.12,z=c.cabinZ,k=m.scale;
 if(region==='roof'){const cols=Math.min(3,n),rows=Math.ceil(n/cols);x=((i%cols+.5)/cols-.5)*c.cabinWidth*.84;z+=((Math.floor(i/cols)+.5)/rows-.5)*c.cabinLength*.9;k*=Math.min(1,c.cabinWidth/(cols*.78),c.cabinLength/(rows*.86))}
 else if(region==='front'){x=lane*c.width*.9;y=c.bodyY;z=c.length/2+.20;k*=Math.min(1,c.width/(n*.95))}
 else if(region==='rear'){x=lane*c.width*.85;y=bodyTop+.08;z=-c.length/2+.18;k*=Math.min(1,c.width/(n*.8))}
 else {y=c.bodyY;z=lane*c.length*.7;k*=Math.min(1,c.length/(n*.75))}
 if(region==='flanks'){for(const side of [-1,1]){const parts=m.parts.filter(p=>p.x*side>0).map(p=>({...p,x:p.x-side*.65}));out.push({...m,x:side*(c.width/2+.17),y,z,scale:k,parts:parts.length?parts:m.parts,yawOffset:0,fixed:true,side})}}
 else out.push({...m,x,y,z,scale:k,yawOffset:m.behavior==='rear'?Math.PI:0,fixed:region!=='roof'});
 }const result=Object.freeze([...out,...compositeSupports(out,c)]);if(mountCache.size>=96)mountCache.delete(mountCache.keys().next().value);mountCache.set(key,result);return result;
}

const clamp01=x=>Math.max(0,Math.min(1,x));
export function mechanicalPose(m,s){
 const kind=m.behavior;if(!['cleaver','distance','saw','harpoon'].includes(kind))return m;
 const fx=(s.combatFX||[]).findLast(e=>e.kind===kind&&(kind==='cleaver'?e.shape==='arc':kind==='distance'?e.shape==='burst':kind==='saw'?e.shape==='line':e.shape==='beam'));
 const t=fx?clamp01(1-fx.life/fx.total):1,engage=fx?Math.sin(Math.PI*t):0;
 if(kind==='cleaver'){
  const side=m.side||1,angle=side*(fx?-.7+1.4*t:0),reach=.22+engage*.95;
  const parts=[{x:0,y:0,z:0,w:.30,h:.24,l:.58,role:'mount'},
   {x:side*reach*.5,y:.02,z:0,w:reach+.15,h:.12,l:.20,role:'barrel'},
   {x:side*reach,y:0,z:0,w:.32,h:.12,l:.86,role:'blade',yaw:angle},
   {x:side*(reach+.12),y:0,z:.12,w:.16,h:.08,l:.56,role:'blade',yaw:angle}];
  if(m.id==='bloodsteel'){for(const p of parts)if(p.role==='blade'){p.l*=1.35;p.w*=1.2;p.color=0xe79c90}parts.push({x:0,y:.16,z:0,w:.25,h:.06,l:.32,role:'core',color:0x86edb1});}
  return {...m,parts};
 }
 if(kind==='distance'){
  const parts=m.parts.map(p=>p.role==='blade'?{...p,z:p.z+engage*.62,w:p.w*(1+.12*engage),yaw:Math.sin(s.time*32)*.18*engage}:p);
  return {...m,parts};
 }
 if(kind==='saw'){
  const launched=(s.shots||[]).some(b=>b.kind==='saw'&&b.source===m.owner&&b.life>0);
  return {...m,parts:m.parts.map(p=>p.role==='blade'?{...p,z:p.z-engage*.24,y:p.y*(launched?.65:1),h:p.h*(launched?.35:1)}:p)};
 }
 return {...m,parts:m.parts.map(p=>p.role==='barrel'?{...p,z:p.z-engage*.22}:p)};
}
// A visible toothed disc follows the actual projectile, including its returning leg.
export function sawVisual(b,time){
 const angle=time*22+(b.returning?-1:1)*b.life*3,r=.38;
 return {angle,r,teeth:Array.from({length:8},(_,i)=>{const a=angle+i*Math.PI/4;return {x:b.x+Math.cos(a)*r,z:b.z+Math.sin(a)*r,yaw:Math.PI/2-a}})};
}

 // Read-only presentation of actual activation state. Composite displays use their shared controller charge.
 export function chargeReadout(m,s){
 if(!['charge','distance','revenge','boost-arc','fuel'].includes(m.behavior))return null;
 const w=(s.weapons||[]).find(w=>w.id===m.owner);if(!w)return null;
 if(w.id==='road-hammer'||w.id==='redline'){const v=weaponStats(w.id,w.rank,s.stats);return {fraction:clamp01(w.id==='road-hammer'?(w.hammerCharge||0)/v.chargeDistance:w.charge||0),enabled:s.engine!=='off'&&s.engine!=='cranking',color:w.id==='redline'?(w.redlineField?0xff6633:w.redlinePhase==='impact'?0xffb347:w.redlinePhase==='boost'?0x84cfff:0xe6b482):0x84cfff}}
 const part=componentStats(w.id,w.rank,s.stats).find(p=>p.id===m.id);
 const v=part?.stats||weaponStats(w.id,w.rank,s.stats),state=part?w.componentState?.[m.id]:w;
 const kind=m.behavior;
 if(kind==='fuel'&&w.id===m.id&&v.fuelChargeDistance)return {fraction:state?.fuelActive>0?1:clamp01((state?.fuelCharge||0)/v.fuelChargeDistance),enabled:s.engine!=='off'&&s.engine!=='cranking',color:state?.fuelActive>0?0xff843e:0xd6ae67};
 if(kind==='charge'||kind==='distance')return {fraction:clamp01((state?.charge||0)/v.interval),enabled:s.engine!=='off'&&s.engine!=='cranking',color:kind==='charge'?0x84cfff:0xe6b482};
 if(kind==='revenge')return {fraction:clamp01(((s.metrics?.damageTaken||0)-(state?.lastDamage??s.metrics?.damageTaken??0))*(s.stats.revengeGain||1)/4),enabled:!(state?.cooldown>0),color:0xff8067};
 if(kind==='boost-arc')return {fraction:s.boosting?1:0,enabled:!!s.boosting,color:0x67baff};
 return null;
 }
 export function energizedPose(m,s){
 const pose=mechanicalPose(m,s),readout=chargeReadout(m,s);
 if(!readout)return pose;
 const active=(s.combatFX||[]).some(e=>e.kind===m.behavior&&(e.shape==='burst'||e.shape==='beam'));
 const level=active?1:readout.fraction;
 // Three charge segments replace the original core; cap added parts.
 const base=pose.parts.filter(p=>p.role!=='core'),core=pose.parts.find(p=>p.role==='core');
 if(!core)return pose;
 for(let i=0;i<3;i++){const filled=level>=((i+1)/3)-.001;const color=filled?(readout.enabled||active?readout.color:0xb18c57):0x353e48;
 base.push({...core,x:core.x+(i-1)*core.w/3,w:core.w*.28,color,role:'core'});
 }
 return {...pose,parts:base};
 }

const ballisticKinds=new Set(['gun','scatter','rocket','ricochet','rear','broadside','seeker','mortar','rail']);
export function ballisticPose(m,s){
 if(m.id==='buckshot-storm'){
  const w=s.weapons.find(w=>w.id===m.owner),v=weaponStats(m.id,w?.rank||1,s.stats),phase=w?.rotorPhase??(Math.PI/2-s.p.yaw);
  const parts=[{x:0,y:0,z:0,w:.68,h:.24,l:.68,role:'mount'},{x:0,y:.23,z:0,w:.32,h:.19,l:.32,role:'core',color:0xf4bb7b}];
  for(let i=0;i<v.barrels;i++){const a=i*Math.PI*2/v.barrels;for(const [r,length,role] of [[.43,.65,'barrel'],[.78,.1,'muzzle']])parts.push({x:Math.sin(a)*r,y:.13,z:Math.cos(a)*r,w:.17,h:.15,l:length,role,yaw:a})}
  return {...m,fixed:true,yawOffset:Math.PI/2-phase-s.p.yaw,parts}
 }
 let pose=energizedPose(m,s);
 const w=s.weapons.find(w=>w.id===m.owner);
 if(w&&m.id===w.id&&!m.fixed&&Number.isFinite(w.visualAim))pose={...pose,fixed:true,yawOffset:Math.PI/2-w.visualAim-s.p.yaw};
 if(m.id==='gun'&&w?.reloading&&w.cooldown>0){
  const reload=weaponStats(w.id,w.rank,s.stats).reload,t=clamp01(1-w.cooldown/reload),slide=Math.sin(Math.PI*t);
  pose={...pose,parts:pose.parts.map(p=>p.role==='mount'?{...p,y:p.y+slide*.10,color:0x756b60}:p.role==='barrel'||p.role==='muzzle'?{...p,z:p.z-slide*.20,color:p.role==='muzzle'?0x29252b:p.color}:p)};
 }
 if(!ballisticKinds.has(m.behavior))return pose;
 const fx=(s.combatFX||[]).findLast(e=>e.kind===m.behavior&&e.muzzle&&(!e.owner||e.owner===m.owner));
 if(!fx)return pose;
 const yaw=fx.angle,heading=Math.PI/2-s.p.yaw;
 if(m.behavior==='broadside'&&Math.sign(Math.sin(heading-yaw))!==m.side)return pose;
 const recoil=(1-clamp01(1-fx.life/fx.total))*({gun:.16,scatter:.26,rocket:.29,ricochet:.18,rear:.19,broadside:.18,seeker:.12,mortar:.30,rail:.09}[m.behavior]||.20);
 return {...pose,parts:pose.parts.map(p=>p.role==='barrel'||p.role==='muzzle'?{...p,x:m.behavior==='broadside'?p.x-m.side*recoil:p.x,z:m.behavior==='broadside'?p.z:p.z-recoil,color:p.role==='muzzle'?0xffca83:p.color}:p)};
}
export function muzzleOrigin(s,kind,a,owner){
 const p=s.p,heading=p.yaw||0,c=chassis(p.chassisId),mounts=weaponMounts(s.weapons||[],c).filter(m=>m.behavior===kind&&(!owner||m.owner===owner));
 const side=Math.sign(Math.sin(Math.PI/2-heading-a)),m=mounts.find(m=>kind!=='broadside'||m.side===side)||mounts[0];
 if(!m)return {x:p.x,z:p.z,y:.6};
 const scale=p.size||1,k=m.scale,co=Math.cos(heading),si=Math.sin(heading),yaw=Math.PI/2-a;
 const tips=m.parts.filter(q=>q.role==='muzzle'||q.role==='barrel'),reach=(m.id==='buckshot-storm'?.83:Math.max(.15,...tips.map(q=>q.z+q.l/2)))*k;
 return {x:p.x+(m.x*co+m.z*si+Math.sin(yaw)*reach)*scale,z:p.z+(-m.x*si+m.z*co+Math.cos(yaw)*reach)*scale,y:(m.y+.12*k)*scale};
}
