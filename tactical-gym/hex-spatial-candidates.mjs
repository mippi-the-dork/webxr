// M04: experimental layouts, not registered in expedition route pools.
// Preserve original encounter identities and campaign layouts until matched validation.
import {encounterState} from './hex-encounters.mjs';
export const COMPACT_CANDIDATES={
 alley:{base:'stonealley',name:'Stone Alley — Close Quarters',purpose:'Immediate pressure from opposite sides; choose which threat to isolate.',layout:{radius:2,players:[['v',-1,0,0],['r',-1,1,1],['g',0,0,4]],enemies:[['b',1,-1,6,'sentinel',3],['as',-2,1,5,null,0],['pk',1,1,7,null,4]],h:[[1,-1,1],[-1,-1,1]],walls:[[0,-2],[2,-1]],mud:[[0,1]],objective:null}},
 refuge:{base:'refuge',name:'Refuge — Last Stand',purpose:'Survive with limited retreat space and threats from two directions.',layout:{radius:2,players:[['v',-1,0,0],['r',-1,1,5],['g',0,0,0]],enemies:[['b',0,-1,6,'breaker',2],['m',0,-2,4,'hunter',1],['b2',1,1,5,'sentinel',4]],h:[[0,-2,1],[-2,1,1]],walls:[[2,-1]],mud:[[0,1]],objective:['survive',[],3]}}
};
export function compactCandidate(id,hp=null,mods=[]){const c=COMPACT_CANDIDATES[id];if(!c)throw Error('Unknown compact candidate');return encounterState(c.base,hp,mods,10,c.layout);}
