// Internal design audit, not an optimal solver or player-facing hint system.
import {fresh,fixture,alive,CLASSES,ACTIONS,targets,act,copy,endRound,distance,unit} from '../sim.mjs';
import {fileURLToPath} from 'node:url';
const policyNames=['damage-only','positioning','systemic'];
const squad=s=>alive(s).filter(u=>u.team==='player'),foes=s=>alive(s).filter(u=>u.team==='enemy');
const hp=us=>us.reduce((n,u)=>n+u.hp,0);
function shots(s){
 return squad(s).reduce((n,u)=>n+CLASSES[u.kind].actions.filter(a=>ACTIONS[a].target==='enemy').reduce((m,a)=>m+targets(s,u.id,a).length*u.ap,0),0);
}
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
export function runStrategy(name,policy,seed=1,state=null){
 const s=state??(name==='main'?fresh():fixture(name)),random=rng(seed);const initial=hp(squad(s));let playerActions=0,terrain=0,shoves=0,trace=[];
 for(let round=0;round<16&&!s.outcome;round++){
  for(let i=0;i<6&&!s.outcome;i++){
   let best=null;const priorShots=policy==='systemic'?shots(s):0,priorFoes=foes(s),priorSquad=squad(s);
   for(const u of priorSquad.filter(u=>u.ap>0))for(const a of CLASSES[u.kind].actions){
    if(policy==='damage-only'&&!['strike','shoot','move','reposition'].includes(a))continue;
    if(policy==='positioning'&&['raise','lower'].includes(a))continue;
    for(const p of targets(s,u.id,a)){
     const t=copy(s);act(t,u.id,a,p);
     let score=(hp(priorFoes)-hp(foes(t)))*10-(hp(priorSquad)-hp(squad(t)))*20+(priorFoes.length-foes(t).length)*30;
     if(['move','reposition'].includes(a)&&priorFoes.length){const nearest=pos=>Math.min(...priorFoes.map(e=>distance(pos,e.pos)));score+=(nearest(u.pos)-nearest(p))*.7;}
     if(policy==='systemic'&&['raise','lower','shove','move','reposition'].includes(a)){score+=(shots(t)-priorShots)*4;}
     if(t.outcome==='victory')score+=1000;
     score+=random()*.01;
     if(!best||score>best.score)best={id:u.id,a,p,score};
    }
   }
   if(!best||best.score<.02)break;
   act(s,best.id,best.a,best.p);trace.push([best.id,best.a,best.p]);playerActions++;if(['raise','lower'].includes(best.a))terrain++;if(best.a==='shove')shoves++;
  }
  if(!s.outcome){trace.push(['end']);endRound(s);}
 }
 return {outcome:s.outcome||'timeout',round:s.round,remainingHP:hp(squad(s)),initialHP:initial,survivors:squad(s).length,playerActions,terrain,shoves,trace};
}
export function audit(seeds=4){return ['main','legacy','crossfire','ridge','ledge','collision'].flatMap(scenario=>policyNames.map(policy=>{
 const runs=Array.from({length:seeds},(_,i)=>runStrategy(scenario,policy,i+1));
 const mean=k=>+(runs.reduce((n,r)=>n+r[k],0)/runs.length).toFixed(2);
 return {scenario,policy,runs:runs.length,wins:runs.filter(r=>r.outcome==='victory').length,losses:runs.filter(r=>r.outcome==='defeat').length,timeouts:runs.filter(r=>r.outcome==='timeout').length,meanHP:mean('remainingHP'),meanActions:mean('playerActions'),meanTerrain:mean('terrain'),meanShoves:mean('shoves')};
 }));}
if(process.argv[1]===fileURLToPath(import.meta.url))console.table(audit());
