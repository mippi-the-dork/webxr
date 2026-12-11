import {encounterCatalog,openingProbe} from '../hex-encounter-identity.mjs';
import {encounterState} from '../hex-encounters.mjs';
const rows=encounterCatalog(),count=(key)=>Object.fromEntries([...new Set(rows.map(r=>r[key]))].sort().map(k=>[k,rows.filter(r=>r[key]===k).length]));
const probes=rows.map(r=>openingProbe(encounterState(r.id)));
console.log(JSON.stringify({encounters:rows.length,objectives:count('kind'),compositions:count('composition'),roleCompositions:count('roles'),openingTerrainOpportunityCount:probes.filter(p=>p.improvedSetups>0).length,rows,probes},null,2));
