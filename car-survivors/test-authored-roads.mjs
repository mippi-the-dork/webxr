import assert from 'node:assert/strict';
import {authoredRoadMap,authoredRoadPaths,AUTHORED_LAYOUT_OPTIONS} from './authored-roads.mjs';
import {buildRoadSurface,surfaceContains} from './road-surface.mjs';
import {extractRoadBoundaries,nearestRoadBoundary} from './road-boundary.mjs';
import {refineCurvedJunctions} from './road-contour-fillet.mjs';
const expected={'scrap-city':[1664,1],terminal:[1661,3],gridlock:[1633,4],training:[1008,3],final:[2933,4]};
const results=[];
for(const [id,[length,islands]] of Object.entries(expected)){
 const start=performance.now(),m=authoredRoadMap(id),base=buildRoadSurface(m.graph),refinement=refineCurvedJunctions(m.graph,base),surface=refinement.surface,b=refinement.boundary;
 const ext=b.loops.filter(l=>l.kind==='exterior').length,holes=b.loops.filter(l=>l.kind==='island').length;
 const pts=m.paths.flatMap(p=>p.points),xs=pts.map(p=>p.x),zs=pts.map(p=>p.z);
 const missing=m.graph.nodes.filter(n=>!surfaceContains(surface,n)).length;
 const invalidNormals=b.segments.filter(s=>{const p={x:(s.a.x+s.b.x)/2,z:(s.a.z+s.b.z)/2};const n=nearestRoadBoundary({segments:[s]},p);return !Number.isFinite(n.normal.x)||!Number.isFinite(n.normal.z)}).length;
 const issues=[];
 if(m.graph.width!==36)issues.push('road width');
 if(Math.abs(m.length-length)>length*.02)issues.push('length differs from source estimate');
 if(m.components.length!==1)issues.push('disconnected centerline');
 if(!b.valid)issues.push('open or missing contours');
 if(ext!==1)issues.push('exterior count');
 if(holes!==islands)issues.push('island count');
 if(missing)issues.push('uncovered centerline nodes');
 if(invalidNormals)issues.push('invalid normals');
 results.push({id,length:Math.round(m.length*10)/10,width:Math.round((Math.max(...xs)-Math.min(...xs)+36)*10)/10,height:Math.round((Math.max(...zs)-Math.min(...zs)+36)*10)/10,components:m.components.length,junctions:m.junctions.length,deadEnds:m.deadEnds.length,fillets:surface.fillets.length,skipped:surface.skipped.length,contourFillets:refinement.added,rejectedContourFillets:refinement.rejected,exteriors:ext,islands:holes,open:b.open.length,segments:b.segments.length,ms:Math.round(performance.now()-start),issues});
}
console.log('Authored road diagnostics '+JSON.stringify(results));
assert.equal(Object.keys(authoredRoadPaths).length,5);
assert.equal(AUTHORED_LAYOUT_OPTIONS.layoutScale,.5);
assert.equal(authoredRoadMap('dead-end'),null);
assert.deepEqual(results.flatMap(r=>r.issues.map(i=>r.id+': '+i)),[],'Authored road geometry acceptance');
