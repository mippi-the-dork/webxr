// Pure hex battlefield rules. No renderer, storage or square-grid dependency.
import {makeHexBoard,hexToWorld,hexDistance,hexFacing,hexNeighbor,opposite,elevationStep,validHeight,fallDamage} from './hex.mjs';
export const HEX_SCHEMA='tectonic-hex-v1';
export function createBattlefield(cells){
 const board=makeHexBoard(cells.map(c=>c.coord));
 const tiles=cells.map(c=>{
  if(!validHeight(c.h))throw new RangeError('Invalid elevation');
  const surface=c.surface??'grass';
  if(!['grass','mud','water'].includes(surface))throw new TypeError('Invalid surface');
  return {h:c.h,surface,wall:!!c.wall,immutable:!!c.immutable};
 });
 return {board,tiles};
}
export function distance(field,a,b){return hexDistance(field.board.coordinates[a],field.board.coordinates[b]);}
export function facing(field,a,b){return hexFacing(field.board.coordinates[a],field.board.coordinates[b]);}
export function frontal(field,defender,attacker){return facing(field,defender.pos,attacker.pos)===defender.face;}
export function rear(field,defender,attacker){const d=facing(field,defender.pos,attacker.pos);return d!==null&&opposite(d)===defender.face;}
const occupied=(units,i,ignore)=>units.some(u=>u.id!==ignore&&u.hp>0&&u.pos===i);
// Dijkstra: terminal falls can be destinations but never intermediate steps.
// Keep independent best expandable and terminal routes, since a cheaper fall
// must not suppress a more expensive safe route to the same destination.
export function movementRoutes(field,units,actor,{budget=3,maxClimb=1,ignoreMud=false}={}){
 const {board,tiles}=field,origin=actor.pos;
 if(!tiles[origin]||actor.hp<=0||!Number.isFinite(budget)||budget<0)return new Map();
 const best=new Map([[origin,{cost:0,path:[],damage:0,terminal:false}]]),destinations=new Map(),queue=[origin];
 const prefer=(a,b)=>!b||a.cost<b.cost||a.cost===b.cost&&a.damage<b.damage;
 while(queue.length){
  queue.sort((a,b)=>best.get(a).cost-best.get(b).cost||a-b);
  const p=queue.shift(),route=best.get(p);
  for(const n of board.neighbors(p)){
   if(n===origin||tiles[n].wall||occupied(units,n,actor.id))continue;
   const step=elevationStep(tiles[p].h,tiles[n].h,{maxClimb});
   const cost=route.cost+(tiles[n].surface==='mud'&&!ignoreMud?2:1);
   if(!step.allowed||cost>budget)continue;
   const next={cost,path:[...route.path,n],damage:step.damage,terminal:step.terminal};
   if(prefer(next,destinations.get(n)))destinations.set(n,next);
   if(!step.terminal&&prefer(next,best.get(n))){best.set(n,next);if(!queue.includes(n))queue.push(n);}
  }
 }
 return destinations;
}
// Clip the horizontal ray against all six half-planes of a regular pointy-top
// hex. Closed footprints intentionally block on shared edges/vertices.
export function hexRayInterval(a,b,center){
 const [ax,az]=hexToWorld(a),[bx,bz]=hexToWorld(b),[cx,cz]=hexToWorld(center);
 let lo=0,hi=1;const epsilon=1e-9,apothem=Math.sqrt(3)/2;
 for(let d=0;d<6;d++){
  const angle=d*Math.PI/3,nx=Math.cos(angle),nz=Math.sin(angle);
  const p=(ax-cx)*nx+(az-cz)*nz,v=(bx-ax)*nx+(bz-az)*nz;
  if(Math.abs(v)<epsilon){if(p>apothem+epsilon)return null;continue;}
  const t=(apothem-p)/v;if(v>0)hi=Math.min(hi,t);else lo=Math.max(lo,t);
  if(lo>hi+epsilon)return null;
 }
 return [Math.max(0,lo),Math.min(1,hi)];
}
export function clearLine(field,a,b,{eyeHeight=.85,wallHeight=1.5}={}){
 if(!field.tiles[a]||!field.tiles[b])return false;
 if(a===b)return true;
 const {board,tiles}=field,ay=tiles[a].h+eyeHeight,by=tiles[b].h+eyeHeight;
 for(let i=0;i<tiles.length;i++){
  if(i===a||i===b)continue;
  const interval=hexRayInterval(board.coordinates[a],board.coordinates[b],board.coordinates[i]);
  if(!interval)continue;
  const [lo,hi]=interval;if(hi<=0||lo>=1)continue;
  const top=tiles[i].h+(tiles[i].wall?wallHeight:0);
  if(top>=Math.min(ay+(by-ay)*lo,ay+(by-ay)*hi)-1e-9)return false;
 }
 return true;
}
// Displacement classification only. Combat owns damage, events and death.
export function shoveLanding(field,units,source,target){
 const d=facing(field,source.pos,target.pos);
 if(d===null||distance(field,source.pos,target.pos)!==1)return {kind:'invalid'};
 const dest=field.board.index(hexNeighbor(field.board.coordinates[target.pos],d));
 if(dest<0)return {kind:'edge'};
 const blocker=units.find(u=>u.hp>0&&u.pos===dest);
 if(blocker||field.tiles[dest].wall||field.tiles[dest].h>field.tiles[target.pos].h)return {kind:'collision',dest,blocker:blocker?.id??null};
 const drop=field.tiles[target.pos].h-field.tiles[dest].h;
 return {kind:'push',dest,drop,damage:fallDamage(field.tiles[target.pos].h,field.tiles[dest].h)};
}
// Geometry identity is deliberately incompatible with historical square saves.
// This validates the battlefield payload, not a full expedition or combat save.
export function encodeBattlefield(field){
 return {geometry:HEX_SCHEMA,cells:field.board.coordinates.map((coord,i)=>({coord:[...coord],...field.tiles[i]}))};
}
export function decodeBattlefield(data){
 if(data?.geometry!==HEX_SCHEMA||!Array.isArray(data.cells)||!data.cells.length)return null;
 try{
  if(data.cells.some(c=>!c||typeof c.wall!=='boolean'||typeof c.immutable!=='boolean'||!['grass','mud','water'].includes(c.surface)))return null;
  return createBattlefield(data.cells);
 }catch{return null;}
}
