import assert from 'node:assert/strict';
import {authoredRoadMap,authoredRoadPaths,AUTHORED_LAYOUT_OPTIONS} from './authored-roads.mjs';
import {buildRoadSurface,surfaceContains} from './road-surface.mjs';
import {extractRoadBoundaries,nearestRoadBoundary} from './road-boundary.mjs';
import {refineCurvedJunctions} from './road-contour-fillet.mjs';
import {triangulateRoadBoundary,roadMeshBuffers} from './road-mesh.mjs';
const expected={'dead-end':[1305,1],'scrap-city':[1664,1],terminal:[1661,3],gridlock:[1633,4],training:[1008,3],final:[2933,4]};
const results=[];
for(const [id,[length,islands]] of Object.entries(expected)){
 const start=performance.now(),m=authoredRoadMap(id),base=buildRoadSurface(m.graph),refinement=refineCurvedJunctions(m.graph,base),surface=refinement.surface,b=refinement.boundary;
 const ext=b.loops.filter(l=>l.kind==='exterior').length,holes=b.loops.filter(l=>l.kind==='island').length;
 const pts=m.paths.flatMap(p=>p.points),xs=pts.map(p=>p.x),zs=pts.map(p=>p.z);
 const missing=m.graph.nodes.filter(n=>!surfaceContains(surface,n)).length;
 const invalidNormals=b.segments.filter(s=>{const p={x:(s.a.x+s.b.x)/2,z:(s.a.z+s.b.z)/2};const n=nearestRoadBoundary({segments:[s]},p);return !Number.isFinite(n.normal.x)||!Number.isFinite(n.normal.z)}).length;
 const issues=[];
 let mesh=null;try{mesh=triangulateRoadBoundary(b);const buffers=roadMeshBuffers(mesh);if(!buffers.positions.every(Number.isFinite)||!buffers.uvs.every(Number.isFinite)||!mesh.indices.every(i=>i>=0&&i<mesh.vertices.length))issues.push('invalid mesh buffers');for(let i=0;i<mesh.indices.length;i+=3){const [a,b,c]=mesh.indices.slice(i,i+3).map(j=>mesh.vertices[j]);if(!surfaceContains(surface,{x:(a.x+b.x+c.x)/3,z:(a.z+b.z+c.z)/3})){issues.push('triangle centroid outside road');break}}}catch(e){issues.push('mesh: '+e.message)}
 if(m.graph.width!==36)issues.push('road width');
 if(Math.abs(m.length-length)>length*.02)issues.push('length differs from source estimate');
 if(m.components.length!==1)issues.push('disconnected centerline');
 if(!b.valid)issues.push('open or missing contours');
 if(ext!==1)issues.push('exterior count');
 if(holes!==islands)issues.push('island count');
 if(missing)issues.push('uncovered centerline nodes');
 if(invalidNormals)issues.push('invalid normals');
 results.push({id,length:Math.round(m.length*10)/10,width:Math.round((Math.max(...xs)-Math.min(...xs)+36)*10)/10,height:Math.round((Math.max(...zs)-Math.min(...zs)+36)*10)/10,components:m.components.length,junctions:m.junctions.length,deadEnds:m.deadEnds.length,fillets:surface.fillets.length,skipped:surface.skipped.length,contourFillets:refinement.added,rejectedContourFillets:refinement.rejected,exteriors:ext,islands:holes,open:b.open.length,segments:b.segments.length,triangles:mesh?.triangleCount??0,meshArea:mesh?.area??0,vertices:mesh?.vertices.length??0,ms:Math.round(performance.now()-start),issues});
}
console.log('Authored road diagnostics '+JSON.stringify(results));
assert.equal(Object.keys(authoredRoadPaths).length,5);
assert.equal(AUTHORED_LAYOUT_OPTIONS.layoutScale,.5);
const intro=authoredRoadMap('dead-end');assert.equal(intro.junctions.length,0);assert.equal(intro.deadEnds.length,0);assert.equal(intro.graph.nodes.length,100);assert.equal(intro.graph.edges.length,100);assert.equal(authoredRoadMap('unknown-stage'),null);
assert.deepEqual(results.flatMap(r=>r.issues.map(i=>r.id+': '+i)),[],'Authored road geometry acceptance');
