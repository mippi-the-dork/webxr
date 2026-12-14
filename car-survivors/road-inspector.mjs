import {authoredRoadMap} from './authored-roads.mjs';
import {buildRoadSurface} from './road-surface.mjs';
import {refineCurvedJunctions} from './road-contour-fillet.mjs';
import {triangulateRoadBoundary,roadMeshBuffers} from './road-mesh.mjs';
import {roadDressing} from './road-dressing.mjs';
import {asphaltPixels} from './surface.mjs';
import * as THREE from '../ice-cream-park/vendor/three.module.js';
const $=id=>document.getElementById(id);
const viewport=$('viewport'),canvas=$('canvas2d'),ctx=canvas.getContext('2d');
const cache=new Map();
let data,mode='2d',zoom=1,pan={x:0,z:0},azimuth=.7,elevation=.85,renderer,scene,camera,root,drag;
function mapData(id){
 if(cache.has(id))return cache.get(id);
 const map=authoredRoadMap(id),base=buildRoadSurface(map.graph),refined=refineCurvedJunctions(map.graph,base),mesh=triangulateRoadBoundary(refined.boundary);
 const points=refined.boundary.loops.flatMap(l=>l.points),xs=points.map(p=>p.x),zs=points.map(p=>p.z);
 const bounds={x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)};
 const result={map,...refined,mesh,bounds,dressing:roadDressing(map,refined.boundary)};cache.set(id,result);return result;
}
const colors={road:'#414449',ground:'#454b3e',center:'#d5b56c',outside:'#9bce9a',island:'#e5c375',fillet:'#de805d',wire:'#879ba2'};
function path2(points,close=false){if(!points.length)return;ctx.moveTo(points[0].x,points[0].z);for(const p of points.slice(1))ctx.lineTo(p.x,p.z);if(close)ctx.closePath()}
function draw2(){
 const w=viewport.clientWidth,h=viewport.clientHeight,dpr=Math.min(devicePixelRatio||1,2);
 canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle=colors.ground;ctx.fillRect(0,0,w,h);
 const b=data.bounds,s=Math.min(w/(b.x1-b.x0+50),h/(b.z1-b.z0+50))*zoom;
 ctx.translate(w/2+pan.x,h/2+pan.z);ctx.scale(s,s);ctx.translate(-(b.x0+b.x1)/2,-(b.z0+b.z1)/2);
 ctx.beginPath();for(const l of data.boundary.loops)path2(l.points,true);ctx.fillStyle=colors.road;ctx.fill('evenodd');
 if($('dressing').checked){ctx.fillStyle='#aaa49a';for(const c of data.dressing.curbs){ctx.beginPath();path2(c.outer,true);path2(c.inner,true);ctx.fill('evenodd')}ctx.strokeStyle='#ad9673';ctx.lineWidth=data.dressing.markWidth;ctx.lineCap='butt';ctx.beginPath();for(const m of data.dressing.markings)path2([m.a,m.b]);ctx.stroke()}
 ctx.lineWidth=1/s;
 if($('wire').checked){ctx.beginPath();for(let i=0;i<data.mesh.indices.length;i+=3)path2(data.mesh.indices.slice(i,i+3).map(j=>data.mesh.vertices[j]),true);ctx.strokeStyle=colors.wire;ctx.stroke()}
 if($('fillets').checked){ctx.fillStyle=colors.fillet;for(const p of data.surface.polygons.filter(p=>p.kind==='fillet')){ctx.beginPath();path2(p.points,true);ctx.fill()}}
 if($('centerlines').checked){ctx.strokeStyle=colors.center;ctx.setLineDash([6/s,5/s]);ctx.beginPath();for(const p of data.map.paths)path2(p.points,p.closed);ctx.stroke();ctx.setLineDash([])}
 if($('boundaries').checked){for(const l of data.boundary.loops){ctx.beginPath();path2(l.points,true);ctx.strokeStyle=l.kind==='island'?colors.island:colors.outside;ctx.stroke()}}
}
function init3(){
 if(renderer)return;
 renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.domElement.setAttribute('aria-label','Three-dimensional road preview');viewport.append(renderer.domElement);
 scene=new THREE.Scene();scene.background=new THREE.Color(colors.ground);camera=new THREE.PerspectiveCamera(42,1,.1,10000);
 root=new THREE.Group();scene.add(root);scene.add(new THREE.HemisphereLight(0xffffff,0x555044,2));const light=new THREE.DirectionalLight(0xffe5c8,2);light.position.set(-150,400,180);scene.add(light);
}
function clear3(){for(const child of [...root.children]){root.remove(child);child.geometry?.dispose();child.material?.dispose()}}
function line3(points,color,close=false,y=.3){const p=points.map(q=>new THREE.Vector3(q.x,y,q.z));const g=new THREE.BufferGeometry().setFromPoints(p);const mat=new THREE.LineBasicMaterial({color});root.add(close?new THREE.LineLoop(g,mat):new THREE.Line(g,mat))}
function dressing3(){
 const positions=[];function quad(a,b,c,d,y){for(const p of [a,b,c,a,c,d])positions.push(p.x,y,p.z)}
 for(const c of data.dressing.curbs)for(let i=0;i<c.inner.length;i++){const j=(i+1)%c.inner.length;quad(c.inner[i],c.inner[j],c.outer[j],c.outer[i],.18)}
 const addMesh=(array,color)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(array,3));g.computeVertexNormals();root.add(new THREE.Mesh(g,new THREE.MeshStandardMaterial({color,side:THREE.DoubleSide,roughness:1})))};
 addMesh(positions,0xaaa49a);positions.length=0;
 for(const m of data.dressing.markings){const dx=m.b.x-m.a.x,dz=m.b.z-m.a.z,l=Math.hypot(dx,dz),x=-dz/l*m.width/2,z=dx/l*m.width/2;quad({x:m.a.x+x,z:m.a.z+z},{x:m.b.x+x,z:m.b.z+z},{x:m.b.x-x,z:m.b.z-z},{x:m.a.x-x,z:m.a.z-z},.08)}
 addMesh(positions,0xad9673);
}
let asphalt;
function asphaltMap(){if(!asphalt){asphalt=new THREE.DataTexture(asphaltPixels().data,128,128);asphalt.wrapS=asphalt.wrapT=THREE.RepeatWrapping;asphalt.magFilter=THREE.LinearFilter;asphalt.minFilter=THREE.LinearFilter;asphalt.needsUpdate=true;}return asphalt}
function rebuild3(){
 init3();clear3();
 const b=roadMeshBuffers(data.mesh),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(b.positions,3));g.setAttribute('normal',new THREE.BufferAttribute(b.normals,3));g.setAttribute('uv',new THREE.BufferAttribute(b.uvs,2));g.setIndex(new THREE.BufferAttribute(b.indices,1));root.add(new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:colors.road,roughness:1,map:$('dressing').checked?asphaltMap():null})));
 if($('dressing').checked)dressing3();
 if($('wire').checked)root.add(new THREE.LineSegments(new THREE.WireframeGeometry(g),new THREE.LineBasicMaterial({color:colors.wire})));
 if($('boundaries').checked)for(const l of data.boundary.loops)line3(l.points,l.kind==='island'?colors.island:colors.outside,true);
 if($('centerlines').checked)for(const p of data.map.paths)line3(p.points,colors.center,p.closed);
 if($('fillets').checked)for(const p of data.surface.polygons.filter(p=>p.kind==='fillet'))line3(p.points,colors.fillet,true,.6);
}
function draw3(){
 const w=viewport.clientWidth,h=viewport.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/Math.max(1,h);
 const b=data.bounds,cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2,d=Math.max(b.x1-b.x0,b.z1-b.z0)*1.9/zoom/Math.min(1,camera.aspect);
 camera.position.set(cx+Math.cos(azimuth)*Math.cos(elevation)*d,Math.sin(elevation)*d,cz+Math.sin(azimuth)*Math.cos(elevation)*d);camera.lookAt(cx,0,cz);camera.updateProjectionMatrix();renderer.render(scene,camera);
}
function render(){if(!data)return;if(mode==='2d')draw2();else draw3()}
function fit(){zoom=1;pan={x:0,z:0};azimuth=.7;elevation=.85;render()}
function status(){const d=data,b=d.bounds; $('status').textContent=Math.round(b.x1-b.x0)+' × '+Math.round(b.z1-b.z0)+' world units | '+Math.round(d.map.length).toLocaleString()+' road length | '+d.boundary.loops.filter(l=>l.kind==='island').length+' islands | '+d.mesh.triangleCount.toLocaleString()+' triangles | '+(d.surface.fillets.length+d.added)+' fillets';}
function fail(e){$('error').textContent=e instanceof Error?e.message:String(e)}
function load(){try{$('error').textContent='';data=mapData($('map').value);if(mode==='3d')rebuild3();status();fit()}catch(e){fail(e)}}
function setMode(next){try{if(next==='3d')rebuild3();mode=next;canvas.hidden=mode!=='2d';if(renderer)renderer.domElement.hidden=mode!=='3d';$('flat').setAttribute('aria-pressed',String(mode==='2d'));$('three').setAttribute('aria-pressed',String(mode==='3d'));fit();$('error').textContent=''}catch(e){fail(e)}}
$('map').addEventListener('change',load);$('flat').onclick=()=>setMode('2d');$('three').onclick=()=>setMode('3d');$('fit').onclick=fit;
for(const id of ['centerlines','boundaries','fillets','wire','dressing'])$(id).onchange=()=>{try{if(mode==='3d')rebuild3();render()}catch(e){fail(e)}};
function scale(k){zoom=Math.max(.25,Math.min(8,zoom*k));render()}
$('zoom-in').onclick=()=>scale(1.2);$('zoom-out').onclick=()=>scale(1/1.2);
viewport.addEventListener('wheel',e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.001))},{passive:false});
viewport.addEventListener('pointerdown',e=>{drag={id:e.pointerId,x:e.clientX,y:e.clientY};viewport.setPointerCapture(e.pointerId)});
viewport.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;if(mode==='2d'){pan.x+=dx;pan.z+=dy}else{azimuth-=dx*.008;elevation=Math.max(.15,Math.min(1.55,elevation+dy*.008))}render()});
for(const name of ['pointerup','pointercancel','lostpointercapture'])viewport.addEventListener(name,e=>{if(drag?.id===e.pointerId)drag=null});
new ResizeObserver(render).observe(viewport);load();
