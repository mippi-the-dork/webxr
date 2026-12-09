// Bounded design probe: legal actions only, no claim of optimality or human difficulty.
import {alive,unit,unitActions,targets,act,copy,endRound,distance,occupant,CLASSES,MODIFIERS,validSave,coords,inBounds,DIRS,key as tileKey,reachable,clearLine,facing} from '../sim.mjs';
import {ENCOUNTERS,newExpedition,battleFor,settleBattle,chooseReward,rewardOptions,routeOptions,enterNode,validExpedition,JOB_STONES} from '../expedition.mjs';
import {OPENING_ROUTE} from './expedition-audit.mjs';
const squad=s=>alive(s).filter(u=>u.team==='player'), foes=s=>alive(s).filter(u=>u.team==='enemy');
const hp=us=>us.reduce((n,u)=>n+u.hp,0);
const full={v:12,r:8,g:9};
const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
// Weighted path distance accounts for walls, climb limits, mud and occupied tiles.
function routeDistance(s,u,goals){
 if(!u?.hp)return 99;
 const queue=[u.pos],cost=new Map([[u.pos,0]]);
 while(queue.length){queue.sort((a,b)=>cost.get(a)-cost.get(b));const p=queue.shift(),d=cost.get(p);if(goals.includes(p))return d;
 const [x,z]=coords(p);for(const [dx,dz] of DIRS){if(!inBounds(x+dx,z+dz))continue;const q=tileKey(x+dx,z+dz),t=s.tiles[q];if(t.wall||Math.abs(t.h-s.tiles[p].h)>1)continue;const v=occupant(s,q),next=d+(t.surface==='mud'?2:1)+(v&&v.id!==u.id?4:0);if(next<(cost.get(q)??Infinity)){cost.set(q,next);queue.push(q);}}}
 return 25+Math.min(...goals.map(p=>distance(u.pos,p)));
}
function score(s,policy){
 const p=squad(s),e=foes(s),o=s.objective;
 if(s.outcome)return s.outcome==='victory'?10000+hp(p)*20:-10000+hp(p);
 let n=hp(p)*12+p.length*35-hp(e)*10-e.length*25;
 if(o&&policy!=='damage'){
  const near=u=>Math.min(...o.zone.map(z=>distance(z,u.pos)));
  if(o.kind==='escort'){const courier=unit(s,o.escort);n-=routeDistance(s,courier,o.zone)*90;n+=courier.hp*18;}
  if(o.kind==='capture')n+=o.held*90+(o.zone.some(z=>occupant(s,z)?.team==='player')?65:0)-(o.zone.some(z=>occupant(s,z)?.team==='enemy')?80:0)-Math.min(...p.map(near))*15;
  if(o.kind==='defend')n+=(o.zone.some(z=>occupant(s,z)?.team==='player')?145:0)-Math.min(...p.map(near))*25+e.reduce((a,u)=>a+Math.min(5,near(u))*18,0);
  if(o.kind==='survive')n+=p.reduce((a,u)=>a+Math.min(5,...e.map(v=>distance(u.pos,v.pos)))*4,0);
 }else if(e.length){
  n-=p.filter(u=>u.kind!=='geomancer').reduce((a,u)=>a+Math.min(...e.map(v=>distance(u.pos,v.pos)))*2,0);
  if(policy==='progress'&&p.length===1&&p[0].kind==='geomancer'&&s.campaignRules>=11){
   const u=p[0],goals=s.tiles.map((_,i)=>i).filter(i=>!s.tiles[i].wall&&(!occupant(s,i)||i===u.pos)&&e.some(v=>distance(i,v.pos)<=2&&distance(i,v.pos)>0&&clearLine(s,i,v.pos)));
   if(goals.length)n-=routeDistance(s,u,goals)*22;
   n+=e.reduce((a,v)=>a+(v.kind==='bulwark'&&v.face===facing(v.pos,u.pos)?0:distance(u.pos,v.pos)<=2&&clearLine(s,u.pos,v.pos)?12:0),0);
  }
 }
 return n;
}
const key=s=>JSON.stringify([s.units.map(u=>[u.hp,u.ap,u.pos,u.face]),s.tiles.map(t=>[t.h,t.surface]),s.guard,s.objective,s.outcome]);
export function plan(s,{width=3,depth=8,policy='systemic',seed=1}={}){
 const random=rng(seed),start=copy(s);start.events=[];start.undo=null;
 let beam=[{s:start,trace:[]}],best=null;
 const value=t=>{const n=copy(t.s);if(!n.outcome)endRound(n);return score(n,policy)-t.trace.length*.1;};
 const objective=s.objective?.kind; if(objective==='escort'||objective==='defend')width=Math.max(width,5);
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
    const lanes=squad(state).reduce((n,v)=>n+unitActions(state,v.id).filter(a=>['strike','shoot','shove','cleave','snipe','bulwark','pebble'].includes(a)).reduce((m,a)=>m+Math.min(3,targets(state,v.id,a).length),0),0);
    next.push({s:state,trace:[...t.trace,[u.id,a,p]],rank:score(state,policy)+lanes*3+random()*.001});
   }
  }
  next.sort((a,b)=>b.rank-a.rank);beam=next.slice(0,width);if(objective==='escort'){const courier=s.objective.escort;const bestCourier=next.filter(t=>t.trace.at(-1)?.[0]===courier).sort((a,b)=>routeDistance(a.s,unit(a.s,courier),s.objective.zone)-routeDistance(b.s,unit(b.s,courier),s.objective.zone)||b.rank-a.rank)[0];if(bestCourier&&!beam.includes(bestCourier))beam[beam.length-1]=bestCourier;}
 }
 return best.trace;
}
export function fight(s,opts={}){
 const trace=[],usage={},initialHP=hp(squad(s)),initialEnemies=hp(foes(s));
 let healed=0,refunds=0;const rounds=[],seenRounds=new Map();
 for(let i=0;i<(opts.rounds??12)&&!s.outcome;i++){
  const signature=key(s);seenRounds.set(signature,(seenRounds.get(signature)??0)+1);const steps=plan(s,{...opts,seed:(opts.seed??1)+i});rounds.push({round:s.round,heroes:hp(squad(s)),enemies:hp(foes(s)),repeated:seenRounds.get(signature),actions:steps.length});
  for(const step of steps){s.events=[];if(!act(s,...step).ok)throw Error('planner replay diverged');trace.push(step);usage[step[1]]=(usage[step[1]]??0)+1;for(const e of s.events){if(e.type==='heal')healed+=e.amount??0;if(e.type==='refund')refunds++;}}
  if(!s.outcome){trace.push(['end']);endRound(s);}
 }
 return {outcome:s.outcome??'timeout',round:s.round,initialHP,hp:hp(squad(s)),survivors:squad(s).length,initialEnemies,remainingEnemies:hp(foes(s)),healed,refunds,usage,trace,rounds,repeatedStates:Math.max(0,...seenRounds.values()),reason:s.resultReason??null};
}
const hash=(name,seed)=>[...name].reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619)>>>0,seed>>>0);
export function run(seed,rewardPolicy,opts={}){
 const model=opts.recovery??'current';const production=model==='production';const r=newExpedition(seed,production?(opts.catalog??10):9,opts.job??null),battles=[],rewards=[];const transitions=[];const resultOf=(status)=>({seed,catalog:r.catalog,rewardPolicy,status,stage:r.stage,battles,rewards,transitions,expeditionReason:r.reason});
 while(r.status==='battle'){
  const result=fight(r.battle,{...opts,seed:seed+r.stage*101});
  battles.push({node:r.node,stage:r.stage,...result,heroes:Object.fromEntries(r.battle.units.filter(u=>u.team==='player').map(u=>[u.id,u.hp])),enemies:Object.fromEntries(r.battle.units.filter(u=>u.team==='enemy').map(u=>[u.id,{hp:u.hp,pos:u.pos,role:u.role??null}])),modifiers:[...r.modifiers]});
  if(!settleBattle(r))return resultOf('timeout');
  if((model==='current'||production)&&!validExpedition(r))throw Error('invalid settled checkpoint '+r.node);
  if(r.status!=='reward')break;
  const choices=rewardOptions(r),upgrades=choices.filter(x=>MODIFIERS[x]);
  const best=upgrades.find(x=>MODIFIERS[x].job)??upgrades[0]??'recover';
  const reward=['passive','recovery-and-reward'].includes(model)?best:rewardPolicy==='recover'?'recover':rewardPolicy==='draft'?best:result.hp<17?'recover':best;
  if(!chooseReward(r,reward))throw Error('invalid reward '+reward);if((model==='current'||production)&&!validExpedition(r))throw Error('invalid reward checkpoint '+reward);rewards.push(reward);
  if(r.status==='victory')break;
  // Match preferred route by stable identity, not index in a filtered list.
  const before=production?{...r.history.at(-1).hp}:{...r.hp},actEnd=r.stage%4===3;
  // Experimental recovery is intentionally outside the production save contract.
  if(model!=='current'&&!production){
   const amount=model==='recovery-and-reward'?5:['passive','hybrid3','act-rest','act-reassembly'].includes(model)?3:2;
   for(const id of Object.keys(full))if(r.hp[id]>0)r.hp[id]=actEnd&&['act-rest','act-reassembly'].includes(model)?full[id]:Math.min(full[id],r.hp[id]+amount);
   if(actEnd&&model==='act-reassembly'){for(const id of Object.keys(full))if(!r.hp[id])r.hp[id]=Math.ceil(full[id]/2);}
   else if(actEnd&&opts.revive){const fallen=Object.keys(full).find(id=>r.hp[id]===0);if(fallen)r.hp[fallen]=Math.ceil(full[fallen]/2);}
  }
  const routes=routeOptions(r),priority=opts.routePlan?.[r.stage+1]??routes.slice().sort((a,b)=>hash(a,seed+r.stage)-hash(b,seed+r.stage));
  const node=priority.find(n=>routes.includes(n));transitions.push({stage:r.stage,actEnd,reward,before,after:{...r.hp},preferred:priority[0],chosen:node??null,matched:node===priority[0]});if(!node)return resultOf('route-blocked');
  if(!enterNode(r,node)||((model==='current'||production)&&!validExpedition(r)))throw Error('invalid route '+node);
 }
 return resultOf(r.status);
}
export function study(mode='encounters',seed=1,opts={}){
 if(mode==='encounters')return Object.keys(ENCOUNTERS).map(node=>({node,...fight(battleFor(node,full,[]),{...opts,seed})}));
 if(mode==='jobs')return JOB_STONES.flatMap(job=>['marsh','bastion','summit'].map(node=>({job,node,...fight(battleFor(node,full,[job,...Object.keys(MODIFIERS).filter(x=>MODIFIERS[x].requires===job)]),{...opts,seed})})));
 if(mode==='campaign')return ['recover','draft','adaptive'].map(p=>run(seed,p,opts));
 if(mode==='production')return [{model:'production',...run(seed,'adaptive',{...opts,recovery:'production'})}];
 if(mode==='oracle-diagnostics')return [6,12,14,19,37,47,49,43].filter(x=>x===seed).flatMap(()=>['systemic','progress'].map(policy=>({policy,...run(seed,'adaptive',{...opts,policy,catalog:11,recovery:'production',rounds:24})})));
 if(mode==='stone-combo')return [11,12].flatMap(catalog=>['systemic','progress'].map(policy=>({policy,...run(seed,'adaptive',{...opts,policy,catalog,recovery:'production',rounds:24})})));
 if(mode==='fallback')return [10,11].map(catalog=>run(seed,'adaptive',{...opts,catalog,recovery:'production'}));
 if(['recovery','act-recovery','planner'].includes(mode)){const routePlan={};const template=newExpedition(seed,9);for(let i=0;i<11;i++){template.battle.outcome='victory';settleBattle(template);chooseReward(template,'skip');const routes=routeOptions(template).sort((a,b)=>hash(a,seed+i)-hash(b,seed+i));routePlan[i+1]=routes;enterNode(template,routes[0]);}if(mode==='planner')return [2,6,12].map(width=>({model:'hybrid3',width,...run(seed,'adaptive',{...opts,width,routePlan,recovery:'hybrid3'})}));
 const models=mode==='act-recovery'?['current','hybrid3','act-rest','act-reassembly','recovery-and-reward']:['current','passive','hybrid','hybrid-revive'];
 return models.map(model=>({model,...run(seed,'adaptive',{...opts,routePlan,recovery:model==='hybrid-revive'?'hybrid':model,revive:model==='hybrid-revive'})}));}
 if(mode==='upgrades')return [null,...Object.keys(MODIFIERS).filter(id=>!MODIFIERS[id].job&&!MODIFIERS[id].requires)].flatMap(mod=>['marsh','summit'].map(node=>({mod,node,...fight(battleFor(node,full,mod?[mod]:[]),{...opts,seed})})));
 throw Error('unknown study '+mode);
}
if(process.argv[1]?.endsWith('campaign-audit.mjs')){
 const mode=process.argv[2]??'encounters',seed=Number(process.argv[3]??1),width=Number(process.argv[4]??2);
 const results=study(mode,seed,{width});
 console.log(JSON.stringify({mode,seed,width,results},null,2));
}
