import {summarizeMiss} from './park-design.mjs?v=20261208-25';
import {customOrderBudget,resetsCustomLayout,TYPES,patternOptions,placementCost,fresh,boardFor,coneSpec,build,start,step,mastery} from './sim.mjs?v=20261208-25';
import {replayOrder} from './creative-core.mjs?v=20261208-36';
function stackScore(a,b){let prefix=0;while(prefix<a.length&&prefix<b.length&&a[prefix]===b[prefix])prefix++;let same=0;for(let i=0;i<Math.min(a.length,b.length);i++)if(a[i]===b[i])same++;return prefix*3+same-Math.abs(a.length-b.length)*1.25-(a.length-prefix)*.65;}
function evaluate(level,index,layout){
 const g=fresh(0,level);g.wave=index;g.credits=customOrderBudget(level,index);g.routeChoice=layout.lane;
 for(const c of layout.carts)if(!build(g,...c))return null;
 if(!start(g))return null;
 for(let i=0;i<500&&g.phase==='run';i++)step(g,1);
 const w=level.orders[index],score=g.correct*30+g.results.reduce((n,r)=>n+stackScore(r.stack,r.expected),0)-layout.carts.length*.14;
 return {score,pass:['complete','won'].includes(g.phase),perfect:g.correct===w.count,correct:g.correct,total:w.count,mastery:mastery(g),miss:summarizeMiss(g.results)};
}
// Search small layouts first, then expand a diverse beam of promising partial recipes.
// Never equate an exhausted bounded search with impossibility.
export async function findLayout(level,index,{limit=1800,yieldEvery=20,cancel=()=>false,onProgress=()=>{}}={}){
 const g=fresh(0,level),board=boardFor(g),w=level.orders[index],needed=new Set(),incoming=new Set();
 for(let i=0;i<w.count;i++){const spec=coneSpec(w,i);spec.recipe.forEach(k=>needed.add(k));spec.stack.forEach(k=>incoming.add(k));}
 const types=(level.machines??Object.keys(TYPES)).filter(t=>needed.has(t)||t==='reclaim'||t==='cherry'||incoming.has(t));
 const candidates=[];for(const t of board.tiles){if(t.kind!=='empty'||g.machines[t.id])continue;for(const type of types)for(const pattern of ['area',...(level.upgrades===false?[]:patternOptions(type))]){const cover=board.coverage[pattern][t.id];if(!cover.length)continue;const cost=placementCost(type,pattern);if(cost>customOrderBudget(level,index))continue;candidates.push({cart:[t.id,type,pattern],cost,rank:(needed.has(type)?4:0)+cover.length*.2-cost*.1});}}
 candidates.sort((a,b)=>b.rank-a.rank||a.cart[0]-b.cart[0]);let checked=0,best=null,partial=null;
 const seen=new Set(),budget=customOrderBudget(level,index),base=board.routes.map((_,lane)=>({lane,carts:[],cost:0,indices:[]}));
 function remember(q,r){const layout={lane:q.lane,carts:q.carts};if(!partial||r.score>partial.score)partial=r;if(r.pass&&(!best||r.correct>best.correct||r.correct===best.correct&&q.cost<best.cost||r.correct===best.correct&&q.cost===best.cost&&q.carts.length<best.layout.carts.length))best={layout,perfect:r.perfect,correct:r.correct,total:r.total,cost:q.cost,checked,miss:r.miss};return r.perfect&&r.pass;}
 async function visit(q){if(checked>=limit||cancel())return null;const key=q.lane+':'+q.indices.join(',');if(seen.has(key))return null;seen.add(key);const r=evaluate(level,index,{lane:q.lane,carts:q.carts});checked++;if(checked%yieldEvery===0){onProgress(checked,limit);await new Promise(r=>setTimeout(r,0));}if(!r)return null;remember(q,r);return {...q,...r};}
 let beam=[];for(const q of base){const r=await visit(q);if(r)beam.push(r);if(best?.perfect)return {...best,checked};}
 for(let depth=1;depth<=Math.min(6,budget)&&checked<limit&&!cancel();depth++){
  const next=[],depthBudget=depth===1?Math.min(limit,Math.max(40,Math.floor(limit*.40))):Math.min(limit,checked+Math.max(100,Math.floor(limit*.21)));
  // Round-robin expansion prevents one seed or lane consuming every trial.
  const parents=beam,indices=parents.map(()=>0);let active=true;while(active&&checked<depthBudget&&!cancel()){active=false;for(let j=0;j<parents.length&&checked<depthBudget;j++){const p=parents[j];let n;while(indices[j]<candidates.length){const i=indices[j]++,c=candidates[i];if(p.cost+c.cost>budget||p.carts.some(a=>a[0]===c.cart[0]))continue;const ids=[...p.indices,i].sort((a,b)=>a-b),key=p.lane+':'+ids.join(',');if(seen.has(key))continue;n={lane:p.lane,carts:ids.map(k=>candidates[k].cart),cost:p.cost+c.cost,indices:ids};break;}if(!n)continue;active=true;const r=await visit(n);if(r)next.push(r);if(best?.perfect)return {...best,checked};}}
  if(!next.length)break;next.sort((a,b)=>b.score-a.score||a.cost-b.cost);const diversity=new Map();beam=[];for(const n of next){const sig=n.lane+':'+n.carts.map(c=>c[1]).sort().join(',');const count=diversity.get(sig)||0;if(count>=4)continue;diversity.set(sig,count+1);beam.push(n);if(beam.length>=20)break;}
 }
 if(cancel())return best&&replayOrder(level,index,best.layout)?{...best,checked,cancelled:true}:{cancelled:true,checked,layout:null};
 // The independent proof replay is the final authority.
 if(best&&replayOrder(level,index,best.layout))return {...best,checked};
 return {layout:null,perfect:false,checked,correct:partial?.correct??0,total:w.count,miss:partial?.miss??null};
}
