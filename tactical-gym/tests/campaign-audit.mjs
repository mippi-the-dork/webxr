// Bounded design probe: legal actions only, no claim of optimality or human difficulty.
import {alive,unit,unitActions,targets,act,copy,endRound,distance,occupant,CLASSES,MODIFIERS,validSave} from '../sim.mjs';
import {ENCOUNTERS,newExpedition,battleFor,settleBattle,chooseReward,rewardOptions,routeOptions,enterNode,validExpedition,JOB_STONES} from '../expedition.mjs';
import {OPENING_ROUTE} from './expedition-audit.mjs';
const squad=s=>alive(s).filter(u=>u.team==='player'), foes=s=>alive(s).filter(u=>u.team==='enemy');
const hp=us=>us.reduce((n,u)=>n+u.hp,0);
const full={v:12,r:8,g:9};
const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
function score(s,policy){
 const p=squad(s),e=foes(s),o=s.objective;
 if(s.outcome)return s.outcome==='victory'?10000+hp(p)*20:-10000+hp(p);
 let n=hp(p)*12+p.length*35-hp(e)*10-e.length*25;
 if(o&&policy!=='damage'){
  const near=u=>Math.min(...o.zone.map(z=>distance(z,u.pos)));
  if(o.kind==='escort')n-=near(unit(s,o.escort))*35;
  if(o.kind==='capture')n+=o.held*90+(o.zone.some(z=>occupant(s,z)?.team==='player')?65:0)-(o.zone.some(z=>occupant(s,z)?.team==='enemy')?80:0)-Math.min(...p.map(near))*15;
  if(o.kind==='defend')n+=(o.zone.some(z=>occupant(s,z)?.team==='player')?65:0)-Math.min(...p.map(near))*14+e.reduce((a,u)=>a+Math.min(5,near(u))*8,0);
  if(o.kind==='survive')n+=p.reduce((a,u)=>a+Math.min(5,...e.map(v=>distance(u.pos,v.pos)))*4,0);
 }else if(e.length)n-=p.filter(u=>u.kind!=='geomancer').reduce((a,u)=>a+Math.min(...e.map(v=>distance(u.pos,v.pos)))*2,0);
 return n;
}
const key=s=>JSON.stringify([s.units.map(u=>[u.hp,u.ap,u.pos,u.face]),s.tiles.map(t=>[t.h,t.surface]),s.guard,s.objective,s.outcome]);
export function plan(s,{width=3,depth=8,policy='systemic',seed=1}={}){
 const random=rng(seed),start=copy(s);start.events=[];start.undo=null;
 let beam=[{s:start,trace:[]}],best=null;
 const value=t=>{const n=copy(t.s);if(!n.outcome)endRound(n);return score(n,policy)-t.trace.length*.1;};
 for(let d=0;d<=depth&&beam.length;d++){
  for(const t of beam){const rank=value(t);if(!best||rank>best.rank)best={trace:t.trace,rank};}
  if(d===depth)break;
  const next=[],seen=new Set();
  for(const t of beam)if(!t.s.outcome)for(const u of squad(t.s))for(const a of unitActions(t.s,u.id)){
   if(policy==='damage'&&!['move','reposition','strike','shoot'].includes(a))continue;
   for(const p of targets(t.s,u.id,a)){
    const state=copy(t.s);state.events=[];state.undo=null;
    if(!act(state,u.id,a,p).ok)throw Error('illegal generated action');
    const k=key(state);if(seen.has(k))continue;seen.add(k);
    // Score immediate consequences plus remaining attack opportunities.
    const lanes=squad(state).reduce((n,v)=>n+unitActions(state,v.id).filter(a=>['strike','shoot','shove','cleave','snipe','bulwark'].includes(a)).reduce((m,a)=>m+Math.min(3,targets(state,v.id,a).length),0),0);
    next.push({s:state,trace:[...t.trace,[u.id,a,p]],rank:score(state,policy)+lanes*3+random()*.001});
   }
  }
  beam=next.sort((a,b)=>b.rank-a.rank).slice(0,width);
 }
 return best.trace;
}
export function fight(s,opts={}){
 const trace=[],usage={},initialHP=hp(squad(s)),initialEnemies=hp(foes(s));
 let healed=0,refunds=0;
 for(let i=0;i<(opts.rounds??12)&&!s.outcome;i++){
  const steps=plan(s,{...opts,seed:(opts.seed??1)+i});
  for(const step of steps){s.events=[];if(!act(s,...step).ok)throw Error('planner replay diverged');trace.push(step);usage[step[1]]=(usage[step[1]]??0)+1;for(const e of s.events){if(e.type==='heal')healed+=e.amount??0;if(e.type==='refund')refunds++;}}
  if(!s.outcome){trace.push(['end']);endRound(s);}
 }
 return {outcome:s.outcome??'timeout',round:s.round,initialHP,hp:hp(squad(s)),survivors:squad(s).length,initialEnemies,remainingEnemies:hp(foes(s)),healed,refunds,usage,trace,reason:s.resultReason??null};
}
export function run(seed,rewardPolicy,opts={}){
 const r=newExpedition(seed,9,opts.job??null),battles=[],rewards=[];
 while(r.status==='battle'){
  const result=fight(r.battle,{...opts,seed:seed+r.stage*101});
  battles.push({node:r.node,stage:r.stage,...result});
  if(!settleBattle(r))return {seed,rewardPolicy,status:'timeout',stage:r.stage,battles,rewards};
  if(!validExpedition(r))throw Error('invalid settled checkpoint '+r.node);
  if(r.status!=='reward')break;
  const choices=rewardOptions(r),upgrades=choices.filter(x=>MODIFIERS[x]);
  const best=upgrades.find(x=>MODIFIERS[x].job)??upgrades[0]??'recover';
  const reward=rewardPolicy==='recover'?'recover':rewardPolicy==='draft'?best:result.hp<17?'recover':best;
  if(!chooseReward(r,reward)||!validExpedition(r))throw Error('invalid reward '+reward);rewards.push(reward);
  if(r.status==='victory')break;
  const routes=routeOptions(r),node=routes[(seed+r.stage)%routes.length];
  if(!enterNode(r,node)||!validExpedition(r))throw Error('invalid route '+node);
 }
 return {seed,rewardPolicy,status:r.status,stage:r.stage,battles,rewards};
}
export function study(mode='encounters',seed=1,opts={}){
 if(mode==='encounters')return Object.keys(ENCOUNTERS).map(node=>({node,...fight(battleFor(node,full,[]),{...opts,seed})}));
 if(mode==='jobs')return JOB_STONES.flatMap(job=>['marsh','bastion','summit'].map(node=>({job,node,...fight(battleFor(node,full,[job,...Object.keys(MODIFIERS).filter(x=>MODIFIERS[x].requires===job)]),{...opts,seed})})));
 if(mode==='campaign')return ['recover','draft','adaptive'].map(p=>run(seed,p,opts));
 throw Error('unknown study '+mode);
}
if(process.argv[1]?.endsWith('campaign-audit.mjs')){
 const mode=process.argv[2]??'encounters',seed=Number(process.argv[3]??1),width=Number(process.argv[4]??2);
 const results=study(mode,seed,{width});
 console.log(JSON.stringify({mode,seed,width,results},null,2));
}
