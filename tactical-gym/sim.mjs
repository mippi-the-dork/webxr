// The renderer, input and AR providers consume this simulation; none own game state.
export const SIZE=7, MAX_HEIGHT=2, MAX_AP=2;
export const DIRS=[[0,-1],[1,0],[0,1],[-1,0]];
export const CLASSES={
 vanguard:{name:'Vanguard',hp:12,actions:['move','strike','shove'],description:'Controls space with strikes and displacements.'},
 ranger:{name:'Ranger',hp:8,actions:['move','shoot','reposition'],description:'Exploits firing lanes and elevation.'},
 geomancer:{name:'Geomancer',hp:9,actions:['move','raise','lower'],description:'Changes the battlefield for the whole squad.'},
 bulwark:{name:'Bulwark',hp:9,actions:['move','strike'],description:'Frontal shield reduces direct damage by 2.'},
 marksman:{name:'Marksman',hp:6,actions:['move','shoot'],description:'Seeks firing lanes and higher ground.'}
};
export const ACTIONS={
 move:{name:'Move',cost:1,range:3,target:'tile',description:'Walk up to 3 tiles; climb or descend one level per step.'},
 strike:{name:'Strike',cost:1,range:1,target:'enemy',damage:3,description:'Deal 3 damage to an adjacent foe within one elevation level.'},
 shove:{name:'Shove',cost:1,range:1,target:'unit',damage:1,description:'Push an adjacent unit one tile; collisions and falls deal damage. Can push allies.'},
 shoot:{name:'Shoot',cost:1,range:4,target:'enemy',damage:3,description:'Deal 3 damage along a clear firing line within 4 tiles.'},
 reposition:{name:'Reposition',cost:1,range:4,target:'tile',description:'Traverse up to 4 tiles, including steps of two levels.'},
 raise:{name:'Raise',cost:1,range:3,target:'terrain',delta:1,description:'Raise a mutable tile by one level, carrying its occupant.'},
 lower:{name:'Lower',cost:1,range:3,target:'terrain',delta:-1,description:'Lower a mutable tile by one level, carrying its occupant.'}
};
export const copy=x=>structuredClone(x);
export const key=(x,z)=>z*SIZE+x;
export const coords=i=>[i%SIZE,Math.floor(i/SIZE)];
export const inBounds=(x,z)=>x>=0&&z>=0&&x<SIZE&&z<SIZE;
export function distance(a,b){const [x,z]=coords(a),[u,v]=coords(b);return Math.abs(x-u)+Math.abs(z-v);}
export const tile=(s,i)=>s.tiles[i];
export const alive=s=>s.units.filter(u=>u.hp>0);
export const occupant=(s,i)=>alive(s).find(u=>u.pos===i);
export const unit=(s,id)=>s.units.find(u=>u.id===id);
export function facing(a,b){const [x,z]=coords(a),[u,v]=coords(b);return Math.abs(u-x)>Math.abs(v-z)?(u>x?1:3):(v>z?2:0);}
function makeUnit(id,kind,team,x,z,face){return {id,kind,team,pos:key(x,z),hp:CLASSES[kind].hp,ap:MAX_AP,face};}
export function legacyEncounter(){
 const heights=[
  0,0,0,1,1,2,2,
  0,0,0,1,1,2,2,
  0,0,0,0,1,1,1,
  0,0,0,0,0,0,1,
  0,0,1,1,0,0,0,
  0,0,1,1,0,0,0,
  0,0,0,0,0,0,0
 ];
 const tiles=heights.map((h,i)=>({h,surface:[key(3,2),key(3,3),key(3,4)].includes(i)?'water':'grass',wall:[key(2,2),key(4,3)].includes(i),immutable:[key(2,2),key(4,3)].includes(i)}));
 return {version:1,encounter:'legacy',tiles,units:[makeUnit('v','vanguard','player',1,5,0),makeUnit('r','ranger','player',2,5,0),makeUnit('g','geomancer','player',1,6,0),makeUnit('b','bulwark','enemy',3,3,2),makeUnit('m','marksman','enemy',5,1,2),makeUnit('b2','bulwark','enemy',4,2,2)],round:1,phase:'player',outcome:null,events:[],stats:{actions:0,moves:0,terrain:0,shoves:0,fallDamage:0,damage:0},undo:null};
}
// Opening battle: a blocked firing lane and a shielded enemy on a ledge.
export function fresh(){
 const s=legacyEncounter();s.encounter='ridge-crossing';
 for(const t of s.tiles){t.h=0;t.wall=false;t.immutable=false;t.surface='grass';}
 for(const [x,z,h] of [[1,4,0],[2,4,1],[3,4,0],[4,4,0],[1,2,1],[2,2,1],[2,3,1],[3,2,1],[4,2,1],[5,2,1],[5,1,1],[3,1,1],[4,1,1]])s.tiles[key(x,z)].h=h;
 for(const [x,z] of [[3,3],[3,4],[3,5]])s.tiles[key(x,z)].surface='water';
 Object.assign(unit(s,'v'),{pos:key(1,2),face:1});
 Object.assign(unit(s,'r'),{pos:key(1,4),face:1});
 Object.assign(unit(s,'g'),{pos:key(1,3),face:1});
 Object.assign(unit(s,'b'),{pos:key(2,2),face:3});
 Object.assign(unit(s,'m'),{pos:key(4,4),face:3});
 Object.assign(unit(s,'b2'),{pos:key(5,1),face:3,hp:0});
 return s;
}
export function reachable(s,u,action='move'){
 const spec=ACTIONS[action],maxStep=action==='reposition'?2:1, paths=new Map([[u.pos,[]]]),queue=[u.pos];
 while(queue.length){const p=queue.shift(),path=paths.get(p);if(path.length>=spec.range)continue;
  const [x,z]=coords(p);for(const [dx,dz] of DIRS){const nx=x+dx,nz=z+dz;if(!inBounds(nx,nz))continue;const n=key(nx,nz);
   if(paths.has(n)||tile(s,n).wall||occupant(s,n)||Math.abs(tile(s,n).h-tile(s,p).h)>maxStep)continue;
   paths.set(n,[...path,n]);queue.push(n);
  }
 }paths.delete(u.pos);return paths;
}
// Exact interval of a center-to-center ray through each tile footprint; test
// the lowest ray height across the interval against the solid column.
export function clearLine(s,a,b){
 if(a===b)return true;const [ax,az]=coords(a),[bx,bz]=coords(b),dx=bx-ax,dz=bz-az;
 const ay=tile(s,a).h+.85,by=tile(s,b).h+.85;
 for(let i=0;i<s.tiles.length;i++){if(i===a||i===b)continue;const [x,z]=coords(i);let lo=0,hi=1;
  for(const [p,d,c] of [[ax,dx,x],[az,dz,z]]){if(d===0){if(Math.abs(p-c)>.5){lo=1;hi=0;}continue;}
   const t1=(c-.5-p)/d,t2=(c+.5-p)/d;lo=Math.max(lo,Math.min(t1,t2));hi=Math.min(hi,Math.max(t1,t2));}
  if(lo>hi||hi<=0||lo>=1)continue;
  const top=tile(s,i).h+(tile(s,i).wall?1.5:0);
  if(top>=Math.min(ay+(by-ay)*lo,ay+(by-ay)*hi)-1e-9)return false;
 }return true;
}
export function reason(s,id,action,target){
 const u=unit(s,id),a=ACTIONS[action];if(s.outcome)return 'Encounter finished';
 if(!u||u.hp<=0||!a||!CLASSES[u.kind].actions.includes(action))return 'Action unavailable';
 if(u.team!==s.phase)return 'Not this unit’s phase';
 if(u.ap<a.cost)return 'Not enough AP';
 if(!Number.isInteger(target)||target<0||target>=s.tiles.length)return 'Outside battlefield';
 if(action==='move'||action==='reposition')return reachable(s,u,action).has(target)?null:'No legal path within range';
 const d=distance(u.pos,target),v=occupant(s,target),t=tile(s,target);
 if(d>a.range)return 'Out of range';
 if(a.target==='terrain'){
  if(t.immutable||t.wall)return 'Terrain is fixed';
  if(t.h+a.delta<0||t.h+a.delta>MAX_HEIGHT)return 'Elevation limit';
  return null;
 }
 if(!v||v.id===id||(a.target==='enemy'&&v.team===u.team))return 'Invalid unit target';
 if(action==='shoot')return clearLine(s,u.pos,target)?null:'Firing line blocked';
 if(d!==1||Math.abs(tile(s,u.pos).h-t.h)>1)return 'Target is not adjacent at a reachable height';
 return null;
}
export function targets(s,id,action){return s.tiles.map((_,i)=>i).filter(i=>reason(s,id,action,i)===null);}
function event(s,type,message,detail={}){s.events.push({type,message,...detail});if(s.events.length>80)s.events.shift();}
function damage(s,v,n,source,{direct=false}={}){
 const amount=Math.min(v.hp,Math.max(0,n-(direct&&v.kind==='bulwark'&&v.face===facing(v.pos,source.pos)?2:0)));
 v.hp-=amount;s.stats.damage+=amount;event(s,'damage',CLASSES[v.kind].name+' takes '+amount+' damage',{id:v.id,amount});
 if(v.hp===0)event(s,'death',CLASSES[v.kind].name+' defeated',{id:v.id});
 return amount;
}
function checkOutcome(s){if(!alive(s).some(u=>u.team==='player'))s.outcome='defeat';else if(!alive(s).some(u=>u.team==='enemy'))s.outcome='victory';}
export function act(s,id,action,target){
 const error=reason(s,id,action,target);if(error)return {ok:false,error};
 const u=unit(s,id),a=ACTIONS[action],v=occupant(s,target);
 if(action==='move'||action==='reposition'){s.undo=u.team==='player'?{id,pos:u.pos,face:u.face,ap:u.ap,events:copy(s.events),stats:copy(s.stats)}:null;}
 else s.undo=null;
 u.ap-=a.cost;s.stats.actions++;event(s,'action',CLASSES[u.kind].name+' uses '+a.name,{id,action,target});
 if(a.target==='tile'){const path=reachable(s,u,action).get(target);u.face=facing(path.at(-2)??u.pos,target);u.pos=target;s.stats.moves++;}
 else if(a.target==='terrain'){tile(s,target).h+=a.delta;s.stats.terrain++;event(s,'terrain','Elevation is now '+tile(s,target).h,{target});}
 else{
  u.face=facing(u.pos,target);damage(s,v,a.damage,u,{direct:action!=='shove'});
  if(action==='shove'){s.stats.shoves++;if(v.hp>0){
   const [x,z]=coords(target),[dx,dz]=DIRS[u.face],nx=x+dx,nz=z+dz;
   if(!inBounds(nx,nz)){damage(s,v,3,u);event(s,'edge','Edge impact: '+CLASSES[v.kind].name);}
   else{const dest=key(nx,nz),blocker=occupant(s,dest),drop=tile(s,target).h-tile(s,dest).h;
    if(tile(s,dest).wall||blocker||drop<0){damage(s,v,2,u);if(blocker)damage(s,blocker,1,u);event(s,'collision','Blocked displacement');}
    else {v.pos=dest;event(s,'push',CLASSES[v.kind].name+' displaced',{id:v.id,target:dest});if(drop>0){const n=damage(s,v,drop*2,u);s.stats.fallDamage+=n;event(s,'fall','Fall from '+drop+' level(s)');}}
   }
  }}
 }
 checkOutcome(s);return {ok:true};
}
// Immediate consequence only. No enemy turns, advice, or mutation of live state.
export function previewAction(s,id,action,target){
 const error=reason(s,id,action,target);if(error)return {ok:false,error};
 const next=copy(s);next.events=[];act(next,id,action,target);
 const impacts=next.events.filter(e=>e.type!=='action');
 const damage=impacts.filter(e=>e.type==='damage').reduce((n,e)=>n+e.amount,0);
 let summary=impacts.map(e=>e.message).join(' · ');
 if(ACTIONS[action].target==='tile'){
  const path=reachable(s,unit(s,id),action).get(target);
  summary=path.length+' step'+(path.length===1?'':'s')+' · Elevation '+tile(s,target).h;
 }
 if(ACTIONS[action].target==='terrain'){
  const lanes=state=>new Set(alive(state).filter(u=>u.team===s.phase&&CLASSES[u.kind].actions.includes('shoot')).flatMap(u=>alive(state).filter(v=>v.team!==u.team&&distance(u.pos,v.pos)<=ACTIONS.shoot.range&&clearLine(state,u.pos,v.pos)).map(v=>u.id+':'+v.id)));
  const before=lanes(s),after=lanes(next),opened=[...after].filter(k=>!before.has(k)).length,closed=[...before].filter(k=>!after.has(k)).length;
  if(opened)summary+=' · Opens '+opened+' firing lane'+(opened===1?'':'s');
  if(closed)summary+=' · Blocks '+closed+' firing lane'+(closed===1?'':'s');
 }
 const targetId=occupant(s,target)?.id;const targetDamage=impacts.filter(e=>e.type==='damage'&&e.id===targetId).reduce((n,e)=>n+e.amount,0);
 return {ok:true,summary,damage,targetDamage,impacts};
}
export function undoMove(s){if(!s.undo||s.phase!=='player'||s.outcome)return false;const snap=s.undo,u=unit(s,snap.id);Object.assign(u,{pos:snap.pos,face:snap.face,ap:snap.ap});s.events=snap.events;s.stats=snap.stats;s.undo=null;return true;}
export function orient(s,id,face){const u=unit(s,id);if(s.phase!=='player'||s.outcome||!u||u.team!=='player'||u.hp<=0||!Number.isInteger(face)||face<0||face>3)return false;s.undo=null;u.face=face;return true;}
export function beginEnemy(s){if(s.phase!=='player'||s.outcome)return false;s.undo=null;s.phase='enemy';for(const u of alive(s))if(u.team==='enemy')u.ap=MAX_AP;event(s,'phase','Enemy phase');return true;}
export function enemyAction(s){
 if(s.phase!=='enemy'||s.outcome)return null;
 const u=alive(s).find(u=>u.team==='enemy'&&u.ap>0);if(!u){s.round++;s.phase='player';for(const v of alive(s))if(v.team==='player')v.ap=MAX_AP;event(s,'phase','Round '+s.round);return null;}
 const attack=u.kind==='marksman'?'shoot':'strike',foes=alive(s).filter(v=>v.team==='player');
 const aim=foes.filter(v=>!reason(s,u.id,attack,v.pos)).sort((a,b)=>a.hp-b.hp||a.id.localeCompare(b.id))[0];
 if(aim){act(s,u.id,attack,aim.pos);return {id:u.id,action:attack};}
 const moves=[...reachable(s,u).keys()],range=ACTIONS[attack].range;
 // Score legal positions by attack availability, distance and role; prefer stable ties.
 const score=p=>{const shot=foes.some(v=>distance(p,v.pos)<=range&&(attack==='shoot'?clearLine(s,p,v.pos):distance(p,v.pos)===1&&Math.abs(tile(s,p).h-tile(s,v.pos).h)<=1));
  return (shot?100:0)-Math.min(...foes.map(v=>distance(p,v.pos)))*5+(attack==='shoot'?tile(s,p).h*3:0);};
 moves.sort((a,b)=>score(b)-score(a)||a-b);
 if(moves.length&&score(moves[0])>score(u.pos)){act(s,u.id,'move',moves[0]);return {id:u.id,action:'move'};}
 // Route around terrain instead of waiting indefinitely at a local scoring minimum.
 if(moves.length){const goal=foes.map(v=>v.pos);const q=[u.pos],seen=new Set(q),first=new Map();let chosen=null;
  while(q.length){const p=q.shift();if(p!==u.pos&&goal.some(g=>distance(p,g)<=range&&(attack==='shoot'?clearLine(s,p,g):distance(p,g)===1&&Math.abs(tile(s,p).h-tile(s,g).h)<=1))){chosen=first.get(p);break;}
   const [x,z]=coords(p);for(const [dx,dz] of DIRS){if(!inBounds(x+dx,z+dz))continue;const n=key(x+dx,z+dz);if(seen.has(n)||occupant(s,n)||tile(s,n).wall||Math.abs(tile(s,p).h-tile(s,n).h)>1)continue;seen.add(n);first.set(n,p===u.pos?n:first.get(p));q.push(n);}
  }
  if(chosen!==null&&moves.includes(chosen)){act(s,u.id,'move',chosen);return {id:u.id,action:'move'};}
 }
 u.ap=0;event(s,'wait',CLASSES[u.kind].name+' holds position');return {id:u.id,action:'wait'};
}
export function endRound(s){if(!beginEnemy(s))return false;while(s.phase==='enemy'&&!s.outcome)enemyAction(s);return true;}
export function fixture(name){if(name==='crossfire'){const s=fresh();s.encounter='crossfire';unit(s,'b2').hp=CLASSES.bulwark.hp;return s;}const s=legacyEncounter();if(name==='legacy')return s;s.encounter=name;if(name==='ledge'){s.units.forEach(u=>u.hp=0);Object.assign(unit(s,'v'),{hp:12,pos:key(2,4)});Object.assign(unit(s,'b'),{hp:9,pos:key(3,4),face:3});s.tiles[key(4,4)].h=0;}
 if(name==='sight'){s.units.forEach(u=>u.hp=0);Object.assign(unit(s,'r'),{hp:8,pos:key(1,2)});Object.assign(unit(s,'m'),{hp:6,pos:key(3,2)});}
 if(name==='terrain'){s.units.forEach(u=>u.hp=0);Object.assign(unit(s,'g'),{hp:9,pos:key(1,4)});Object.assign(unit(s,'r'),{hp:8,pos:key(2,4)});Object.assign(unit(s,'m'),{hp:6,pos:key(5,4)});}
 if(name==='ridge'){s.units.forEach(u=>u.hp=0);Object.assign(unit(s,'r'),{hp:8,pos:key(1,4)});Object.assign(unit(s,'g'),{hp:9,pos:key(1,5)});Object.assign(unit(s,'m'),{hp:6,pos:key(4,4)});for(const [x,z,h] of [[1,4,0],[2,4,1],[3,4,0],[4,4,0]])s.tiles[key(x,z)].h=h;}
 if(name==='collision'){s.units.forEach(u=>u.hp=0);Object.assign(unit(s,'v'),{hp:12,pos:key(1,4)});Object.assign(unit(s,'b'),{hp:9,pos:key(2,4),face:3});Object.assign(unit(s,'m'),{hp:6,pos:key(3,4)});for(const x of [1,2,3])s.tiles[key(x,4)].h=1;}
 return s;}
export const SAVE_KEY='webxr-tactical-gym-v1';
export function validSave(s){
 return s?.version===1&&s.tiles?.length===49&&s.tiles.every(t=>Number.isInteger(t.h)&&t.h>=0&&t.h<=2&&typeof t.wall==='boolean'&&typeof t.immutable==='boolean'&&['grass','water'].includes(t.surface))&&Array.isArray(s.units)&&s.units.length===6&&new Set(s.units.map(u=>u.id)).size===6&&s.units.every(u=>CLASSES[u.kind]&&Number.isInteger(u.pos)&&u.pos>=0&&u.pos<49&&Number.isInteger(u.hp)&&u.hp>=0&&u.hp<=CLASSES[u.kind].hp&&Number.isInteger(u.ap)&&u.ap>=0&&u.ap<=2&&Number.isInteger(u.face)&&u.face>=0&&u.face<4&&['enemy','player'].includes(u.team))&&new Set(alive(s).map(u=>u.pos)).size===alive(s).length&&alive(s).every(u=>!tile(s,u.pos).wall)&&['player','enemy'].includes(s.phase)&&[null,'victory','defeat'].includes(s.outcome)&&Number.isInteger(s.round)&&s.round>=1&&Array.isArray(s.events)&&s.stats&&Object.keys(fresh().stats).every(k=>Number.isFinite(s.stats[k]));
}
