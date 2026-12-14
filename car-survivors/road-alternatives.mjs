// Generate bounded route alternatives by penalizing selected primary-route edges.
// No random choice or live policy here: callers own commitment and role selection.
import {createDestinationField} from './road-routing.mjs';
const signature=r=>r.legs.map(l=>l.edge+':'+Math.sign(l.to-l.from)).join(',');
export function routeAlternatives(graph,start,goal,{edgeWeight=()=>1,maxAlternatives=3,maxCostRatio=1.5,penalty=4,maxAttempts=12}={}){
 if(!Number.isInteger(maxAlternatives)||maxAlternatives<1||!Number.isInteger(maxAttempts)||maxAttempts<1||!Number.isFinite(maxCostRatio)||maxCostRatio<1||!Number.isFinite(penalty)||penalty<=1)throw Error('Invalid alternative route settings');
 const weights=graph.edges.map(e=>{const w=edgeWeight(e);if(!(w>0))throw Error('Route weights must be positive');return w});
 const primary=createDestinationField(graph,goal,{edgeWeight:e=>weights[e.id]})?.routeFrom(start);
 if(!primary)return [];
 const routes=[primary],seen=new Set([signature(primary)]);
 const candidates=primary.legs.filter(l=>{const e=graph.edges[l.edge];return graph.nodes[e.a].edges.length>2||graph.nodes[e.b].edges.length>2});
 // Spread attempts across the route; penalize one junction-adjacent edge at a time.
 const n=Math.min(maxAttempts,candidates.length),tested=new Set();
 for(let i=0;i<n;i++){
  const leg=candidates[Math.floor(i*candidates.length/n)];if(tested.has(leg.edge))continue;tested.add(leg.edge);
  const r=createDestinationField(graph,goal,{edgeWeight:e=>weights[e.id]*(e.id===leg.edge?penalty:1)})?.routeFrom(start);
  if(!r)continue;
  const key=signature(r);if(seen.has(key))continue;seen.add(key);
  const cost=r.legs.reduce((sum,l)=>sum+l.length*weights[l.edge],0);
  if(cost>primary.cost*maxCostRatio+1e-8)continue;
  routes.push({...r,cost});
 }
 routes.sort((a,b)=>a.cost-b.cost||a.length-b.length||signature(a).localeCompare(signature(b)));
 // Keep the original primary first, even when alternatives tie.
 return [primary,...routes.filter(r=>r!==primary)].slice(0,maxAlternatives);
}
export function routeJunctions(graph,route){
 const out=[];
 for(let i=1;i<route.legs.length;i++){
  const a=route.legs[i-1],b=route.legs[i],edge=graph.edges[a.edge],node=a.to===0?edge.a:a.to===1?edge.b:null;
  if(node===null||graph.nodes[node].edges.length<3||a.edge===b.edge)continue;
  out.push({node,incoming:a.edge,outgoing:b.edge,waypoint:i,options:graph.nodes[node].edges.filter(id=>id!==a.edge)});
 }
 return out;
}
