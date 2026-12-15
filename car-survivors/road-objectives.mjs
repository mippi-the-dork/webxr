// R5.5 objective policies. Predict only along connected roads; no live enemy mutation.
import {nearestRoad} from './road-graph.mjs';
import {createDestinationField} from './road-routing.mjs';
import {sweepRoadBoundary} from './road-sweep.mjs';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const point=(g,e,t)=>({x:g.nodes[e.a].x+(g.nodes[e.b].x-g.nodes[e.a].x)*t,z:g.nodes[e.a].z+(g.nodes[e.b].z-g.nodes[e.a].z)*t});
function alignment(a,b,x,z){const l=dist(a,b);return l?((b.x-a.x)*x+(b.z-a.z)*z)/l:-Infinity}
export function predictRoadPosition(graph,player,distance,{minAlignment=.05}={}){
 const q=nearestRoad(graph,player);if(!q)return null;
 if(!Number.isFinite(distance)||distance<0)throw Error('Invalid prediction distance');
 const x=Math.sin(player.yaw||0),z=Math.cos(player.yaw||0);
 let edge=graph.edges[q.edge],t=q.t,dir=alignment(graph.nodes[edge.a],graph.nodes[edge.b],x,z)>=0?1:-1,left=distance,travel=0;
 const visited=new Set(),junctions=[];
 while(left>1e-8){
  const available=edge.length*(dir>0?1-t:t),step=Math.min(left,available);
  t+=dir*step/edge.length;left-=step;travel+=step;
  if(left<=1e-8)break;
  const node=graph.nodes[dir>0?edge.b:edge.a],prev=graph.nodes[dir>0?edge.a:edge.b],l=dist(node,prev),dx=(node.x-prev.x)/l,dz=(node.z-prev.z)/l;
  const key=edge.id+':'+dir;if(visited.has(key))break;visited.add(key);
  const options=node.edges.filter(id=>id!==edge.id).map(id=>{const e=graph.edges[id],other=graph.nodes[e.a===node.id?e.b:e.a];return {e,score:alignment(node,other,dx,dz)}}).sort((a,b)=>b.score-a.score||a.e.id-b.e.id);
  // Degree-two curves can be sharp. At real junctions, don't invent a turn with no forward continuation.
  const best=options[0];if(!best||(options.length>1&&best.score<minAlignment))break;
  if(options.length>1)junctions.push(node.id);
  edge=best.e;dir=edge.a===node.id?1:-1;t=dir>0?0:1;
 }
 return {point:point(graph,edge,t),edge:edge.id,t,travel,junctions};
}
export function pursuitObjective(road,enemy,player,{margin=.75,directRange=12}={}){
 const goal={x:player.x,z:player.z};
 const direct=dist(enemy,goal)<=directRange&&road.contains(enemy,margin)&&road.contains(goal,margin)&&!sweepRoadBoundary(road.boundary,enemy,goal,margin,road.boundaryIndex);
 return {kind:'pursuit',goal,direct};
}
export function interceptionObjective(road,enemy,player,{horizon=2.5,maxLead=30,minSpeed=2,arrivalSlack=.5,edgeWeight=()=>1}={}){
 const fallback=()=>({...pursuitObjective(road,enemy,player),reason:'no-feasible-intercept'});
 const speed=Math.max(0,player.velocity||0),enemySpeed=enemy.speed||0;
 if(speed<minSpeed||enemySpeed<=0)return fallback();
 const graph=road.map.graph;
 // Farthest feasible prediction first; route distance, not Euclidean distance, determines feasibility.
 for(const fraction of [1,.75,.5,.25]){
  const time=horizon*fraction,lead=Math.min(maxLead,speed*time),prediction=predictRoadPosition(graph,player,lead);
  if(!prediction||prediction.travel<2)continue;
  const route=createDestinationField(graph,prediction.point,{edgeWeight})?.routeFrom(enemy);
  if(!route)continue;
  const eta=(route.cost+route.origin.distance)/enemySpeed,playerEta=prediction.travel/speed;
  if(eta<=playerEta+arrivalSlack)return {kind:'interception',goal:prediction.point,direct:false,eta,playerEta,prediction,route};
 }
 return fallback();
}

// Close-range approach: aim through a clearance-checked shoulder point toward the
// player, rather than stopping at a ring of stationary slots around the target.
export function closeApproachPoint(road,enemy,player,preference,{margin=.75,range=18}={}){
 const dx=player.x-enemy.x,dz=player.z-enemy.z,d=Math.hypot(dx,dz);
 if(d>range||d<5||Math.abs(preference)<.25)return null;
 const ahead=Math.min(6,d*.5),offset=Math.min(3,d*.2)*Math.abs(preference);
 for(const side of [Math.sign(preference),-Math.sign(preference)]){
  const q={x:enemy.x+dx/d*ahead-dz/d*offset*side,z:enemy.z+dz/d*ahead+dx/d*offset*side};
  if(road.contains(q,margin)&&road.contains(player,margin)&&!sweepRoadBoundary(road.boundary,enemy,q,margin,road.boundaryIndex)&&!sweepRoadBoundary(road.boundary,q,player,margin,road.boundaryIndex))return q;
 }
 return null;
}

// Escape pressure is a moving intercept, never a stationary blocking assignment.
// The caller supplies a shared field provider so ordinary pursuers do not build
// independent graphs. Only a forward, reachable point beyond a junction qualifies.
export function escapePressureObjective(road,enemy,player,{margin=.75,fieldFor,horizon=2.5,maxLead=24}={}){
 const fallback=()=>pursuitObjective(road,enemy,player,{margin});
 const speed=Math.max(0,player.velocity||0),enemySpeed=enemy.speed||0;
 if(speed<3||enemySpeed<=0||dist(enemy,player)<12||dist(enemy,player)>45||!fieldFor)return fallback();
 const prediction=predictRoadPosition(road.map.graph,player,Math.min(maxLead,speed*horizon));
 if(!prediction||prediction.travel<8||!prediction.junctions.length||!road.contains(prediction.point,margin))return fallback();
 const field=fieldFor(prediction.point);
 // Require the exact forecast location; a nearby cached goal may be on another branch.
 if(!field||dist(field.goal.point,prediction.point)>.01)return fallback();
 const route=field.routeFrom(enemy);
 if(!route)return fallback();
 const eta=(route.length+route.origin.distance)/enemySpeed,playerEta=prediction.travel/speed;
 if(eta>playerEta+.25)return fallback();
 return {kind:'escape-pressure',goal:prediction.point,direct:false,eta,playerEta,prediction,route};
}
