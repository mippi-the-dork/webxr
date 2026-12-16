// Offline terrain generation. Candidate data only, no campaign registration.
import {hexDistance,hexKey,hexNeighbors} from './hex.mjs';
import {archetypeFootprint} from './hex-generation-archetypes.mjs';
import {canonicalGeometry} from './hex-generation-library.mjs';

function rng(seed){
 let x=seed>>>0;
 return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};
}
export function terrainScreen(cells){
 const open=cells.filter(t=>!t.wall),byKey=new Map(open.map(t=>[hexKey(t.coord),t]));
 const seen=new Set(),queue=open.slice(0,1);
 if(queue.length)seen.add(hexKey(queue[0].coord));
 // Conservative, bidirectional, damage-free ordinary movement. Does not
 // assume Climb, Reposition, terrain powers, or optional mobility Stones.
 for(let i=0;i<queue.length;i++)for(const p of hexNeighbors(queue[i].coord)){
  const k=hexKey(p),t=byKey.get(k);
  if(t&&!seen.has(k)&&Math.abs(t.h-queue[i].h)<=1){seen.add(k);queue.push(t);}
 }
 const heights=Object.fromEntries([-2,-1,0,1,2].map(h=>[h,open.filter(t=>t.h===h).length]));
 const degrees=open.map(t=>hexNeighbors(t.coord).filter(p=>byKey.has(hexKey(p))&&Math.abs(byKey.get(hexKey(p)).h-t.h)<=1).length);
 return {open:open.length,reachable:seen.size,connected:open.length>0&&seen.size===open.length,heights,deadEnds:degrees.filter(d=>d<=1).length,mud:open.filter(t=>t.surface==='mud').length,walls:cells.length-open.length};
}
export function generateTerrain(archetype,radius,seed){
 const footprint=archetypeFootprint(archetype,radius),random=rng(seed);
 const axis=Math.floor(random()*3),direction=random()<.5?-1:1,offset=Math.floor(random()*3)-1;
 const axisValue=([q,r])=>[q,r,-q-r][axis]*direction;
 const cells=footprint.cells.map(coord=>{
  const d=hexDistance(coord,[0,0]),a=axisValue(coord)-offset;
  let h=0;
  if(archetype==='basin')h=d<=1?-2:d===2?-1:d===3?0:1;
  else if(archetype==='terrace')h=Math.max(-2,Math.min(2,Math.floor(a/2)));
  else if(archetype==='crossing')h=Math.abs(coord[0])<=1?0:Math.abs(coord[0])===2?1:2;
  else if(archetype==='corridor')h=Math.max(-1,Math.min(1,Math.floor(a/3)));
  else if(archetype==='void')h=d===2?0:1;
  else if(archetype==='branching')h=d<=1?0:Math.min(2,Math.floor(d/2));
  else if(archetype==='asymmetric')h=Math.max(-1,Math.min(2,Math.floor(a/2)));
  else h=d===0?1:0;
  return {coord:[...coord],h,wall:false,surface:random()<.08?'mud':'grass'};
 });
 // Add obstacles only when ordinary bidirectional access is preserved.
 const budget=Math.floor(cells.length*.06);
 const ranked=cells.map((t,i)=>({i,rank:random()})).sort((a,b)=>a.rank-b.rank||a.i-b.i);
 let placed=0;
 for(const {i} of ranked){
  if(placed>=budget)break;
  const t=cells[i];t.wall=true;
  if(terrainScreen(cells).connected){t.surface='grass';placed++;}
  else t.wall=false;
 }
 const screen=terrainScreen(cells);
 return {archetype,radius,seed:seed>>>0,screen,cells,layout:{radius,omit:footprint.omit,h:cells.filter(t=>t.h!==0).map(t=>[...t.coord,t.h]),walls:cells.filter(t=>t.wall).map(t=>t.coord),mud:cells.filter(t=>t.surface==='mud').map(t=>t.coord)},key:canonicalGeometry(cells.map(t=>[...t.coord,t.h,t.wall,t.surface]))};
}
