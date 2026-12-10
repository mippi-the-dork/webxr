import * as T from 'three';
import {hexToWorld} from './hex.mjs';
import {createArt} from './art.mjs';
import {CLASSES,unitName} from './hex-combat.mjs';
export function createView(canvas,pick){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(40,1,.1,100),group=new T.Group();scene.add(group);
 scene.add(new T.HemisphereLight(0xffffff,0x42645e,2.3));const light=new T.DirectionalLight(0xfff1e6,2);light.position.set(-4,9,6);scene.add(light);
 const ray=new T.Raycaster(),pointer=new T.Vector2();let angle=.65,zoom=1,tiles=[],start=null,span=5,points=new Map(),pinch=null,animation=0,panX=0,panZ=0;
 const materials=new Map(),owned=new Set(),labels=[];
 const labelLayer=document.createElement('div');labelLayer.className='hex-world-labels';labelLayer.setAttribute('aria-hidden','true');canvas.parentElement.append(labelLayer);
 function labelAt(node,anchor){labelLayer.append(node);labels.push({node,anchor});}
 function updateLabels(w,h){for(const {node,anchor} of labels){const v=anchor().project(camera);node.hidden=v.z< -1||v.z>1||Math.abs(v.x)>1||Math.abs(v.y)>1;node.style.left=((v.x+1)*w/2)+'px';node.style.top=((1-v.y)*h/2)+'px';}}
 const material=color=>{if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.85}));return materials.get(color);};
 function artMesh(g,c,parent,x,y,z,sx,sy,sz){const m=new T.Mesh(g,material(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m;}
 const art=createArt(T,artMesh);
 function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;const d=span*2.4*zoom*Math.max(1,.72/camera.aspect);camera.position.set(panX+Math.sin(angle)*d,d*1.30,panZ+Math.cos(angle)*d);camera.lookAt(panX,.65,panZ);camera.fov=40;camera.updateProjectionMatrix();renderer.render(scene,camera);updateLabels(w,h);canvas.dataset.renderTriangles=String(renderer.info.render.triangles);canvas.dataset.renderCalls=String(renderer.info.render.calls);}
 function clear(){cancelAnimationFrame(animation);animation=0;for(const g of owned)g.dispose();owned.clear();group.clear();tiles=[];labels.length=0;labelLayer.replaceChildren();}
 function mesh(g,c,x,y,z,parent=group){owned.add(g);return artMesh(g,c,parent,x,y,z,1,1,1);}
 function markTile(obj,i){obj.traverse(n=>{if(n.isMesh&&!n.userData.decorative){n.userData.tile=i;tiles.push(n);}});}
 const pos=(s,i)=>hexToWorld(s.coordinates[i],.62),top=(s,i)=>(s.tiles[i].h+2)*.35+.22;
 const ringGeometry=(inner,outer)=>new T.RingGeometry(inner,outer,6,1,Math.PI/6);
 const shadowMaterial=new T.MeshBasicMaterial({color:0x143c39,transparent:true,opacity:.22,depthWrite:false});
 const actionColor={tile:0x438ed9,enemy:0xd77837,unit:0xd77837,terrain:0x9770c5,ally:0x55b991};
 function draw(s,valid,pending,selected,overlay=null,threat=null,targetKind='tile',cues=null,before=null){clear();const moving=[];span=Math.max(3,...s.coordinates.map((_,i)=>Math.hypot(...pos(s,i))))+.6;const colors=[0xc38d74,0x8bb9aa,0x66a997,0xa5c9ad,0xfff1e6];
 for(let i=0;i<s.tiles.length;i++){const t=s.tiles[i],[x,z]=pos(s,i),y=top(s,i);
 const color=t.wall?0x536b6b:t.surface==='mud'?0xbd9473:t.surface==='water'?0x237e91:colors[t.h+2];
 const side=mesh(new T.CylinderGeometry(.59,.59,y,6),t.h>0?0x49746f:0x426e69,x,y/2,z);markTile(side,i);
 const cap=mesh(new T.CylinderGeometry(.575,.59,.06,6),color,x,y-.02,z);markTile(cap,i);
 if(valid.has(i)||pending===i){const ring=mesh(ringGeometry(.465,.515),pending===i?0xff8a72:(actionColor[targetKind]??0x438ed9),x,y+.018,z);ring.rotation.x=-Math.PI/2;}
 if(threat?.damage.some(d=>d.pos===i)){const ring=mesh(ringGeometry(.39,.435),0xd95d59,x,y+.024,z);ring.rotation.x=-Math.PI/2;}
 const change=overlay?.terrain.find(t=>t.pos===i);if(change){const newY=(change.to+2)*.35+.22;const ghost=mesh(new T.CylinderGeometry(.51,.51,.06,6),0xffd39b,x,newY+.04,z);ghost.material=material(0xffd39b);}
 if(t.wall){const wall=new T.Group();wall.position.set(x,y,z);group.add(wall);art.wall(wall);markTile(wall,i);}
 const u=s.units.find(v=>v.hp>0&&v.pos===i);if(t.h!==0&&!u){const badge=document.createElement('span');badge.className='hex-world-elevation';badge.textContent=(t.h>0?'+':'')+t.h;labelAt(badge,()=>new T.Vector3(x,y+.035,z));}if(u){const shadow=mesh(new T.CircleGeometry(.40,24),0x143c39,x,y+.013,z);shadow.rotation.x=-Math.PI/2;shadow.material=shadowMaterial;const c=u.team==='player'?0x185889:0xbd4d48,base=mesh(new T.CylinderGeometry(.33,.36,.09,20),c,x,y+.06,z);markTile(base,i);if(u.id===selected){const selection=mesh(ringGeometry(.36,.405),0xfff1e6,x,y+.025,z);selection.rotation.x=-Math.PI/2;}
 const model=new T.Group();model.position.set(x,y+.1,z);model.rotation.y=-Math.PI/2-u.face*Math.PI/3;model.scale.setScalar(.83);group.add(model);art.miniature(model,u);markTile(model,i);const motion=cues?.moves.find(m=>m.id===u.id);if(motion&&before)moving.push({model,path:motion.path.map((p,j)=>{const [px,pz]=pos(s,p);return new T.Vector3(px,top(j===motion.path.length-1?s:before,p)+.1,pz);})});
 const a=u.face*Math.PI/3;const arrow=mesh(new T.ConeGeometry(.09,.20,3),0xfff1e6,x+Math.cos(a)*.40,y+.055,z+Math.sin(a)*.40);arrow.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(Math.cos(a),0,Math.sin(a)));markTile(arrow,i);
 const label=document.createElement('div');label.className='hex-world-unit';label.dataset.unit=u.id;label.dataset.team=u.team;label.dataset.selected=String(u.id===selected);const title=document.createElement('span');title.textContent=unitName(u)+' · '+u.hp+'/'+CLASSES[u.kind].hp;const track=document.createElement('span');track.className='world-hp-track';const fill=document.createElement('i');fill.className='world-hp-fill';fill.style.width=(100*u.hp/CLASSES[u.kind].hp)+'%';track.append(fill);label.append(title,track);labelAt(label,()=>model.position.clone().add(new T.Vector3(0,.92,0)));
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
 function pan(dx,dy){const scale=2*camera.position.distanceTo(new T.Vector3(panX,.65,panZ))*Math.tan(camera.fov*Math.PI/360)/Math.max(1,canvas.clientHeight);const rightX=Math.cos(angle),rightZ=-Math.sin(angle),forwardX=Math.sin(angle),forwardZ=Math.cos(angle);panX+=(-dx*rightX-dy*forwardX)*scale;panZ+=(-dx*rightZ-dy*forwardZ)*scale;}
 function pair(){const [a,b]=points.values();return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,distance:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};}
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 canvas.addEventListener('pointerdown',e=>{if(![0,1,2].includes(e.button))return;points.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.setPointerCapture(e.pointerId);if(points.size===1)start={x:e.clientX,y:e.clientY,angle,pan:e.button!==0||e.shiftKey,drag:false};else if(points.size===2){pinch=pair();start=null;}});
 canvas.addEventListener('pointermove',e=>{if(!points.has(e.pointerId))return;points.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pinch&&points.size===2){const next=pair();pan(next.x-pinch.x,next.y-pinch.y);zoom=clamp(zoom*pinch.distance/next.distance);pinch=next;resize();return;}if(start){const dx=e.clientX-start.x,dy=e.clientY-start.y;if(!start.drag&&Math.hypot(dx,dy)<5)return;start.drag=true;if(start.pan){pan(dx,dy);start.x=e.clientX;start.y=e.clientY;}else angle=start.angle-dx*.008;resize();}});
 canvas.addEventListener('pointerup',e=>{points.delete(e.pointerId);if(pinch){if(!points.size)pinch=null;return;}if(!start)return;const moved=start.drag||start.pan||Math.hypot(e.clientX-start.x,e.clientY-start.y)>6;start=null;if(moved)return;const r=canvas.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(tiles,false)[0];if(hit)pick(hit.object.userData.tile);});
 canvas.addEventListener('pointercancel',()=>{start=null;points.clear();pinch=null;});new ResizeObserver(resize).observe(canvas);return {draw:redraw,recenter(){angle=.65;zoom=1;panX=panZ=0;resize();}};
}
