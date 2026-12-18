import {withSolidRoadObstacles,connectedObstacleRoad} from './road-solid-obstacles.mjs';
import {makeAuthoredEnvironment} from './road-environment.mjs';
// Authored road session: shared navigation, camera and population services.
// Used by all browser campaign and title scenes.
import {roadRuntimeCache} from './road-runtime.mjs';
import {createRoadFlowNavigation} from './road-flow-sandbox.mjs';
import {createRoadCamera,updateRoadCamera} from './road-camera.mjs';
import {roadSpawnView,roadSpawnVisible,createRoadSpawnCandidates,roadSpawnPosition,recycleRoadEnemies,persistentRoadEnemy,sandboxRecycleEligible} from './road-spawn.mjs';
import {driveOnRoad,vehicleClearance} from './vehicle-drive.mjs';
import {cameraDistance} from './engine-state.mjs';
import {tickEnemyVisualYaw} from './road-visual-yaw.mjs';
import {tickEnemyFormations} from './enemy-formations.mjs';
import {enemyTypes} from './director.mjs';
import {VEHICLE_SCALE} from './driving.mjs';
import {createSimulationProfiler,NAVIGATION_PHASES,SPAWN_PHASES,RELOCATION_PHASES} from './simulation-profiler.mjs';
export function createAuthoredRoadSession(stage,player,{viewFor=()=>({width:1280,height:720,mode:'2d'}),random=Math.random,environment=false,solidObstacles=false,navigationProfile=false,populationProfile=false}={}){
 let road=roadRuntimeCache.get(stage);if(!road)return null;
 const margin=vehicleClearance(player),start=road.map.graph.nodes.find(n=>road.contains(n,margin+1));
 if(!start)throw Error('No valid authored road start');
 const edge=road.map.graph.edges[start.edges[0]],next=road.map.graph.nodes[edge.a===start.id?edge.b:edge.a];
 const initial=Object.freeze({x:start.x,z:start.z,yaw:Math.atan2(next.x-start.x,next.z-start.z)});
 let placed=environment?makeAuthoredEnvironment(road,initial,{solids:solidObstacles}):{props:[],hazards:[],obstacles:[]};
 if(solidObstacles&&environment){
  const candidate=withSolidRoadObstacles(road,placed.obstacles);
  if(connectedObstacleRoad(candidate,initial))road=candidate;
  else placed={...placed,obstacles:placed.obstacles.filter(o=>o.kind==='pothole')};
 }
 const camera=createRoadCamera(initial),points=createRoadSpawnCandidates(road,{immutable:true});
 const view=()=>{const v=viewFor();return roadSpawnView(camera,v.width,v.height,v.mode)};
 const nav=createRoadFlowNavigation(road,Object.entries(enemyTypes).map(([kind,d])=>({kind,size:d.size*VEHICLE_SCALE})),{viewFor:view,profile:navigationProfile});
 const navProfile=navigationProfile?createSimulationProfiler({phases:NAVIGATION_PHASES}):null;
 const spawnProfile=populationProfile?createSimulationProfiler({phases:SPAWN_PHASES,windowSize:100}):null;
 const relocationProfile=populationProfile?createSimulationProfiler({phases:RELOCATION_PHASES,windowSize:40}):null;
 const relocationSpawnProfile=populationProfile?createSimulationProfiler({phases:SPAWN_PHASES,windowSize:100}):null;
 let elapsed=0,nextRecycle=0;
 function initialize(){Object.assign(player,initial,{velocity:0,drive:undefined,powertrain:undefined});Object.assign(camera,createRoadCamera(player));nav.reset();elapsed=nextRecycle=0}
 function drive(input,dt,speed,boosting=false){const result=driveOnRoad(player,input,dt,speed,road,{angle:camera.angle,boosting});updateRoadCamera(camera,player,dt,{distance:cameraDistance(player.velocity)});return result}
 function spawn(spec,enemies,options={}){return roadSpawnPosition(road,points,view(),player,vehicleClearance(spec),{random,occupied:enemies.filter(e=>e.hp>0).map(e=>({x:e.x,z:e.z,margin:vehicleClearance(e)})),profile:spawnProfile,...options})}
 function update(enemies,dt,normalTopSpeed=0){let mark=navProfile?navProfile.begin():0;elapsed+=dt;tickEnemyFormations(enemies,player,dt);const q=nav.update(enemies,player,elapsed,dt,{role:e=>e.kind==='interceptor'?'interception':'pursuit',normalTopSpeed,phaseProfile:navProfile,phaseMark:mark});if(navProfile)mark=q.phaseMark;for(const e of enemies)tickEnemyVisualYaw(e,dt);if(navProfile){navProfile.phase('visualYaw',mark);navProfile.end();delete q.phaseMark}return q}
 function isDistant(e){return Math.hypot(e.x-player.x,e.z-player.z)>(persistentRoadEnemy(e)?140:100)&&!roadSpawnVisible(view(),e,vehicleClearance(e),100)}
 function recycle(enemies,{persistentOnly=false}={}){if(elapsed<nextRecycle)return {moved:0,attempted:0};nextRecycle=elapsed+.25;return recycleRoadEnemies(road,points,view(),player,enemies,elapsed,{random,budget:4,profile:relocationProfile,spawnProfile:relocationSpawnProfile,marginFor:vehicleClearance,eligible:e=>sandboxRecycleEligible(e)&&(!persistentOnly||persistentRoadEnemy(e)),onRecycle:e=>{nav.forget(e);e.visualYaw=e.yaw}})}
 return Object.freeze({road,camera,initial,environment:placed,initialize,drive,spawn,update,recycle,view,isDistant,forget:nav.forget,stats:nav.stats,spawnProfile:()=>spawnProfile?spawnProfile.summary():null,relocationProfile:()=>relocationProfile?{...relocationProfile.summary(),search:relocationSpawnProfile.summary()}:null,navigationProfile:()=>navProfile?{...navProfile.summary(),movement:nav.profile()}:null,canRetire:e=>!persistentRoadEnemy(e)});
}
