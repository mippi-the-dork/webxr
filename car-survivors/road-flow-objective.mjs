// FF12: one forecast shared by eligible interceptors. Surface fields supply
// the travel estimate; no per-agent graph route is needed for feasibility.
import {predictRoadPosition} from './road-objectives.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';
export function createFlowInterceptForecast(road,player,now,{horizon=2.5,maxLead=30,minSpeed=2}={}){
 const speed=player.velocity||0;
 if(!Number.isFinite(speed)||speed<minSpeed||!Number.isFinite(player.yaw)||!Number.isFinite(now))return null;
 const prediction=predictRoadPosition(road.map.graph,player,Math.min(maxLead,speed*horizon));
 if(!prediction||prediction.travel<2)return null;
 return Object.freeze({point:Object.freeze({...prediction.point}),created:now,arrival:now+prediction.travel/speed,yaw:player.yaw,speed});
}
export function canUseFlowIntercept(enemy,player,now,forecast,field,{arrivalSlack=.5,minDistance=8}={}){
 if(!forecast||!field||!(enemy.speed>0)||!(player.velocity>=2)||now>forecast.arrival||Math.hypot(enemy.x-player.x,enemy.z-player.z)<minDistance)return false;
 const turn=Math.abs(Math.atan2(Math.sin((player.yaw||0)-forecast.yaw),Math.cos((player.yaw||0)-forecast.yaw)));
 if(turn>Math.PI/4)return false;
 // A forecast that is now behind the player is obsolete.
 if((forecast.point.x-player.x)*Math.sin(player.yaw||0)+(forecast.point.z-player.z)*Math.cos(player.yaw||0)<=0)return false;
 const cell=field.layer.grid.cellAt(enemy),cost=field.distance(cell);
 if(!Number.isFinite(cost)||!field.layer.isOpen(cell)||field.layer.radius<vehicleClearance(enemy))return false;
 // Conservative half-diagonal allowance for the actual position within a cell.
 return (cost+field.layer.grid.cellSize*Math.SQRT2*.5)/enemy.speed<=forecast.arrival-now+arrivalSlack;
}
