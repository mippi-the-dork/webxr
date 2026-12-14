import assert from 'node:assert/strict';
import {extractRoadBoundaries} from './road-boundary.mjs';
import {triangulateRoadBoundary,roadMeshBuffers} from './road-mesh.mjs';
const P=(x,z)=>({x,z});
const rect=(x,z,w,h)=>({points:[P(x,z),P(x+w,z),P(x+w,z+h),P(x,z+h)]});
const ring=extractRoadBoundaries({polygons:[rect(0,0,10,2),rect(0,8,10,2),rect(0,2,2,6),rect(8,2,2,6)]});
const mesh=triangulateRoadBoundary(ring);
assert.ok(Math.abs(mesh.area-64)<1e-7);
for(let i=0;i<mesh.indices.length;i+=3){
 const [a,b,c]=mesh.indices.slice(i,i+3).map(j=>mesh.vertices[j]);
 const x=(a.x+b.x+c.x)/3,z=(a.z+b.z+c.z)/3;
 assert.ok(!(x>2&&x<8&&z>2&&z<8),'Island filled');
 assert.ok((b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x)<0,'Upward face winding');
}
const buffers=roadMeshBuffers(mesh,{y:.25});
assert.equal(buffers.positions.length,mesh.vertices.length*3);
assert.equal(buffers.uvs.length,mesh.vertices.length*2);
assert.equal(buffers.indices.length,mesh.indices.length);
assert.ok(buffers.normals.every((v,i)=>v===(i%3===1?1:0)));
assert.throws(()=>triangulateRoadBoundary({valid:false,open:[[]],loops:[]}));
const disconnected=extractRoadBoundaries({polygons:[rect(0,0,10,10),rect(20,0,10,10)]});
assert.equal(triangulateRoadBoundary(disconnected).area,200);
console.log('Road mesh triangulation, holes, winding, buffers and disconnected fixtures passed');
