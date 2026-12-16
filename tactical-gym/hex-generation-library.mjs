// Offline candidate library; no live encounter registration.
import {hexDisk,hexDistance,hexKey} from './hex.mjs';
import {BATTLEFIELD_ARCHETYPES,FORMATION_FAMILIES,archetypeFootprint,formationFitsFamily,formationMetrics} from './hex-generation-archetypes.mjs';

export function canonicalGeometry(points){
 if(!points.length)return '[]';
 const signatures=[];
 for(const mirror of [false,true])for(let rotation=0;rotation<6;rotation++){
  const rows=points.map(([q,r,...data])=>{
   if(mirror)[q,r]=[r,q];
   for(let i=0;i<rotation;i++)[q,r]=[-r,q+r];
   return [q,r,...data];
  });
  const minQ=Math.min(...rows.map(p=>p[0])),minR=Math.min(...rows.map(p=>p[1]));
  signatures.push(JSON.stringify(rows.map(([q,r,...d])=>[q-minQ,r-minR,...d]).sort((a,b)=>a[0]-b[0]||a[1]-b[1])));
 }
 return signatures.sort()[0];
}
// Anchoring one point at the origin covers all translated triples whose
// maximum pairwise distance is within maxSpan. Deduplicate before ranking.
export function generateFormationLibrary({maxSpan=6}={}){
 if(!Number.isInteger(maxSpan)||maxSpan<2||maxSpan>9)throw Error('Invalid formation span');
 const disk=hexDisk(maxSpan).filter(p=>hexKey(p)!=='0,0'),seen=new Map();
 for(let i=0;i<disk.length;i++)for(let j=i+1;j<disk.length;j++){
  const points=[[0,0],disk[i],disk[j]];
  if(hexDistance(disk[i],disk[j])>maxSpan)continue;
  const key=canonicalGeometry(points);
  if(seen.has(key))continue;
  const normalized=JSON.parse(key);
  const families=Object.keys(FORMATION_FAMILIES).filter(id=>formationFitsFamily(normalized,id));
  if(families.length)seen.set(key,{key,points:normalized,families,metrics:formationMetrics(normalized)});
 }
 return [...seen.values()].sort((a,b)=>a.metrics.span-b.metrics.span||a.key.localeCompare(b.key));
}
export function generateFootprintLibrary(){
 const unique=new Map();
 for(const [archetype,a] of Object.entries(BATTLEFIELD_ARCHETYPES))for(const radius of a.radii){
  const f=archetypeFootprint(archetype,radius),key=canonicalGeometry(f.cells);
  if(unique.has(key)){unique.get(key).archetypes.push(archetype);continue;}
  unique.set(key,{key,radius,omit:f.omit,cells:f.cells,archetypes:[archetype]});
 }
 return [...unique.values()].sort((a,b)=>a.cells.length-b.cells.length||a.key.localeCompare(b.key));
}
// Deterministic translations and all orientations; rejects missing, blocked,
// or occupied cells. Tactical compatibility is intentionally a separate stage.
export function formationPlacements(points,cells,{blocked=[],occupied=[]}={}){
 const allowed=new Set(cells.map(hexKey));
 for(const p of [...blocked,...occupied])allowed.delete(hexKey(p));
 const found=new Map();
 for(const mirror of [false,true])for(let rotation=0;rotation<6;rotation++){
  const shape=points.map(([q,r])=>{if(mirror)[q,r]=[r,q];for(let i=0;i<rotation;i++)[q,r]=[-r,q+r];return [q,r];});
  for(const anchor of cells){
   const placed=shape.map(([q,r])=>[q-shape[0][0]+anchor[0],r-shape[0][1]+anchor[1]]);
   if(!placed.every(p=>allowed.has(hexKey(p))))continue;
   const key=JSON.stringify(placed.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]));
   if(!found.has(key))found.set(key,JSON.parse(key));
  }
 }
 return [...found.entries()].sort(([a],[b])=>a.localeCompare(b)).map(([,p])=>p);
}
