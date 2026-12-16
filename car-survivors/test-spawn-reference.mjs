// Frozen P1.4 pre-optimization reference. Uses the existing exact visibility predicate.
import {roadSpawnVisible} from './road-spawn.mjs';
export function referenceSpawnPosition(road,points,view,player,margin,{random=Math.random,occupied=[],minDistance=18,maxDistance=150,padding=48,profile=null}={}){
 let mark=profile?profile.begin():0;
 const finish=value=>{if(profile){profile.phase('occupancySelection',mark);profile.end()}return value};
 const eligible=[];
 for(const p of points){
  const d=Math.hypot(p.x-player.x,p.z-player.z);
  if(d<minDistance||d>maxDistance||roadSpawnVisible(view,p,margin,padding)||!road.contains(p,margin))continue;
  eligible.push({p,d});
 }
 if(profile)mark=profile.phase('candidateFilter',mark);
 if(!eligible.length)return finish(null);
 eligible.sort((a,b)=>a.d-b.d);
 // Select from the closest offscreen band, with modest distribution.
 const limit=eligible[0].d+24;
 const nearby=eligible.filter(q=>q.d<=limit);
 if(profile)mark=profile.phase('candidateOrdering',mark);
 const start=Math.min(nearby.length-1,Math.floor(random()*nearby.length));
 const free=p=>occupied.every(e=>Math.hypot(e.x-p.x,e.z-p.z)>margin+(e.margin??margin));
 // Prefer a little breathing room, not a packed line of touching vehicles.
 // Bounded probes preserve spawn cost and the existing fallback capacity.
 let best=null,bestScore=-Infinity;
 for(let i=0;i<Math.min(12,nearby.length);i++){
  const p=nearby[i===0?start:Math.min(nearby.length-1,Math.floor(random()*nearby.length))].p;
  let gap=Infinity;for(const e of occupied)gap=Math.min(gap,Math.hypot(e.x-p.x,e.z-p.z)-margin-(e.margin??margin));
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

