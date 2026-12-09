// A bounded planning probe, not an optimal solver or human difficulty estimate.
import {LAB_MAPS,LAB_BUILDS,labState} from '../lab.mjs';
import {unitActions,unit,alive,act,targets,copy,endRound,distance,guardActive,previewAction} from '../sim.mjs';
import {newExpedition,settleBattle,rewardOptions,routeOptions,chooseReward,enterNode} from '../expedition.mjs';
import {OPENING_ROUTE} from './expedition-audit.mjs';
import {runMission} from './objective-audit.mjs';
import {runStrategy} from './strategy-audit.mjs';
const player=s=>alive(s).filter(u=>u.team==='player'),enemy=s=>alive(s).filter(u=>u.team==='enemy');
const hp=us=>us.reduce((n,u)=>n+u.hp,0);
const stateKey=s=>JSON.stringify([s.units.map(u=>[u.hp,u.pos,u.ap,u.face]),s.tiles.map(t=>t.h),s.guard??null,s.outcome]);
const utility=s=>s.outcome==='victory'?10000+hp(player(s))*12:s.outcome==='defeat'?-10000:
 hp(player(s))*12+player(s).length*25-hp(enemy(s))*10-enemy(s).length*30-
 player(s).filter(u=>u.kind!=='geomancer').reduce((n,u)=>n+Math.min(...enemy(s).map(v=>distance(u.pos,v.pos))),0);
// Preserve promising displacement setup in the beam even when an earth edit
// has no direct damage. This is evaluated for every loadout, not just control.
function shovePotential(s){
 const v=unit(s,'v');if(!v?.hp||!v.ap||s.outcome)return 0;
 return Math.max(0,...targets(s,'v','shove').filter(p=>enemy(s).some(u=>u.pos===p)).map(p=>previewAction(s,'v','shove',p).damage));
}
const options=s=>player(s).flatMap(u=>unitActions(s,u.id).flatMap(a=>targets(s,u.id,a).map(p=>[u.id,a,p])));
// Keep a small set of distinct sequences per AP spent. Compare the consequences
// of ending the phase now vs continuing. This includes protection and setup.
export function planPhase(s,width=6){
 let beam=[{s:copy(s),trace:[]}],best=null;
 const value=t=>{const next=copy(t.s);if(!next.outcome)endRound(next);return utility(next)-t.trace.length*.15;};
 for(let depth=0;depth<=6;depth++){
  for(const t of beam){const score=value(t);if(!best||score>best.score)best={...t,score};}
  if(depth===6)break;
  const candidates=[],seen=new Set();
  for(const t of beam){
   if(t.s.outcome)continue;
   for(const step of options(t.s)){
    const next=copy(t.s);next.events=[];next.undo=null;act(next,...step);const k=stateKey(next);if(seen.has(k))continue;seen.add(k);
    // The short-term score keeps setup candidates in contention, but does not
    // reward arbitrary terrain edits. Guard is scored at the end-phase stage.
    const score=utility(next)+shovePotential(next)*8+(next.guard&&guardActive(next,next.guard)?14:0);
    candidates.push({s:next,trace:[...t.trace,step],score});
   }
  }
  beam=candidates.sort((a,b)=>b.score-a.score).slice(0,width);if(!beam.length)break;
 }
 return best.trace;
}
export function runLab(map,build,width=6){
 const s=labState(map,build),trace=[],effects={aftershock:0,ricochet:0,fault:0,guard:0};
 for(let i=0;i<10&&!s.outcome;i++){
  const steps=planPhase(s,width);for(const step of steps){
   s.events=[];act(s,...step);trace.push(step);
   for(const e of s.events)if(Object.hasOwn(effects,e.type)&&e.type!=='guard')effects[e.type]++;
  }
  if(!s.outcome){s.events=[];endRound(s);trace.push(['end']);effects.guard+=s.events.filter(e=>e.type==='guard'&&e.message.includes('blocks')).length;}
 }
 return {map,build,outcome:s.outcome??'timeout',round:s.round,hp:hp(player(s)),actions:trace.filter(x=>x[0]!=='end').length,...effects,opening:trace.slice(0,trace.findIndex(x=>x[0]==='end')<0?trace.length:trace.findIndex(x=>x[0]==='end')).map(([id,a,p])=>id+':'+a+'@'+p).join(' '),trace};
}
// Matched first-reward experiment: same opening, seed, route and second
// recovery. The first offered behavior modifier is the only intervention.
export function matchedReward(seed,choice,branch='branch'){
 const r=newExpedition(seed,2);for(const [id,a,p] of OPENING_ROUTE)id==='end'?endRound(r.battle):act(r.battle,id,a,p);
 settleBattle(r);const reward=choice==='recover'?'recover':rewardOptions(r)[1];
 chooseReward(r,reward);const node=branch==='survive'?routeOptions(r)[0]:routeOptions(r).at(-1);enterNode(r,node);
 runMission(node,'objective-aware',seed+1,r.battle);
 if(!settleBattle(r))return {seed,node,reward,outcome:'timeout',hp:hp(player(r.battle))};
 if(r.status==='reward'){chooseReward(r,'recover');enterNode(r,'elite');runStrategy('main','systemic',seed+2,r.battle);settleBattle(r);}
 return {seed,node,reward,outcome:r.status,hp:hp(player(r.battle))};
}
if(process.argv[1]?.endsWith('lab-audit.mjs')){
 for(const map of Object.keys(LAB_MAPS))for(const build of Object.keys(LAB_BUILDS)){
  const {trace,...result}=runLab(map,build);console.log(JSON.stringify(result));
 }
 for(const branch of ['survive','branch'])for(let seed=1;seed<=12;seed++)console.log(JSON.stringify({branch,recover:matchedReward(seed,'recover',branch),draft:matchedReward(seed,'draft',branch)}));
}
