// Keep full separation in and just beyond the normal gameplay camera.
// Distant crowds retain weak correction rather than a hard traffic queue.
import {roadSpawnVisibilityBand} from './road-spawn.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';
const FULL=Object.freeze({spacing:1,strength:1}),BUFFER=Object.freeze({spacing:.85,strength:.45}),FAR=Object.freeze({spacing:.65,strength:.12});
export function flowTrafficPolicy(view,player,enemy){
 const margin=vehicleClearance(enemy),d=Math.hypot(enemy.x-player.x,enemy.z-player.z);
 // The near-player guard also protects vehicles just behind the camera.
 if(d<=30)return FULL;
 const band=roadSpawnVisibilityBand(view,enemy,margin);
 if(band===2)return FULL;
 if(d<=55||band===1)return BUFFER;
 return FAR;
}
