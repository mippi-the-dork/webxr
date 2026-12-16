// S05-E6C2: controlled deployment experiments; never used by campaign routing.
import {encounterState} from './hex-encounters.mjs';
import {SPATIAL_LAYOUTS_V11} from './hex-layout-v11.mjs';
export const REFUGE_EXPERIMENTS=['control','ranger-shift','geomancer-shift','vanguard-shift','open-center','vanguard-open-center'];
export function refugeExperiment(id,hp=null,mods=[]){
 if(!REFUGE_EXPERIMENTS.includes(id))throw Error('Unknown Refuge experiment');
 const layout=structuredClone(SPATIAL_LAYOUTS_V11.refuge);
 if(id==='ranger-shift')layout.players[1]=['r',0,1,0];
 if(id==='geomancer-shift')layout.players[2]=['g',-1,2,0];
 if(['vanguard-shift','vanguard-open-center'].includes(id))layout.players[0]=['v',-1,-1,0];
 if(['open-center','vanguard-open-center'].includes(id))layout.walls=layout.walls.filter(([q,r])=>q!==0||r!==0);
 return encounterState('refuge',hp,mods,11,layout);
}
