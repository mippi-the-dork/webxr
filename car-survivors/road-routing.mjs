// Shared reverse shortest-path field for an exact position on a road edge.
// Costs are positive multipliers of geometric edge length (Infinity closes an edge).
import {nearestRoad} from './road-graph.mjs';
const EPS=1e-9;
function locate(graph,p){
 if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.z))throw Error('Invalid route position');
 return nearestRoad(graph,p);
}
function heap(){
 const a=[],less=(x,y)=>x.cost<y.cost||(x.cost===y.cost&&x.node<y.node);
 return {push(v){let i=a.length;a.push(v);while(i){const p=(i-1)>>1;if(!less(a[i],a[p]))break;[a[i],a[p]]=[a[p],a[i]];i=p}},pop(){if(!a.length)return null;const top=a[0],last=a.pop();if(a.length){a[0]=last;let i=0;for(;;){let j=i*2+1;if(j>=a.length)break;if(j+1<a.length&&less(a[j+1],a[j]))j++;if(!less(a[j],a[i]))break;[a[i],a[j]]=[a[j],a[i]];i=j}}return top}};
}
export function createDestinationField(graph,destination,{edgeWeight=()=>1}={}){
 const goal=locate(graph,destination);if(!goal)return null;
 const weights=graph.edges.map(e=>{const w=edgeWeight(e);if(!(w>0))throw Error('Route weights must be positive');return w});
 const ge=graph.edges[goal.edge],d=graph.nodes.map(()=>Infinity),next=graph.nodes.map(()=>null),queue=heap();
 const cost=(id,f)=>f===0?0:graph.edges[id].length*f*weights[id];
 for(const [node,t] of [[ge.a,0],[ge.b,1]]){
  const c=cost(ge.id,Math.abs(t-goal.t));if(c<d[node]){d[node]=c;next[node]={edge:ge.id,from:t,to:goal.t,node:null};queue.push({node,cost:c})}
 }
 for(let q;(q=queue.pop());){
  if(q.cost!==d[q.node])continue;
  for(const id of graph.nodes[q.node].edges){
   const e=graph.edges[id],other=e.a===q.node?e.b:e.a,c=q.cost+cost(id,1);
   if(c<d[other]-EPS){d[other]=c;next[other]={edge:id,from:e.a===other?0:1,to:e.a===q.node?0:1,node:q.node};queue.push({node:other,cost:c})}
  }
 }
 function routeFrom(start,{approach=0,maxDetour=1.2}={}){
  const origin=locate(graph,start);if(!origin)return null;
  const e=graph.edges[origin.edge];let best=Infinity,first=null,at=null;
  if(e.id===ge.id){best=cost(e.id,Math.abs(origin.t-goal.t));first={edge:e.id,from:origin.t,to:goal.t,node:null}}
  for(const [node,t] of [[e.a,0],[e.b,1]]){
   const c=cost(e.id,Math.abs(origin.t-t))+d[node];
   if(c<best-EPS){best=c;first={edge:e.id,from:origin.t,to:t,node};at=node}
  }
  if(!Number.isFinite(best)||!first)return null;
  const legs=[],points=[{...origin.point}];let length=0;
  function add(l){
   if(Math.abs(l.from-l.to)<=EPS)return;
   const e=graph.edges[l.edge],a=graph.nodes[e.a],b=graph.nodes[e.b],len=e.length*Math.abs(l.from-l.to);
   legs.push({edge:l.edge,from:l.from,to:l.to,length:len});length+=len;
   points.push({x:a.x+(b.x-a.x)*l.to,z:a.z+(b.z-a.z)*l.to});
  }
  add(first);
  let diverted=false;
  const visited=new Set();
  for(let count=0;at!==null;count++){
   if(count>graph.nodes.length||!next[at])throw Error('Invalid destination field chain');
   let l=next[at];visited.add(at);
   // At a real branch, consider a different downstream edge from the same field.
   // Strictly descending field distance prevents loops; budget bounds the entire detour.
   if(approach&&!diverted&&graph.nodes[at].edges.length>=3){
    let choice=null,score=Infinity;
    for(const id of graph.nodes[at].edges){
     const edge=graph.edges[id],other=edge.a===at?edge.b:edge.a;
     if(id===l.edge||id===legs.at(-1)?.edge||visited.has(other)||d[other]>=d[at]-EPS)continue;
     const c=cost(id,1)+d[other];
     if(c>d[at]+best*(maxDetour-1)+EPS)continue;
     if(c<score){score=c;choice={edge:id,from:edge.a===at?0:1,to:edge.a===at?1:0,node:other}}
    }
    if(choice){l=choice;diverted=true}
   }
   add(l);at=l.node;
  }
  return {origin,goal:{...goal,point:{...goal.point}},points,legs,length,cost:diverted?legs.reduce((sum,l)=>sum+l.length*weights[l.edge],0):best};
 }
 return Object.freeze({goal:Object.freeze({...goal,point:Object.freeze({...goal.point})}),distanceAtNode:id=>d[id]??Infinity,routeFrom});
}
export function routeBetweenPositions(graph,start,goal,options){return createDestinationField(graph,goal,options)?.routeFrom(start)??null}
