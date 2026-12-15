// M04: experimental layouts, not registered in expedition route pools.
// Preserve original encounter identities and campaign layouts until matched validation.
import {encounterState} from './hex-encounters.mjs';
export const COMPACT_CANDIDATES={
 alley:{base:'stonealley',name:'Stone Alley — Close Quarters',purpose:'Immediate pressure from opposite sides; choose which threat to isolate.',layout:{radius:2,players:[['v',-1,0,0],['r',-1,1,1],['g',0,0,4]],enemies:[['b',1,-1,6,'sentinel',3],['as',-2,1,5,null,0],['pk',1,1,7,null,4]],h:[[1,-1,1],[-1,-1,1]],walls:[[0,-2],[2,-1]],mud:[[0,1]],objective:null}},
 refuge:{base:'refuge',name:'Refuge — Last Stand',purpose:'Survive with limited retreat space and threats from two directions.',layout:{radius:2,players:[['v',-1,0,0],['r',-1,1,5],['g',0,0,0]],enemies:[['b',0,-1,6,'breaker',2],['m',0,-2,4,'hunter',1],['b2',1,1,5,'sentinel',4]],h:[[0,-2,1],[-2,1,1]],walls:[[2,-1]],mud:[[0,1]],objective:['survive',[],3]}}
};
export function compactCandidate(id,hp=null,mods=[]){const c=COMPACT_CANDIDATES[id];if(!c)throw Error('Unknown compact candidate');return encounterState(c.base,hp,mods,10,c.layout);}

// M05: distinct connected spatial problems. Omitted cells never become terrain.
export const IRREGULAR_CANDIDATES={
 well:{base:'brokenwell',name:'Broken Well — Ring of Ruin',purpose:'Two conventional routes around a central void; choose which flank to contest.',layout:{radius:3,omit:[[0,0],[0,-1],[1,-1]],players:[['v',-2,0,0],['r',-2,1,0],['g',-1,1,0]],enemies:[['b',1,0,6,'breaker',3],['sh',2,-1,6,null,3]],h:[[-1,-1,1],[1,0,1],[0,1,-1],[2,-1,1]],walls:[[2,-2]],mud:[],objective:null}},
 bridge:{base:'ironbridge',name:'Iron Bridge — Narrow Crossing',purpose:'Two approaches across a missing strip; control the direct elevated crossing or take the lower detour.',layout:{radius:4,omit:[[0,-4],[0,-3],[0,-2],[0,-1],[0,1],[0,2],[0,4]],players:[['v',-2,0,0],['r',-2,1,0],['g',-1,1,0]],enemies:[['b',1,0,8,'sentinel',3],['m',3,-1,6,'hunter',3],['b2',1,2,8,'breaker',3]],h:[[-1,0,1],[0,0,1],[1,0,1],[3,-1,2]],walls:[[2,-2]],mud:[[0,3],[1,2]],objective:null}},
 paths:{base:'threepaths',name:'Three Paths — Branching Patrol',purpose:'Asymmetric boundary with three reachable sites; distribute the squad rather than follow one lane.',layout:{radius:3,omit:[[-3,0],[-3,1],[-3,2],[-3,3],[3,-3],[3,-2],[3,-1],[3,0],[0,0]],players:[['v',-2,0,0],['r',-1,2,5],['g',-1,0,0]],enemies:[['pk',0,-1,6,null,3],['sb',1,-1,5,null,3]],h:[[-1,-1,1],[0,1,1],[2,-1,1]],walls:[[2,0]],mud:[[0,2]],objective:['patrol',[[-1,-1],[0,1],[2,-1]],5,null]}}
};
export function irregularCandidate(id,hp=null,mods=[]){const c=IRREGULAR_CANDIDATES[id];if(!c)throw Error('Unknown irregular candidate');return encounterState(c.base,hp,mods,10,c.layout);}

// M06: use peripheral space through dispersed deployments and objectives.
export const LARGE_CANDIDATES={
 court:{base:'stormcourt',name:'Storm Court — Divided Front',purpose:'Separate starting fronts with reachable regrouping lanes and peripheral threats.',layout:{radius:4,players:[['v',-3,1,0],['r',0,-3,1],['g',-1,2,5]],enemies:[['b',-1,-1,8,'breaker',3],['m',4,-2,6,'oracle',3],['sh',1,3,7,null,4]],h:[[-3,1,1],[0,-3,1],[4,-2,2],[3,-2,1],[1,3,1],[0,3,1]],walls:[[0,0],[1,0],[0,2]],mud:[[-2,2],[2,-3]],objective:null}},
 watch:{base:'outerwatch',name:'Outer Watch — Perimeter Patrol',purpose:'Three widely spaced peripheral sites encourage parallel patrols and mutual support.',layout:{radius:4,players:[['v',-3,0,0],['r',0,-2,1],['g',-1,2,5]],enemies:[['sb',1,-3,5,null,2],['bo',3,-1,6,null,3],['me',1,2,5,null,4]],h:[[-4,1,1],[1,-4,1],[3,1,1],[2,1,1]],walls:[[0,0],[2,-1]],mud:[[-2,1],[1,1]],objective:['patrol',[[-4,1],[1,-4],[3,1]],5,null]}},
 haven:{base:'farhaven',name:'Far Haven — Rescue Corridor',purpose:'A separated Geomancer must regroup with the squad while approaching a distant extraction site.',layout:{radius:4,players:[['v',-3,1,0],['r',-2,-1,0],['g',0,3,5]],enemies:[['sg',0,-1,7,null,3],['b',2,0,5,'breaker',3],['me',3,-2,5,null,3]],h:[[4,-2,1],[3,-2,1],[0,3,1],[-3,1,1]],walls:[[1,0],[2,-1]],mud:[[1,1],[0,2]],objective:['rescue',[[4,-2]],7,null]}}
};
export function largeCandidate(id,hp=null,mods=[]){const c=LARGE_CANDIDATES[id];if(!c)throw Error('Unknown large candidate');return encounterState(c.base,hp,mods,10,c.layout);}

// M07: retain the initial compact layouts as matched controls.
// Tune deployment and terrain before altering unit health or objective rules.
export function tunedCompactCandidate(id,hp=null,mods=[]){
 const c=COMPACT_CANDIDATES[id];if(!c)throw Error('Unknown compact candidate');
 const layout=structuredClone(c.layout);
 if(id==='alley'){
  layout.players=[['v',-1,0,0],['r',-1,1,1],['g',-1,-1,0]];
  layout.enemies[2][1]=2;layout.enemies[2][2]=0;
  layout.walls.push([0,0]);
 }else if(id==='refuge'){
  layout.players=[['v',-1,0,0],['r',-1,1,0],['g',-2,2,0]];
  layout.h.push([-1,1,1],[-2,2,1]);
  layout.walls.push([0,0]);
 }
 return encounterState(c.base,hp,mods,10,layout);
}

// M07: improve the initial approach without removing alternate crossings.
export function tunedIrregularCandidate(id,hp=null,mods=[]){
 const c=IRREGULAR_CANDIDATES[id];if(!c)throw Error('Unknown irregular candidate');
 const layout=structuredClone(c.layout);
 if(id==='bridge'){
  layout.players=[['v',-1,0,0],['r',-1,-1,0],['g',-1,2,0]];
  layout.enemies[0][1]=2;layout.enemies[0][2]=0;
  layout.h.push([2,0,1],[-1,-1,1]);
 }else if(id==='paths'){
  layout.players=[['v',-2,0,0],['r',-1,2,5],['g',-1,0,0]];
  layout.h=layout.h.map(([q,r,h])=>[q,r,q===-1&&r===-1?2:h]);
  layout.h.push([-1,0,1],[1,-1,1]);
 }
 return encounterState(c.base,hp,mods,10,layout);
}

// M07-D: reduce isolated hero exposure and approach cost without collapsing the fronts.
export function tunedLargeCandidate(id,hp=null,mods=[]){
 const c=LARGE_CANDIDATES[id];if(!c)throw Error('Unknown large candidate');
 const layout=structuredClone(c.layout);
 if(id==='court'){
  layout.players=[['v',-2,0,0],['r',0,-2,0],['g',-1,2,5]];
  layout.h.push([0,-2,1],[-1,2,1]);
  layout.enemies[1][1]=3;layout.enemies[1][2]=-2;
 }else if(id==='watch'){
  layout.players=[['v',-3,0,0],['r',0,-3,1],['g',1,2,0]];
  layout.enemies[2][1]=2;layout.enemies[2][2]=0;
  layout.h.push([1,2,1]);
 }else if(id==='haven'){
  layout.players=[['v',-2,1,0],['r',-2,-1,0],['g',-1,3,5]];
  layout.h.push([-1,3,1]);
  layout.mud=layout.mud.filter(([q,r])=>q!==0||r!==2);
 }
 return encounterState(c.base,hp,mods,10,layout);
}
