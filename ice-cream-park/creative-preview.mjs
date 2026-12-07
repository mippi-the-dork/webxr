// Optional orbit preview: actual park geometry, no gameplay state or animation loop.
import * as T from 'three';
import {OrbitControls} from './vendor/OrbitControls.js';
import {artGeometry,cartArt,cartDecorations,gatewayArt,recolorGateGeometry,roundedTileGeometry} from './park-art.mjs?v=20261207-12';
import {TYPES} from './sim.mjs?v=20261207-4';
export function createPreview(host,onTile){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(1.5,devicePixelRatio));host.append(renderer.domElement);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.1,100),root=new T.Group();scene.add(root,new T.HemisphereLight(0xfff6e1,0x9aa98b,2.1));const light=new T.DirectionalLight(0xfff4d8,2);light.position.set(-5,10,7);scene.add(light);
 const controls=new OrbitControls(camera,renderer.domElement);controls.enablePan=false;controls.maxPolarAngle=Math.PI*.48;controls.minDistance=3;controls.maxDistance=45;
 const vertex=new T.MeshStandardMaterial({vertexColors:true,roughness:.9}),materials=new Map();
 const mat=color=>{if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.9}));return materials.get(color);};
 const box=new T.BoxGeometry(1,1,1),arrow=new T.Shape();arrow.moveTo(.23,0);arrow.lineTo(-.13,-.14);arrow.lineTo(-.065,0);arrow.lineTo(-.13,.14);arrow.closePath();const arrowGeo=new T.ShapeGeometry(arrow);arrowGeo.rotateX(-Math.PI/2);
 const mesh=(geo,material,x,y,z,parent=root)=>{const m=new T.Mesh(geo,material);m.position.set(x,y,z);parent.add(m);return m;};
 const gates=[0,1].map(route=>Object.fromEntries(Object.entries(gatewayArt[0]).map(([kind,g])=>[kind,recolorGateGeometry(g,kind,0,route)])));
 const ring=new T.RingGeometry(.53,.62,4,1,Math.PI/4);ring.rotateX(-Math.PI/2);
 function render(){if(host.hidden)return;const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.render(scene,camera);}
 const ray=new T.Raycaster(),pointer=new T.Vector2();let down=null,tiles=[];
 renderer.domElement.addEventListener('pointerdown',e=>{if(e.button===0&&e.isPrimary)down={x:e.clientX,y:e.clientY,id:e.pointerId};});
 renderer.domElement.addEventListener('pointerup',e=>{if(!down||down.id!==e.pointerId)return;const d=down;down=null;if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>7)return;const b=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(tiles)[0];if(hit)onTile?.(hit.object.userData.tile);});
 renderer.domElement.addEventListener('pointercancel',()=>down=null);
 controls.addEventListener('change',render);new ResizeObserver(render).observe(host);let dims='';
 return {update(data,w,h){root.clear();tiles=[];const cx=-Math.floor(w/2)+(w-1)/2,cz=-Math.floor(h/2)+(h-1)/2;const base=mesh(box,mat(0xa87649),cx,-.13,cz);base.scale.set(w,.2,h);
 for(const d of data){const {x,z,kind}=d;const ground=mesh(roundedTileGeometry,mat(d.base??(kind==='lawn'?0x709c44:kind==='approach'?0xddb47d:0x8abb50)),x,.02,z);ground.userData.tile=[x,z];tiles.push(ground);
 if(kind==='path'){const a=mesh(arrowGeo,mat(0xffebc8),x,.073,z);a.rotation.y=-Math.atan2(d.dz,d.dx);}
 if(d.gate){const a=mesh(gates[d.route||0][d.gate],vertex,x,.06,z);a.rotation.y=d.dx?Math.PI/2:0;}
 if(d.prop)mesh(artGeometry[d.prop],vertex,x,.06,z);
 if(d.fixture){if(!d.suggested)mesh(artGeometry.fixturePlinth,vertex,x,.055,z);mesh(cartArt[d.fixture].base,vertex,x,.17,z);mesh(cartArt[d.fixture].color,mat(TYPES[d.fixture].color),x,.17,z);mesh(cartDecorations[d.fixture],vertex,x,.17,z);if(['cherry','reclaim'].includes(d.fixture))mesh(artGeometry[d.fixture+'Crest'],vertex,x,.17,z);}
 if(d.log){const a=mesh(artGeometry.fallenLog,vertex,x,.06,z);a.rotation.y=d.dx?Math.PI/2:0;}
 if(d.bird){const drop=mesh(box,mat(0xfff6dc),x+.25,.075,z+.25);drop.scale.set(.15,.02,.13);}
 for(const [i,t] of d.coverage.entries()){const a=mesh(ring,mat(TYPES[t].color),x,.077+i*.001,z);a.scale.setScalar(1-i*.12);}
 }
 if(dims!==w+','+h){dims=w+','+h;controls.target.set(cx,0,cz);const s=Math.max(w,h);camera.position.set(cx+s*.72,s*.92,cz+s*.82);controls.update();}render();}};
}
