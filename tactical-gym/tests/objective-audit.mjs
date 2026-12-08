// Greedy comparison for encounter iteration; not a difficulty estimate or optimal solver.
import {mission,MISSIONS,alive,unit,CLASSES,targets,act,copy,endRound,distance,occupant,coords,inBounds,DIRS,key} from '../sim.mjs';
const squad=s=>alive(s).filter(u=>u.team==='player'),foes=s=>alive(s).filter(u=>u.team==='enemy');
const hp=us=>us.reduce((n,u)=>n+u.hp,0);
function route(s,u,goal){
 const q=[[u.pos,0]],seen=new Set([u.pos]);
 while(q.length){const [p,n]=q.shift();if(goal.includes(p))return n;const [x,z]=coords(p);
 for(const [dx,dz] of DIRS){if(!inBounds(x+dx,z+dz))continue;const k=key(x+dx,z+dz);if(seen.has(k)||s.tiles[k].wall||occupant(s,k)||Math.abs(s.tiles[p].h-s.tiles[k].h)>1)continue;seen.add(k);q.push([k,n+1]);}}
 return 16+Math.min(...goal.map(p=>distance(u.pos,p)));
}
function utility(s){
 const o=s.objective,z=o.zone,players=squad(s),enemies=foes(s);
 const nearest=(u)=>Math.min(...z.map(p=>distance(u.pos,p)));
 if(o.kind==='escort'){
  const courier=unit(s,o.escort);
  return courier.hp*12-route(s,courier,z)*18+players.filter(u=>u.id!==courier.id).reduce((n,u)=>n-Math.min(4,distance(u.pos,courier.pos)),0);
 }
 if(o.kind==='capture'){
  const friendly=z.some(p=>occupant(s,p)?.team==='player'),enemy=z.some(p=>occupant(s,p)?.team==='enemy');
  return (friendly?55:0)-(enemy?70:0)-Math.min(...players.map(nearest))*12+o.held*100;
 }
 if(o.kind==='defend'){
  const gate=z[0],guard=occupant(s,gate);
  return (guard?.team==='player'?65:0)-Math.min(...players.map(nearest))*15+enemies.reduce((n,u)=>n+Math.min(5,nearest(u))*9,0);
 }
 return hp(players)*8+players.reduce((n,u)=>n+Math.min(4,...enemies.map(e=>distance(u.pos,e.pos)))*2,0);
}
export function runMission(name,policy,seed,state=null){
 const s=state??mission(name),aware=policy==='objective-aware';let actions=0,trace=[];
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 while(!s.outcome&&s.round<=s.objective.limit){
  for(let i=0;i<6&&!s.outcome;i++){
   let best=null;
   const prior=aware?utility(s):0;
   for(const u of squad(s).filter(u=>u.ap>0))for(const a of CLASSES[u.kind].actions){
    if(!aware&&['raise','lower','shove'].includes(a))continue;
    for(const p of targets(s,u.id,a)){
     const t=copy(s);act(t,u.id,a,p);
     let score=(hp(foes(s))-hp(foes(t)))*10-(hp(squad(s))-hp(squad(t)))*20+(foes(s).length-foes(t).length)*25;
     if(['move','reposition'].includes(a)&&foes(s).length&&!aware){const near=pos=>Math.min(...foes(s).map(e=>distance(pos,e.pos)));score+=(near(u.pos)-near(p))*.7;}
     if(aware&&squad(t).length)score+=utility(t)-prior;
     if(t.outcome==='victory')score+=10000;
     if(t.outcome==='defeat')score-=10000;
     score+=random()*.01;
     if(!best||score>best.score)best={id:u.id,a,p,score};
    }
   }
   if(!best||best.score<.02)break;
   act(s,best.id,best.a,best.p);trace.push([best.id,best.a,best.p]);actions++;
  }
  if(!s.outcome){trace.push(['end']);endRound(s);}
 }
 return {outcome:s.outcome||'timeout',round:s.round,hp:hp(squad(s)),actions,terrain:s.stats.terrain,reason:s.resultReason,trace};
}
export function audit(seeds=8){return Object.keys(MISSIONS).flatMap(name=>['damage-only','objective-aware'].map(policy=>{
 const runs=Array.from({length:seeds},(_,i)=>runMission(name,policy,i+1));
 return {mission:name,policy,runs:seeds,wins:runs.filter(r=>r.outcome==='victory').length,losses:runs.filter(r=>r.outcome==='defeat').length,timeouts:runs.filter(r=>r.outcome==='timeout').length,meanHP:+(runs.reduce((n,r)=>n+r.hp,0)/seeds).toFixed(2),meanTerrain:+(runs.reduce((n,r)=>n+r.terrain,0)/seeds).toFixed(2)};
}));}
if(process.argv[1]?.endsWith('objective-audit.mjs'))console.table(audit());
