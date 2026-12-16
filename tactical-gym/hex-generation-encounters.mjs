// Offline assembly of complete encounter candidates. No live registration.
import {hexKey,hexDistance,hexFacing,hexNeighbors} from './hex.mjs';
import {archetypeAllowsObjective} from './hex-generation-archetypes.mjs';
import {deploymentScreen} from './hex-generation-screen.mjs';
import {terrainScreen} from './hex-generation-terrain.mjs';
import {encounterState} from './hex-encounters.mjs';
import {authoredFootprint} from './hex-layout-authoring.mjs';
import {validState} from './hex-combat.mjs';
import {canonicalGeometry} from './hex-generation-library.mjs';

const mean=(points,p)=>points.reduce((sum,q)=>sum+hexDistance(p,q),0)/points.length;
const nearest=(points,p)=>Math.min(...points.map(q=>hexDistance(p,q)));
function paths(cells,start){
 const byKey=new Map(cells.filter(t=>!t.wall).map(t=>[hexKey(t.coord),t])),d=new Map([[hexKey(start),0]]),queue=[start];
 for(let i=0;i<queue.length;i++)for(const n of hexNeighbors(queue[i])){
  const k=hexKey(n);if(!byKey.has(k)||d.has(k)||Math.abs(byKey.get(k).h-byKey.get(hexKey(queue[i])).h)>1)continue;
  d.set(k,d.get(hexKey(queue[i]))+1);queue.push(n);
 }
 return d;
}
export function placeObjective(terrain,players,enemies,kind,{targetId=null}={}){
 if(!archetypeAllowsObjective(terrain.archetype,kind))return {ok:false,reason:'objective-archetype'};
 if(kind==='elimination')return {ok:true,objective:null};
 if(kind==='survive')return {ok:true,objective:['survive',[],3,null]};
 if(kind==='assassinate')return targetId?{ok:true,objective:[kind,[],6,targetId]}:{ok:false,reason:'missing-target'};
 const occupied=new Set([...players,...enemies].map(hexKey));
 const free=terrain.cells.filter(t=>!t.wall&&!occupied.has(hexKey(t.coord)));
 const distances=players.map(p=>paths(terrain.cells,p));
 const cost=(t,i)=>distances[i].get(hexKey(t.coord))??Infinity;
 const near=t=>Math.min(...distances.map((_,i)=>cost(t,i)));
 const ranked=(filter,score,count,spacing=0)=>{
  const out=[];
  for(const t of free.filter(filter).sort((a,b)=>score(b)-score(a)||a.coord[0]-b.coord[0]||a.coord[1]-b.coord[1])){
   if(out.every(p=>hexDistance(p,t.coord)>=spacing))out.push(t.coord);
   if(out.length===count)break;
  }
  return out;
 };
 let zone=[],limit=5,target=null,count=1;
 if(kind==='escort'||kind==='rescue'){
  limit=kind==='rescue'?7:4;
  zone=ranked(t=>cost(t,2)>=4&&cost(t,2)<=limit*3,t=>mean(players,t.coord)+nearest(enemies,t.coord)*.25,1);
 }else if(kind==='patrol'){
  count=3;zone=ranked(t=>near(t)>=3&&near(t)<=9,t=>near(t)+nearest(enemies,t.coord)*.25,3,3);
 }else if(kind==='defend'){
  limit=3;zone=ranked(t=>near(t)<=2&&nearest(enemies,t.coord)>=3,t=>mean(enemies,t.coord)-near(t),1);
 }else if(kind==='capture'||kind==='dominion'){
  count=kind==='dominion'?3:2;limit=6;
  zone=ranked(t=>near(t)>=2&&near(t)<=7,t=>-Math.abs(mean(players,t.coord)-mean(enemies,t.coord)),count,2);
 }else if(kind==='construct'||kind==='demolish'){
  count=2;limit=6;target=kind==='construct'?1:-1;
  zone=ranked(t=>cost(t,2)<=7&&cost(t,2)>=1&&(kind==='construct'?t.h<target:t.h>target),t=>-Math.abs(cost(t,2)-3),2,2);
 }else if(kind==='rallypoint'){
  count=3;limit=6;zone=ranked(t=>near(t)>=3&&Math.max(...distances.map((_,i)=>cost(t,i)))<=15,t=>mean(players,t.coord),3);
 }else return {ok:false,reason:'unsupported-objective'};
 if(zone.length!==count)return {ok:false,reason:'objective-placement'};
 return {ok:true,objective:[kind,zone,limit,target]};
}
export function assembleEncounter({terrain,players,enemies,composition,objective='elimination',base='ridge',opening='standard'}){
 if(!['standard','ambush','distant'].includes(opening))return {ok:false,reason:'unknown-opening'};
 if(!terrainScreen(terrain.cells).connected)return {ok:false,reason:'terrain-connectivity'};
 if(composition.length!==enemies.length)return {ok:false,reason:'composition-count'};
 const screen=deploymentScreen(terrain.cells,players,enemies);
 if(!screen.valid)return {ok:false,reason:screen.reasons[0],screen};
 if(opening==='standard'&&(screen.flags.includes('immediate-contact')||screen.flags.includes('distant-opening')))return {ok:false,reason:'opening-spacing',screen};
 if(opening==='ambush'&&!screen.flags.includes('immediate-contact'))return {ok:false,reason:'opening-spacing',screen};
 if(opening==='distant'&&!screen.flags.includes('distant-opening'))return {ok:false,reason:'opening-spacing',screen};
 const placement=placeObjective(terrain,players,enemies,objective,{targetId:composition[0]?.id});
 if(!placement.ok)return placement;
 const face=(p,others)=>hexFacing(p,others.slice().sort((a,b)=>hexDistance(p,a)-hexDistance(p,b))[0])??0;
 const layout={...structuredClone(terrain.layout),players:['v','r','g'].map((id,i)=>[id,...players[i],face(players[i],enemies)]),enemies:composition.map((u,i)=>[u.id,...enemies[i],u.hp,u.role??null,face(enemies[i],players)]),objective:placement.objective};
 try{
  authoredFootprint(layout);
  const state=encounterState(base,null,[],14,layout);
  if(!validState(state))return {ok:false,reason:'invalid-state'};
  return {ok:true,base,opening,layout,screen,playerKey:canonicalGeometry(players),enemyKey:canonicalGeometry(enemies),terrainKey:terrain.key,state};
 }catch(error){return {ok:false,reason:'engine-rejection',detail:String(error.message)};}
}
