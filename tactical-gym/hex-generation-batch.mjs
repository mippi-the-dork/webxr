// Offline bounded sampling; never registered in live campaign pools.
import {BATTLEFIELD_ARCHETYPES} from './hex-generation-archetypes.mjs';
import {generateFormationLibrary,formationPlacements,canonicalGeometry} from './hex-generation-library.mjs';
import {generateTerrain} from './hex-generation-terrain.mjs';
import {assembleEncounter} from './hex-generation-encounters.mjs';
import {hexDistance,hexKey} from './hex.mjs';

const compositions=[
 [{id:'b',hp:5,role:'breaker'},{id:'m',hp:4,role:'hunter'},{id:'b2',hp:4,role:'sentinel'}],
 [{id:'pk',hp:5},{id:'sb',hp:5},{id:'me',hp:4}],
 [{id:'b',hp:6,role:'sentinel'},{id:'bo',hp:5},{id:'sh',hp:5}]
];
const baseFor={elimination:'ridge',survive:'survive',defend:'defend',capture:'capture',dominion:'dualward',patrol:'threepaths',escort:'escort',rescue:'farhaven',rallypoint:'extraction',construct:'hillfort',demolish:'stoneworks',assassinate:'headhunter'};
function seeded(seed){
 let x=seed>>>0;
 return n=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return Math.floor(x/4294967296*n);};
}
export function generateEncounterBatch({seed=17,attemptsPerArchetype=48}={}){
 if(!Number.isInteger(attemptsPerArchetype)||attemptsPerArchetype<1||attemptsPerArchetype>256)throw Error('Invalid batch budget');
 const pick=seeded(seed),library=generateFormationLibrary(),candidates=[],rejected={},stats={},seen=new Set();
 const playerKeys=new Set(),enemyKeys=new Set();
 const bands=[1,2,3,4,5,6].map(span=>library.filter(f=>f.metrics.span===span));
 const chooseFormation=(band,used)=>{const rows=bands[band],fresh=rows.filter(f=>!used.has(f.key));const pool=fresh.length?fresh:rows;return pool[pick(pool.length)];};
 const centroidQ=p=>p.reduce((n,[q])=>n+q,0)/p.length;
 for(const [archetype,a] of Object.entries(BATTLEFIELD_ARCHETYPES)){
  const tally=stats[archetype]={attempts:0,accepted:0,rejected:{}};
  const reject=reason=>{rejected[reason]=(rejected[reason]??0)+1;tally.rejected[reason]=(tally.rejected[reason]??0)+1;};
  for(let i=0;i<attemptsPerArchetype;i++){
   tally.attempts++;
   const radius=a.radii[i%a.radii.length],terrain=generateTerrain(archetype,radius,pick(0x100000000));
   const free=terrain.cells.filter(c=>!c.wall).map(c=>c.coord);
   const pf=chooseFormation(i%6,playerKeys),ef=chooseFormation((i+2)%6,enemyKeys);
   const p=formationPlacements(pf.points,free);
   if(!p.length){reject('player-placement');continue;}
   const ranked=p.slice().sort((x,y)=>centroidQ(x)-centroidQ(y));
   // Select among the western third; alternate which role leads.
   const players=ranked[pick(Math.max(1,Math.ceil(ranked.length/3)))].slice();
   if(i%3)players.push(...players.splice(0,i%3));
   const e=formationPlacements(ef.points,free,{occupied:players});
   if(!e.length){reject('enemy-placement');continue;}
   const opening=i%8===0?'ambush':i%8===1?'distant':'standard';
   const compatible=e.filter(points=>{
    const near=players.map(p=>Math.min(...points.map(q=>hexDistance(p,q))));
    return opening==='ambush'?near.some(n=>n===1):opening==='distant'?near.every(n=>n>=5):near.every(n=>n>=2)&&near.some(n=>n<5);
   });
   if(!compatible.length){reject('opening-placement');continue;}
   compatible.sort((x,y)=>centroidQ(y)-centroidQ(x));
   const enemies=compatible[pick(Math.max(1,Math.ceil(compatible.length/3)))];
   const objective=a.objectives[Math.floor(i/a.radii.length)%a.objectives.length];
   const result=assembleEncounter({terrain,players,enemies,composition:compositions[i%compositions.length],objective,base:baseFor[objective],opening});
   if(!result.ok){reject(result.reason);continue;}
   // Retain role assignments and objective geometry in the complete identity.
   const key=JSON.stringify([result.terrainKey,result.layout.players,result.layout.enemies,result.layout.objective]);
   if(seen.has(key)){reject('duplicate-tuple');continue;}
   seen.add(key);playerKeys.add(result.playerKey);enemyKeys.add(result.enemyKey);tally.accepted++;
   candidates.push({...result,id:archetype+'-'+radius+'-'+i+'-'+(seed>>>0),archetype,terrainSeed:terrain.seed,objective});
  }
 }
 return {seed:seed>>>0,candidates,rejected,stats,distinct:{terrain:new Set(candidates.map(c=>c.terrainKey)).size,player:playerKeys.size,enemy:enemyKeys.size,footprint:new Set(candidates.map(c=>canonicalGeometry(c.state.coordinates))).size}};
}
