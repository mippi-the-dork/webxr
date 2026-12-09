import {isBonusWave,bonusWave,bonusLevelIndex,bonusOrderIndex,bonusOrder,BONUS_PER_LEVEL} from './bonus-orders.mjs';
import {LEVEL_DEFS} from './campaign.mjs';
export const TYPES={mango:{name:'Mango',color:0xffd34e,cost:1,beat:1},blackberry:{name:'Blackberry',color:0x9966e8,cost:2,beat:1},apple:{name:'Apple',color:0x81d65a,cost:1,beat:2},strawberry:{name:'Strawberry',color:0xff6c98,cost:2,beat:2},blueberry:{name:'Blueberry',color:0x4ba5ff,cost:1,beat:3},tangerine:{name:'Tangerine',color:0xff8a35,cost:2,beat:3},cherry:{name:'Cherry',color:0xf33145,cost:1,beat:4},reclaim:{name:'Unscooper',color:0xc4cfda,cost:2,beat:4}};
export const BEAT=1, UPGRADE=3, UNDO=8;
export const PLAN_BUILD_SECONDS=.35;
export const constructionClock=g=>g.pulse+g.beatTime/BEAT;
const planningFinish=g=>constructionClock(g)+PLAN_BUILD_SECONDS/BEAT;
const buildFinish=(g,type,action)=>g.phase==='run'?(action==='upgrade'?g.pulse+UPGRADE:nextSegmentActivation(g.pulse,type)):planningFinish(g);
// On returning to planning, never wait through a production-length build.
export function expeditePlanning(g){if(!['plan','failed'].includes(g.phase))return;const now=constructionClock(g),end=planningFinish(g);for(const m of g.machines)if(m&&!m.fixed&&m.finish>end){m.begin=now;m.finish=end;}}
export const CYCLE=4;
export const flavorOf=k=>String(k).replace(/^dirty:/,'');
export const isDirty=k=>String(k).startsWith('dirty:');
export const beatNumber=p=>((p-1)%CYCLE+CYCLE)%CYCLE+1;
export function segmentTiming(p,fraction=0){const beat=p>0?beatNumber(p):0;const progress=(p%CYCLE+Math.max(0,Math.min(1,fraction)))/CYCLE;return {progress,flashes:Array.from({length:CYCLE},(_,i)=>beat===i+1?Math.max(0,1-fraction/.24):0)};}
export const firesOn=(m,p)=>p>0&&beatNumber(p)===TYPES[m.type].beat;
export const capacity=()=>Infinity;
export const nextSegmentActivation=(p,type)=>(Math.floor(p/CYCLE)+1)*CYCLE+TYPES[type].beat;
export const nextBeat=(p,type)=>p+((TYPES[type].beat-beatNumber(p)+CYCLE-1)%CYCLE)+1;
export function cycleProgress(type,p,fraction=0){const offset=((p-TYPES[type].beat)%CYCLE+CYCLE)%CYCLE;return (offset+fraction)/CYCLE;}
export function tilePulse(type,p,fraction=0){const progress=cycleProgress(type,p,fraction);return {progress,flash:p>0&&beatNumber(p)===TYPES[type].beat?Math.max(0,1-fraction/.32):0};}

const key=(x,z)=>x+','+z;
export function pathAt(s,board=LEVELS[0]){const {path,length}=board;if(s<0){const [x,z]=path[0],dx=Math.sign(path[1][0]-x),dz=Math.sign(path[1][1]-z);return {x:x+dx*s,z:z+dz*s,dx,dz};}s=Math.min(length,s);for(let i=1;i<path.length;i++){const [x,z]=path[i-1],dx=path[i][0]-x,dz=path[i][1]-z,l=Math.hypot(dx,dz);if(s<=l||i===path.length-1)return {x:x+dx*s/l,z:z+dz*s/l,dx:dx/l,dz:dz/l};s-=l;}}
export const tileAt=(x,z,board=LEVELS[0])=>board.byKey.get(key(Math.round(x+1e-8),Math.round(z+1e-8)));
// At a half-tile boundary the cone belongs to the next tile along its route,
 // irrespective of world-space direction. This is also the rule at corners.
export const pathTileIndex=s=>Math.floor(s+.5+1e-8);
export const tileAtPath=(s,board=LEVELS[0])=>{const p=pathAt(pathTileIndex(s),board);return tileAt(p.x,p.z,board);};
export function pathDirection(t,board=LEVELS[0]){const r=board.routes?.[t?.route||0]||board;if(!t||t.s===undefined||t.s>=r.length)return null;const a=pathAt(t.s,r),b=pathAt(t.s+1,r);return {dx:b.x-a.x,dz:b.z-a.z};}
// The path rhythm is an authored tile phase, not a projected solution.
export function pathFlash(t,p,fraction=0,g=null){return t?.s!==undefined&&p>0&&beatNumber(p)===t.s%CYCLE+1?Math.max(0,1-fraction/.24):0;}
export const isPath=t=>t&&['entrance','exit','path'].includes(t.kind);
// Patterns use board-space X/Z offsets. Diagram anchors may sit on any cell.
const pattern=(name,anchor,cells)=>({name,anchor,cells,offsets:cells.map(([x,z])=>[x-anchor[0],z-anchor[1]])});
export const PATTERNS={
 area:pattern('Surround',[1,1],[[0,0],[1,0],[2,0],[0,1],[2,1],[0,2],[1,2],[2,2]]),
 north:pattern('North reach',[1,2],[[1,0],[1,1]]),
 east:pattern('East reach',[0,1],[[1,1],[2,1]]),
 south:pattern('South reach',[1,0],[[1,1],[1,2]]),
 west:pattern('West reach',[2,1],[[0,1],[1,1]]),
 cross:pattern('Cross',[1,1],[[1,0],[0,1],[2,1],[1,2]]),
 diagonals:pattern('Diagonals',[1,1],[[0,0],[2,0],[0,2],[2,2]]),
 horizontal:pattern('Horizontal',[1,1],[[0,1],[2,1]]),
 vertical:pattern('Vertical',[1,1],[[1,0],[1,2]])
};
export const patternOptions=type=>TYPES[type]?['north','east','south','west',['cross','diagonals','horizontal','vertical'][TYPES[type].beat-1]]:[];
export const footprint=(id,patternId='area',board=LEVELS[0])=>{const a=board.tiles[id],p=PATTERNS[patternId];return a&&p?[a,...p.offsets.map(([x,z])=>board.byKey.get(key(a.x+x,a.z+z))).filter(Boolean)]:[];};
export const influence=(id,patternId='area',board=LEVELS[0])=>footprint(id,patternId,board).filter(isPath);
export const machineCover=(id,m,board=LEVELS[0])=>board.coverage[m.pattern||'area']?.[id]??[];
export const UPGRADE_COST=2;
export function createBoard(def,index){
 const {path,obstacles,fixtures}=def,width=def.width||13,height=def.height||9,minX=-Math.floor(width/2),minZ=-Math.floor(height/2),routes=[path,...(def.extraPaths||[])].map(path=>({path,length:path.slice(1).reduce((n,[x,z],i)=>n+Math.hypot(x-path[i][0],z-path[i][1]),0)})),length=routes[0].length,board={...def,index,length,routes,width,height,minX,minZ,maxX:minX+width-1,maxZ:minZ+height-1};
 const pathMap=new Map();for(const [route,r] of routes.entries())for(let i=0;i<=r.length;i++){const p=pathAt(i,r),k=key(p.x,p.z);if(pathMap.has(k))throw Error('Crossing paths '+index);pathMap.set(k,{s:i,route});}
 const blocked=new Set(obstacles.map(([x,z])=>key(x,z))),approaches=new Set(routes.map(r=>{const a=pathAt(-1,r);return key(a.x,a.z);}));
 board.tiles=Array.from({length:height},(_,row)=>Array.from({length:width},(_,col)=>{let x=col+minX,z=row+minZ,k=key(x,z),loc=pathMap.get(k),s=loc?.s,route=loc?.route;return {id:row*width+col,x,z,s,route,kind:s===0?'entrance':loc&&s===routes[route].length?'exit':s!==undefined?'path':approaches.has(k)?'approach':blocked.has(k)?'obstacle':def.lots&&!def.lots.some(([a,b])=>a===x&&b===z)?'lawn':'empty'};})).flat();
 if(def.bare){const bare=new Set(def.bare.map(p=>key(...p)));for(const t of board.tiles)if(t.kind==='lawn'&&bare.has(key(t.x,t.z)))t.bare=true;}
 board.byKey=new Map(board.tiles.map(t=>[key(t.x,t.z),t]));
 for(const [r,route] of routes.entries())for(let i=0;i<=route.length;i++){const q=pathAt(i,route);if(!board.byKey.has(key(q.x,q.z)))throw Error('Path outside board '+(index+1));}
 board.logs=(def.logs||[]).map(l=>({...l,tile:tileAtPath(l.s, { ...routes[l.route||0],byKey:board.byKey}).id}));
 board.birds=def.birds||[];for(const r of routes)r.byKey=board.byKey;board.coverage=Object.fromEntries(Object.keys(PATTERNS).map(p=>[p,board.tiles.map(t=>influence(t.id,p,board))]));
 for(const f of fixtures){if(tileAt(f.x,f.z,board)?.kind!=='empty'||!TYPES[f.type])throw Error('Invalid fixture on level '+(index+1));}
 return board;
}
export const ORDERS_PER_LEVEL=5;
export const LEVELS=LEVEL_DEFS.map(createBoard);
export const WAVES=LEVELS.flatMap(l=>l.orders);
export const isBonus=g=>!g.customLevel&&isBonusWave(g.wave);
export const levelIndex=g=>g.customLevel?9:isBonus(g)?bonusLevelIndex(g.wave):Math.floor(g.wave/ORDERS_PER_LEVEL);
export const orderIndex=g=>g.customLevel?g.wave:isBonus(g)?bonusOrderIndex(g.wave):g.wave%ORDERS_PER_LEVEL;
export const UNLOCK_LEVEL={mango:1,apple:1,blueberry:1,cherry:2,blackberry:3,strawberry:4,tangerine:4,reclaim:5};
export const unlocked=(g,type)=>!!TYPES[type]&&(g.customLevel?(!g.customLevel.machines||g.customLevel.machines.includes(type)):isBonus(g)||levelIndex(g)+1>=UNLOCK_LEVEL[type]);
const customBoards=new WeakMap();
export const boardFor=g=>{if(!g.customLevel)return LEVELS[levelIndex(g)];if(!customBoards.has(g.customLevel))customBoards.set(g.customLevel,createBoard(g.customLevel,0));return customBoards.get(g.customLevel);};
export const upgradesEnabled=g=>g.customLevel?g.customLevel.upgrades!==false:isBonus(g)||levelIndex(g)+1>=UPGRADE_LEVEL;
export const orderCount=g=>g.customLevel?.orders.length??(isBonus(g)?g.wave+1:WAVES.length);
// Default-board aliases keep the level-one geometry available to tools/tests.
export const PATH=LEVELS[0].path,LENGTH=LEVELS[0].length,TILES=LEVELS[0].tiles,COVER=LEVELS[0].coverage.area;
export const need=w=>w.required??Math.ceil(w.count*.75);
export const equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
export const orderFor=g=>g.testOrder||(g.customLevel?g.customLevel.orders[g.wave]:isBonus(g)?bonusOrder(g.wave):WAVES[g.wave]);
export const coneSpec=(w,i,choice=0)=>{const c=w.inputs?.[i%w.inputs.length]||{};return {stack:[...(c.stack??(w.pre?[w.pre]:w.mixed&&i%2?['mango']:[]))],pace:c.pace??w.pace,recipe:[...(c.recipe??w.recipe)],route:c.route==='choice'?choice:c.route??0,phase:c.phase??w.phase??1};};
export const inputStack=(w,i)=>coneSpec(w,i).stack;
export const transporterType=(w,i)=>{const c=coneSpec(w,i);return c.pace>1?'express':c.pace<1?'cluster':c.stack.length?'preloaded':'standard';};
export const phaseAfter=(p,b)=>p+((b-beatNumber(p)+CYCLE-1)%CYCLE)+1;
export const machineCost=g=>g.machines.reduce((n,m)=>n+(m&&!m.fixed?TYPES[m.type].cost+(m.level-1)*UPGRADE_COST:0),0);
export const cartCount=g=>g.machines.filter(m=>m&&!m.fixed).length;
export const mastery=(g,w=orderFor(g))=>g.earnedMastery||({perfect:g.correct===w.count,efficient:(g.peakCost??machineCost(g))<=w.par,compact:(g.peakCarts??cartCount(g))<=w.cartPar,steady:!g.runEdits});
function trackResources(g){if(g.phase==='run'){g.peakCost=Math.max(g.peakCost||0,machineCost(g));g.peakCarts=Math.max(g.peakCarts||0,cartCount(g));}}
export function birdsFor(g){const board=boardFor(g);if(g.phase!=='run'||g.firstSpawn==null)return [];const a=[];for(const [i,b] of board.birds.entries()){const r=board.routes[b.route||0],first=phaseAfter(g.firstSpawn-1,b.phase),period=b.period||8,now=g.pulse+g.beatTime/BEAT;for(let spawn=first+Math.max(0,Math.ceil((now-r.length-first)/period))*period;spawn<=now+1e-7;spawn+=period){const s=r.length-(now-spawn);if(s>=-1e-7)a.push({id:i+':'+spawn,s:Math.max(0,s),route:b.route||0,phase:b.phase,drops:b.drops});}}return a;}
export function hazardEventsFor(g){const board=boardFor(g),birdDrops=[];for(const b of birdsFor(g)){if(Math.abs(b.s-Math.round(b.s))<1e-6&&b.drops.includes(Math.round(b.s)))birdDrops.push({route:b.route,s:Math.round(b.s)});}return birdDrops;}

export const prepareStart=g=>phaseAfter(Math.max(g.pulse,...g.machines.filter(Boolean).map(m=>Math.ceil(m.finish-1e-8)-1)),coneSpec(orderFor(g),0,g.routeChoice).phase);
export function testGame(g,index=0){const w=orderFor(g),copy=structuredClone(g),spec=coneSpec(w,index,g.routeChoice);copy.testOrder={...w,count:1,inputs:[spec],required:1};copy.phase='plan';start(copy);return copy;}
export function layoutSnapshot(g){return {machines:structuredClone(g.machines),credits:g.credits,serial:g.serial,routeChoice:g.routeChoice||0};}
export function restoreLayout(g,s){if(!['plan','failed'].includes(g.phase))return false;Object.assign(g,structuredClone(s),{undo:null});expeditePlanning(g);return true;}

export function customOrderBudget(level,index){let budget=level.money;for(let j=0;j<=index;j++){if(j>0)budget++;if(level.orders[j].money!==undefined)budget=level.orders[j].money;}return budget;}
export const resetsCustomLayout=(level,index)=>!!(level?.orders[index]&&(level.orders[index].resetLayout||level.orders[index].money!==undefined));
export function fresh(level=0,customLevel=null){const b=customLevel?boardFor({customLevel}):LEVELS[level];const g={...(customLevel?{customLevel}:{}),wave:customLevel?0:level*ORDERS_PER_LEVEL,credits:customLevel?customOrderBudget(customLevel,0):b.money,machines:Array(b.tiles.length).fill(null),phase:'plan',time:0,pulse:0,beatTime:0,nextSpawn:0,spawned:0,carriers:[],correct:0,failed:0,results:[],events:[],score:0,attempts:0,undo:null,serial:0,routeChoice:0,runEdits:0,earnedMastery:null};installFixtures(g);return g;}
export function freshBonus(level,index){if(!Number.isInteger(level)||level<0||level>=LEVELS.length||!Number.isInteger(index)||index<0||index>=BONUS_PER_LEVEL)throw new RangeError('Invalid bonus order');const g=fresh(level);g.wave=bonusWave(level,index);g.credits=bonusOrder(g.wave).money;return g;}
export const editable=g=>!g.testOrder&&['plan','failed','run'].includes(g.phase);
export const canPlace=(g,id)=>boardFor(g).tiles[id]?.kind==='empty'&&!g.machines[id];
export function placementCost(type,pattern='area'){return TYPES[type]?TYPES[type].cost+(pattern==='area'?0:UPGRADE_COST):Infinity;}
export function canBuildPattern(g,type,pattern='area'){return unlocked(g,type)&&(pattern==='area'||upgradesEnabled(g)&&patternOptions(type).includes(pattern));}
export const replacementRefund=(g,id)=>{const m=g.machines[id];return m&&!m.fixed?placementCost(m.type,m.pattern||'area'):0;};
export function canReplace(g,id,type,pattern='area'){const m=g.machines[id];return !!(editable(g)&&m&&!m.fixed&&boardFor(g).tiles[id]?.kind==='empty'&&canBuildPattern(g,type,pattern)&&g.credits+replacementRefund(g,id)>=placementCost(type,pattern));}
export function replaceStand(g,id,type,pattern='area'){if(!canReplace(g,id,type,pattern))return false;const refund=replacementRefund(g,id);g.credits+=refund-placementCost(type,pattern);if(g.phase==='run')g.runEdits++;g.machines[id]={uid:++g.serial,type,level:pattern==='area'?1:2,pattern,fixed:false,begin:constructionClock(g),finish:buildFinish(g,type,'construct'),action:'construct'};g.undo=null;trackResources(g);return true;}
export function placementPreview(g,id,type,pattern='area'){const board=boardFor(g);if(!editable(g)||!board.tiles[id]||!TYPES[type]||!PATTERNS[pattern])return null;return {id,type,pattern,cost:placementCost(type,pattern),replacement:!!g.machines[id],refund:replacementRefund(g,id),valid:g.machines[id]?canReplace(g,id,type,pattern):canBuildPattern(g,type,pattern)&&canPlace(g,id)&&g.credits>=placementCost(type,pattern),footprint:footprint(id,pattern,board).map(t=>t.id),affected:board.coverage[pattern][id].map(t=>t.id)};}
export function placeSelected(g,id,type,pattern='area'){return (g.machines[id]?replaceStand(g,id,type,pattern):build(g,id,type,pattern))?{placed:true,selected:null}:{placed:false,selected:type};}
export function state(g,m){return constructionClock(g)+1e-8<m.finish?'building':'ready';}
export function build(g,id,type,pattern='area'){const cost=placementCost(type,pattern);if(!editable(g)||!canBuildPattern(g,type,pattern)||!canPlace(g,id)||g.credits<cost)return false;g.credits-=cost;if(g.phase==='run')g.runEdits++;g.machines[id]={uid:++g.serial,type,level:pattern==='area'?1:2,pattern,fixed:false,begin:g.pulse+g.beatTime/BEAT,finish:buildFinish(g,type,'construct'),action:'construct'};trackResources(g);return true;}
export function sell(g,id){const m=g.machines[id];if(!m||m.fixed||!editable(g))return false;let value=TYPES[m.type].cost+(m.level-1)*UPGRADE_COST;g.credits+=value;if(g.phase==='run')g.runEdits++;g.machines[id]=null;g.undo={id,m,value,expires:g.pulse+UNDO};return true;}
export function undoSell(g){const u=g.undo;if(!u||!editable(g)||g.pulse>=u.expires||!canPlace(g,u.id)||g.credits<u.value)return false;g.credits-=u.value;if(g.phase==='run')g.runEdits++;g.machines[u.id]=u.m;g.undo=null;expeditePlanning(g);trackResources(g);return true;}
export const UPGRADE_LEVEL=7;
export function canUpgrade(g,id){const m=g.machines[id];return !!(editable(g)&&upgradesEnabled(g)&&m&&!m.fixed&&m.level===1&&state(g,m)==='ready'&&g.credits>=UPGRADE_COST);}
export function upgrade(g,id,patternId){if(!canUpgrade(g,id)||!patternOptions(g.machines[id].type).includes(patternId))return false;const m=g.machines[id];g.credits-=UPGRADE_COST;if(g.phase==='run')g.runEdits++;m.level=2;m.pattern=patternId;m.begin=g.pulse+g.beatTime/BEAT;m.finish=buildFinish(g,m.type,'upgrade');m.action='upgrade';trackResources(g);return true;}
export function move(g,from,to){const m=g.machines[from];if(!editable(g)||!m||m.fixed||state(g,m)!=='ready'||!canPlace(g,to))return false;if(g.phase==='run')g.runEdits++;g.machines[to]=m;g.machines[from]=null;m.begin=g.pulse+g.beatTime/BEAT;m.finish=buildFinish(g,m.type,'relocate');m.action='relocate';return true;}
// Swapping is a single layout edit; both stands pay the normal relocation time.
export function canSwap(g,from,to){const a=g.machines[from],b=g.machines[to];return !!(from!==to&&editable(g)&&a&&b&&!a.fixed&&!b.fixed&&state(g,a)==='ready'&&state(g,b)==='ready'&&boardFor(g).tiles[from]?.kind==='empty'&&boardFor(g).tiles[to]?.kind==='empty');}
export function swap(g,from,to){if(!canSwap(g,from,to))return false;const a=g.machines[from],b=g.machines[to];g.machines[from]=b;g.machines[to]=a;if(g.phase==='run')g.runEdits++;for(const m of [a,b]){m.begin=constructionClock(g);m.finish=buildFinish(g,m.type,'relocate');m.action='relocate';}return true;}
export function start(g){if(!['plan','failed'].includes(g.phase))return false;const firstSpawn=prepareStart(g);Object.assign(g,{phase:'run',time:0,spawned:0,carriers:[],correct:0,failed:0,results:[],events:[],nextSpawn:firstSpawn,firstSpawn,peakCost:machineCost(g),peakCarts:cartCount(g),earnedMastery:null,attempts:g.attempts+1,undo:null,runEdits:0,pulseTiles:[]});return true;}
export function stop(g){if(g.phase!=='run')return false;Object.assign(g,{phase:'plan',time:0,spawned:0,carriers:[],correct:0,failed:0,results:[],events:[],nextSpawn:0});expeditePlanning(g);return true;}
// Fixtures belong to the authored level, not the player's inventory.
export function installFixtures(g){for(let i=0;i<g.machines.length;i++)if(g.machines[i]?.fixed)g.machines[i]=null;
 const board=boardFor(g);for(const f of board.fixtures){const t=tileAt(f.x,f.z,board);if(t?.kind!=='empty'||!TYPES[f.type]||!PATTERNS[f.pattern||'area'])throw Error('Invalid fixture');const old=g.machines[t.id];if(old)g.credits+=TYPES[old.type].cost+(old.level-1)*UPGRADE_COST;g.machines[t.id]={uid:++g.serial,type:f.type,level:1,pattern:f.pattern||'area',fixed:true,begin:g.pulse,finish:g.pulse,action:'fixture'};}
 g.undo=null;
}
// Reopen the current order for planning, retaining the final layout and earned reward.
export function replayOrderAttempt(g){if(g.testOrder||!['complete','won'].includes(g.phase))return false;Object.assign(g,{phase:'plan',replaying:true,time:0,spawned:0,carriers:[],correct:0,failed:0,results:[],events:[],nextSpawn:0,firstSpawn:null,earnedMastery:null,runEdits:0,undo:null,pulseTiles:[]});expeditePlanning(g);return true;}
export function next(g){if(g.phase!=='complete')return false;const previous=levelIndex(g);g.wave++;g.replaying=false;if(resetsCustomLayout(g.customLevel,g.wave)){g.machines=Array(boardFor(g).tiles.length).fill(null);g.credits=customOrderBudget(g.customLevel,g.wave);installFixtures(g);}else if(levelIndex(g)!==previous){const board=boardFor(g);g.machines=Array(board.tiles.length).fill(null);g.credits=board.money;installFixtures(g);}g.undo=null;g.routeChoice=0;g.phase='plan';g.earnedMastery=null;g.correct=g.failed=g.spawned=0;g.results=[];g.events=[];expeditePlanning(g);return true;}
export function previews(g){if(!['plan','run','failed'].includes(g.phase))return[];const w=orderFor(g),first=g.phase==='run'?g.spawned:0;return Array.from({length:Math.min(2,w.count-first)},(_,i)=>{const id=first+i;const progress=g.phase==='run'?Math.min(.8,Math.max(0,1-(g.nextSpawn-g.pulse-g.beatTime/BEAT)/w.gap))*.55:0;return {id,s:-1-(i*1.1)+progress,stack:inputStack(w,id),pace:coneSpec(w,id,g.routeChoice).pace,route:coneSpec(w,id,g.routeChoice).route,type:transporterType(w,id),eta:g.phase==='run'?Math.max(0,g.nextSpawn-g.pulse+i*w.gap):prepareStart(g)-g.pulse+i*w.gap};});}
function harm(g,c,kind,tile){const before=[...c.stack],k=c.stack.at(-1);if(kind==='log'){if(k!==undefined)c.stack.pop();}else if(k!==undefined&&!isDirty(k))c.stack[c.stack.length-1]='dirty:'+k;
 const changed=!equal(before,c.stack);c.history.push({type:kind,slot:tile.id,tile:tile.id,pulse:g.pulse-c.spawnPulse,beat:beatNumber(g.pulse),before,after:[...c.stack],reason:kind,changed});
 g.events.push({kind:'hazard',hazard:kind,tile:tile.id,carrier:c.id,changed,removed:k});}
function triggerLogs(g,c,from,to){for(const l of boardFor(g).logs){if((l.route||0)!==c.route||c.logsHit.includes(l.tile)||l.s<from-1e-8||l.s>to+1e-8)continue;c.logsHit.push(l.tile);harm(g,c,'log',boardFor(g).tiles[l.tile]);}}
function pulse(g){
 g.pulse++;g.pulseTiles=[];g.events.push({kind:'beat',pulse:g.pulse});
 if(g.undo&&g.pulse>=g.undo.expires)g.undo=null;
 if(g.phase!=='run')return;
 const w=orderFor(g),board=boardFor(g);
 if(g.spawned<w.count&&g.pulse>=g.nextSpawn){let id=g.spawned++,spec=coneSpec(w,id,g.routeChoice);g.carriers.push({id,s:0,speed:spec.pace/BEAT,route:spec.route,recipe:spec.recipe,type:transporterType(w,id),stack:spec.stack,history:[],spawnPulse:g.pulse,logsHit:[]});g.events.push({kind:'enter',id,pulse:g.pulse});g.nextSpawn=phaseAfter(g.pulse+w.gap-1,coneSpec(w,id+1,g.routeChoice).phase);}
 for(const d of hazardEventsFor(g)){const tile=tileAtPath(d.s,board.routes[d.route]);g.events.push({kind:'drop',tile:tile.id});for(const c of g.carriers)if(c.route===d.route&&tileAtPath(c.s,board.routes[c.route])?.id===tile.id)harm(g,c,'bird',tile);}
 g.pulseTiles=g.carriers.map(c=>tileAtPath(c.s,board.routes[c.route])?.id).filter(id=>id!==undefined);
 // Each type has an assigned beat. Every covered cone receives an independent action.
 const ordered=g.machines.flatMap((m,id)=>m&&state(g,m)==='ready'&&firesOn(m,g.pulse)&&machineCover(id,m,board).length?[{m,id,first:Math.min(...machineCover(id,m,board).map(t=>t.s))}]:[]).sort((a,b)=>a.first-b.first||a.id-b.id);
 // Choose all targets from the same snapshot. A clash is local to one cone.
 const requests=new Map();
 for(const {m,id} of ordered){
   const targets=g.carriers.filter(c=>machineCover(id,m,board).includes(tileAtPath(c.s,board.routes[c.route]))).sort((a,b)=>b.s-a.s||a.id-b.id);
   for(const target of targets){if(!requests.has(target.id))requests.set(target.id,{target,actions:[]});requests.get(target.id).actions.push({m,id});}
 }
 for(const {target,actions} of requests.values()){
   const conflict=actions.length>1;
   if(conflict)g.events.push({kind:'conflict',carrier:target.id,tile:tileAtPath(target.s,board.routes[target.route]).id,pulse:g.pulse,types:actions.map(a=>a.m.type)});
   for(const {m,id} of actions){
     const capped=flavorOf(target.stack.at(-1))==='cherry';const changed=!conflict&&(m.type==='reclaim'?target.stack.length>0:m.type==='cherry'?target.stack.length>0&&!capped:!capped);
     const before=[...target.stack];if(changed){if(m.type==='reclaim')target.stack.pop();else target.stack.push(m.type);}
     target.history.push({type:m.type,uid:m.uid,slot:id,tile:tileAtPath(target.s,board.routes[target.route]).id,pulse:g.pulse-target.spawnPulse,beat:beatNumber(g.pulse),before,after:[...target.stack],reason:conflict?'clash':changed?'changed':capped?'capped':'empty',changed});
     g.events.push({kind:'process',slot:id,uid:m.uid,carrier:target.id,tile:tileAtPath(target.s,board.routes[target.route]).id,type:m.type,changed,conflict,reason:conflict?'clash':changed?'changed':capped?'capped':'empty',removed:changed&&m.type==='reclaim'?before.at(-1):null});
   }
 }

}
const EPS=1e-8;
function resolveArrivals(g){if(g.phase!=='run')return;const w=orderFor(g),routes=boardFor(g).routes;
 // Arrival resolution is sliced at the next exit; simultaneous arrivals must
 // be stable even when floating-point integration differs by a few ulps.
 const arrived=g.carriers.filter(c=>c.s>=routes[c.route].length-EPS).sort((a,b)=>a.id-b.id);
 for(const c of arrived){const ok=equal(c.stack,c.recipe);ok?g.correct++:g.failed++;g.results.push({id:c.id,stack:[...c.stack],expected:c.recipe,input:inputStack(w,c.id),route:c.route,ok,history:c.history});g.events.push({kind:'exit',id:c.id,ok,route:c.route,stack:[...c.stack]});}
 g.carriers=g.carriers.filter(c=>c.s<routes[c.route].length-EPS);
 const impossible=g.failed>w.count-need(w),finished=g.spawned===w.count&&!g.carriers.length;
 if(!impossible&&!finished)return;
 if(!impossible&&g.correct>=need(w)){g.earnedMastery=mastery(g,w);if(!g.testOrder&&!g.replaying){g.score+=g.correct;g.credits+=1;}g.phase=!g.testOrder&&g.wave===orderCount(g)-1?'won':'complete';}else{g.phase='failed';g.carriers=[];expeditePlanning(g);}
 g.events.push({kind:'orderResult',ok:g.phase!=='failed',won:g.phase==='won',correct:g.correct,total:w.count,required:need(w)});
}
export function step(g,dt){g.events=[];if(!Number.isFinite(dt)||dt<=0)return;
 while(dt>EPS){
  // Stop at the next arrival or beat, whichever comes first.
  let slice=Math.min(dt,BEAT-g.beatTime);
  if(g.phase==='run'){resolveArrivals(g);if(g.phase==='run')for(const c of g.carriers)if(c.speed>0)slice=Math.min(slice,Math.max(EPS,(boardFor(g).routes[c.route].length-c.s)/c.speed));}
  if(g.phase==='run'){g.time+=slice;for(const c of g.carriers){const from=c.s;c.s+=slice*c.speed;triggerLogs(g,c,from,c.s);}}
  g.beatTime+=slice;dt-=slice;
  // At a simultaneous beat, the machine action on OUT precedes evaluation.
  if(g.beatTime>=BEAT-EPS){g.beatTime=0;pulse(g);}
  resolveArrivals(g);
 }
}

// Accelerate only after all cones spawned and no future beat can affect them. Keep hazards conservative.
export function canFastFinish(g){
 if(g.phase!=='run'||g.spawned<orderFor(g).count||!g.carriers.length)return false;
 const b=boardFor(g);return g.carriers.every(c=>!b.logs.some(l=>(l.route||0)===c.route&&l.s>=c.s&&!c.logsHit.includes(l.tile))&&!b.birds.some(bird=>(bird.route||0)===c.route&&bird.drops.some(s=>s>=c.s-.5))&&!g.machines.some((m,id)=>{if(!m)return false;const route=b.routes[c.route],cover=machineCover(id,m,b);if(!cover.some(t=>t.route===c.route&&t.s>=c.s-.5))return false;const first=phaseAfter(g.pulse,TYPES[m.type].beat);for(let s=c.s+((first-g.pulse)*BEAT-g.beatTime)*c.speed;s<=route.length+EPS;s+=CYCLE*BEAT*c.speed)if(cover.includes(tileAtPath(s,route)))return true;return false;}));
}
