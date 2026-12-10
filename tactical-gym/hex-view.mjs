import * as T from 'three';
import {hexToWorld} from './hex.mjs';
import {createArt} from './art.mjs';
export function createView(canvas,pick){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(40,1,.1,100),group=new T.Group();scene.add(group);
 scene.add(new T.HemisphereLight(0xffffff,0x42645e,2.3));const light=new T.DirectionalLight(0xfff1e6,2);light.position.set(-4,9,6);scene.add(light);
 const ray=new T.Raycaster(),pointer=new T.Vector2();let angle=.65,zoom=1,tiles=[],start=null,span=5,points=new Map(),pinch=null,animation=0;
 const materials=new Map(),owned=new Set();
 const material=color=>{if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.85}));return materials.get(color);};
 function artMesh(g,c,parent,x,y,z,sx,sy,sz){const m=new T.Mesh(g,material(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m;}
 const art=createArt(T,artMesh);
 function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;const d=span*2.1*zoom*Math.max(1,.72/camera.aspect);camera.position.set(Math.sin(angle)*d,d*1.08,Math.cos(angle)*d);camera.lookAt(0,.65,0);camera.fov=40;camera.updateProjectionMatrix();renderer.render(scene,camera);canvas.dataset.renderTriangles=String(renderer.info.render.triangles);canvas.dataset.renderCalls=String(renderer.info.render.calls);}
 function clear(){cancelAnimationFrame(animation);animation=0;for(const g of owned)g.dispose();owned.clear();group.clear();tiles=[];}
 function mesh(g,c,x,y,z,parent=group){owned.add(g);return artMesh(g,c,parent,x,y,z,1,1,1);}
 function markTile(obj,i){obj.traverse(n=>{if(n.isMesh&&!n.userData.decorative){n.userData.tile=i;tiles.push(n);}});}
 const pos=(s,i)=>hexToWorld(s.coordinates[i],.62),top=(s,i)=>(s.tiles[i].h+2)*.35+.22;
 const actionColor={tile:0x438ed9,enemy:0xd77837,unit:0xd77837,terrain:0x9770c5,ally:0x55b991};
 function draw(s,valid,pending,selected,overlay=null,threat=null,targetKind='tile',cues=null,before=null){clear();const moving=[];span=Math.max(3,...s.coordinates.map((_,i)=>Math.hypot(...pos(s,i))))+.6;const colors=[0xc38d74,0x8bb9aa,0x66a997,0xa5c9ad,0xfff1e6];
 for(let i=0;i<s.tiles.length;i++){const t=s.tiles[i],[x,z]=pos(s,i),y=top(s,i);
 const color=t.wall?0x536b6b:t.surface==='mud'?0xbd9473:t.surface==='water'?0x237e91:colors[t.h+2];
 const side=mesh(new T.CylinderGeometry(.59,.59,y,6),0x54837d,x,y/2,z);markTile(side,i);
 const cap=mesh(new T.CylinderGeometry(.59,.59,.06,6),color,x,y-.02,z);markTile(cap,i);
 if(valid.has(i)||pending===i){const ring=mesh(new T.RingGeometry(.47,.57,6),pending===i?0xff8a72:(actionColor[targetKind]??0x438ed9),x,y+.018,z);ring.rotation.x=-Math.PI/2;}
 if(threat?.damage.some(d=>d.pos===i)){const ring=mesh(new T.RingGeometry(.37,.45,6),0xd95d59,x,y+.024,z);ring.rotation.x=-Math.PI/2;}
 const change=overlay?.terrain.find(t=>t.pos===i);if(change){const newY=(change.to+2)*.35+.22;const ghost=mesh(new T.CylinderGeometry(.51,.51,.06,6),0xffd39b,x,newY+.04,z);ghost.material=material(0xffd39b);}
 if(t.wall){const wall=new T.Group();wall.position.set(x,y,z);group.add(wall);art.wall(wall);markTile(wall,i);}
 const u=s.units.find(v=>v.hp>0&&v.pos===i);if(u){const c=u.team==='player'?0x185889:0xbd4d48,base=mesh(new T.CylinderGeometry(.33,.36,.09,20),u.id===selected?0xfff1e6:c,x,y+.06,z);markTile(base,i);
 const model=new T.Group();model.position.set(x,y+.1,z);model.rotation.y=-Math.PI/2-u.face*Math.PI/3;model.scale.setScalar(.83);group.add(model);art.miniature(model,u);markTile(model,i);const motion=cues?.moves.find(m=>m.id===u.id);if(motion&&before)moving.push({model,path:motion.path.map((p,j)=>{const [px,pz]=pos(s,p);return new T.Vector3(px,top(j===motion.path.length-1?s:before,p)+.1,pz);})});
 const a=u.face*Math.PI/3;const arrow=mesh(new T.SphereGeometry(.06,8,6),0xfff1e6,x+Math.cos(a)*.33,y+.13,z+Math.sin(a)*.33);markTile(arrow,i);
 }}
 if(overlay?.path.length>1){const path=overlay.path.map(i=>{const [x,z]=pos(s,i);return new T.Vector3(x,top(s,i)+.12,z);});const geom=new T.BufferGeometry().setFromPoints(path);owned.add(geom);const line=new T.Line(geom,new T.LineBasicMaterial({color:0xfff1e6}));group.add(line);line.userData.transientMaterial=true;}
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(moving.length&&!reduced){const started=performance.now(),duration=420;for(const m of moving)m.model.position.copy(m.path[0]);
 const animate=now=>{const t=Math.min(1,(now-started)/duration);for(const m of moving){const n=m.path.length-1,k=Math.min(n-1,Math.floor(t*n)),f=t*n-k;m.model.position.lerpVectors(m.path[k],m.path[k+1],f);}resize();if(t<1)animation=requestAnimationFrame(animate);else animation=0;};animation=requestAnimationFrame(animate);}
 resize();}
 // Dispose only owned geometries; procedural miniature geometries/materials are cached.
 function disposeLines(){group.traverse(n=>{if(n.userData.transientMaterial)n.material.dispose();});}
 function redraw(...args){disposeLines();draw(...args);}
 const clamp=n=>Math.max(.65,Math.min(1.9,n));
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(e.deltaY*.001));resize();},{passive:false});
 canvas.addEventListener('pointerdown',e=>{points.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.setPointerCapture(e.pointerId);if(points.size===1)start={x:e.clientX,y:e.clientY,angle};else if(points.size===2){const [a,b]=points.values();pinch={distance:Math.hypot(a.x-b.x,a.y-b.y),zoom};start=null;}});
 canvas.addEventListener('pointermove',e=>{if(!points.has(e.pointerId))return;points.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pinch&&points.size===2){const [a,b]=points.values();zoom=clamp(pinch.zoom*pinch.distance/Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)));resize();return;}if(start){const dx=e.clientX-start.x;if(Math.abs(dx)>5){angle=start.angle-dx*.008;resize();}}});
 canvas.addEventListener('pointerup',e=>{points.delete(e.pointerId);if(pinch){if(!points.size)pinch=null;return;}if(!start)return;const moved=Math.hypot(e.clientX-start.x,e.clientY-start.y);start=null;if(moved>6)return;const r=canvas.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(tiles,false)[0];if(hit)pick(hit.object.userData.tile);});
 canvas.addEventListener('pointercancel',()=>{start=null;points.clear();pinch=null;});new ResizeObserver(resize).observe(canvas);return {draw:redraw,recenter(){angle=.65;zoom=1;resize();}};
}
