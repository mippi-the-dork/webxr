// Deliberately bounded helper. No failed search implies unsolvability.
import {TYPES,patternOptions,placementCost,fresh,boardFor,coneSpec} from './sim.mjs?v=20261207-4';
import {replayOrder} from './creative-core.mjs?v=20261207-4';
export async function findLayout(level,index,{limit=1400,yieldEvery=25}={}){
 const g=fresh(0,level),board=boardFor(g),w=level.orders[index],needed=new Set(),incoming=new Set();
 for(let i=0;i<w.count;i++){const spec=coneSpec(w,i);spec.recipe.forEach(k=>needed.add(k));spec.stack.forEach(k=>incoming.add(k));}
 const types=(level.machines??Object.keys(TYPES)).filter(t=>needed.has(t)||t==='reclaim'||t==='cherry'||incoming.has(t));
 const candidates=[];for(const t of board.tiles){if(t.kind!=='empty'||g.machines[t.id])continue;for(const type of types)for(const pattern of ['area',...(level.upgrades===false?[]:patternOptions(type))]){const cover=board.coverage[pattern][t.id];if(!cover.length)continue;const cost=placementCost(type,pattern);if(cost>level.money+index)continue;candidates.push({cart:[t.id,type,pattern],cost,rank:(needed.has(type)?4:0)+cover.length*.2-cost*.1});}}
 candidates.sort((a,b)=>b.rank-a.rank||a.cart[0]-b.cart[0]);const queue=board.routes.map((_,lane)=>({lane,carts:[],cost:0,last:-1}));let checked=0,best=null;
 // Breadth-first small layouts, with a cap on queue size as well as simulations.
 for(let at=0;at<queue.length&&checked<limit;at++){const q=queue[at],layout={lane:q.lane,carts:q.carts};const result=replayOrder(level,index,layout);checked++;if(result){best={layout,perfect:result.mastery.perfect,checked};if(best.perfect)return best;}
  if(q.carts.length<4&&queue.length<limit*3){for(let i=q.last+1;i<candidates.length&&queue.length<limit*3;i++){const n=candidates[i];if(q.cost+n.cost>level.money+index||q.carts.some(c=>c[0]===n.cart[0]))continue;queue.push({lane:q.lane,carts:[...q.carts,n.cart],cost:q.cost+n.cost,last:i});}}
  if(checked%yieldEvery===0)await new Promise(r=>setTimeout(r,0));
 }
 return best?{...best,checked}:{layout:null,perfect:false,checked};
}
