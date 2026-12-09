// Optional orbit preview: actual park geometry, no gameplay state or animation loop.
import * as T from 'three';
import {CameraGesture} from './camera-gestures.mjs?v=20261209-pan1';
import {birdDropGeometry} from './bird-drop-geometry.mjs';
import {BIRD_DROP_OFFSET} from './bird-drop.mjs';
import {OrbitControls} from './vendor/OrbitControls.js';
import {artGeometry,cartArt,cartDecorations,gatewayArt,recolorGateGeometry,roundedTileGeometry} from './park-art.mjs?v=20261208-visual1';
import {TYPES} from './sim.mjs?v=20261208-25';
import {ModelBank,releaseModelNode} from './asset-models.mjs?v=20261208-25';
import {mountTerrain,mountPaver,styleGateModel} from './terrain-models.mjs?v=20261208-visual1';
import {gateColor} from './path-visuals.mjs?v=20261208-visual1';
export function createPreview(host,onTile){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(1.5,devicePixelRatio));host.append(renderer.domElement);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.1,100),root=new T.Group();scene.add(root,new T.HemisphereLight(0xfff6e1,0x9aa98b,2.1));const light=new T.DirectionalLight(0xfff4d8,2);light.position.set(-5,10,7);scene.add(light);
 const controls=new OrbitControls(camera,renderer.domElement);controls.enablePan=true;controls.maxPolarAngle=Math.PI*.48;controls.minDistance=3;controls.maxDistance=45;
 const models=new ModelBank({onError:(key,error)=>console.warn('Workshop artwork fallback:',key,error.message||error)});
 const vertex=new T.MeshStandardMaterial({vertexColors:true,roughness:.9}),materials=new Map();
 const mat=color=>{if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.9}));return materials.get(color);};
 const box=new T.BoxGeometry(1,1,1),arrow=new T.Shape();arrow.moveTo(.23,0);arrow.lineTo(-.13,-.14);arrow.lineTo(-.065,0);arrow.lineTo(-.13,.14);arrow.closePath();const arrowGeo=new T.ShapeGeometry(arrow);arrowGeo.rotateX(-Math.PI/2);
 const mesh=(geo,material,x,y,z,parent=root)=>{const m=new T.Mesh(geo,material);m.position.set(x,y,z);parent.add(m);return m;};
 const gates=[0,1].map(route=>gatewayArt.map((styles,i)=>Object.fromEntries(Object.entries(styles).map(([kind,g])=>[kind,recolorGateGeometry(g,kind,i,route)]))));
 const ring=new T.RingGeometry(.53,.62,4,1,Math.PI/4);ring.rotateX(-Math.PI/2);
 function render(){if(host.hidden)return;const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.render(scene,camera);}
 const ray=new T.Raycaster(),pointer=new T.Vector2(),gesture=new CameraGesture();let tiles=[];
 // OrbitControls handles the camera. Track every pointer independently so a
 // pinch or drag (even if it returns to its starting point) never paints.
 renderer.domElement.addEventListener('pointerdown',e=>{gesture.start(e);});
 renderer.domElement.addEventListener('pointermove',e=>gesture.move(e));
 window.addEventListener('pointerup',e=>{if(!gesture.end(e)||host.hidden)return;const b=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(tiles)[0];if(hit)onTile?.(hit.object.userData.tile);});
 window.addEventListener('pointercancel',()=>gesture.reset());
 window.addEventListener('blur',()=>gesture.reset());
 controls.addEventListener('change',render);new ResizeObserver(render).observe(host);let dims='';
 const pickMat=new T.MeshBasicMaterial({visible:false}),dropMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 function clear(){for(const child of [...root.children]){child.traverse(o=>{releaseModelNode(o);if(o.isMesh&&!models.sharedGeometry.has(o.geometry)&&!o.isInstancedMesh&&o.geometry!==birdDropGeometry&&o.geometry!==box&&o.geometry!==ring&&o.geometry!==arrowGeo&&o.geometry!==roundedTileGeometry&&!Object.values(artGeometry).includes(o.geometry)&&!Object.values(cartDecorations).includes(o.geometry)&&!Object.values(cartArt).flatMap(Object.values).includes(o.geometry)&&!gates.flat().some(g=>Object.values(g).includes(o.geometry)))o.geometry.dispose();});child.removeFromParent();}}
 const mount=(key,parent,fallback,options={})=>models.mount(key,parent,fallback,{...options,onAttach:o=>{options.onAttach?.(o);render();}});
 return {update(data,w,h,limitedLots=false,gateVariant=0,service=[]){clear();tiles=[];const minX=-Math.floor(w/2),minZ=-Math.floor(h/2),cx=minX+(w-1)/2,cz=minZ+(h-1)/2;
 const terrain={width:w,height:h,minX,minZ,maxX:minX+w-1,maxZ:minZ+h-1,tiles:data.map((d,id)=>({...d,id,kind:d.prop?'obstacle':d.bare?'lawn':d.kind}))};
 const serviceIds=new Set(data.flatMap((d,i)=>d.service?[i]:[]));
 mountTerrain(models,root,terrain,{limitedLots,serviceIds,onDetails:details=>{for(const o of details.values())o.visible=false;},onAttach:render,fallback:()=>{const f=new T.Group(),base=mesh(box,mat(0xa87649),cx,-.13,cz,f);base.scale.set(w,.2,h);for(const d of data)mesh(roundedTileGeometry,mat(d.base??(d.kind==='lawn'?0x709c44:0x8abb50)),d.x,.02,d.z,f);return f;}});
 for(const d of data){const {x,z,kind}=d,parent=new T.Group();parent.position.set(x,0,z);root.add(parent);
 const hit=mesh(box,pickMat,0,.02,0,parent);hit.scale.set(.97,.08,.97);hit.userData.tile=[x,z];tiles.push(hit);
 
 if(kind==='path'){const a=mesh(arrowGeo,mat(0xffebc8),0,.073,0,parent);a.rotation.y=-Math.atan2(d.dz,d.dx);}
 if(d.gate){const slot=mount('gate/'+d.gate+'/'+(gateVariant+1),parent,()=>new T.Mesh(gates[d.route||0][gateVariant][d.gate],vertex),{mutable:true,onAttach:o=>{styleGateModel(o,d.gate,gateVariant,d.route||0,gateColor(d.route||0,d.gate));}});slot.group.rotation.y=d.dx?Math.PI/2:0;}
 if(d.prop){const slot=mount('prop/'+d.prop,parent,()=>new T.Mesh(artGeometry[d.prop],vertex));slot.group.rotation.y=(data.indexOf(d)%4)*Math.PI/2;}
 if(d.fixture){if(!d.suggested)mount('prop/fixturePlinth',parent,()=>new T.Mesh(artGeometry.fixturePlinth,vertex));const slot=mount('cart/'+d.fixture,parent,()=>{const f=new T.Group();mesh(cartArt[d.fixture].base,vertex,0,0,0,f);mesh(cartArt[d.fixture].color,mat(TYPES[d.fixture].color),0,0,0,f);mesh(cartDecorations[d.fixture],vertex,0,0,0,f);if(['cherry','reclaim'].includes(d.fixture))mesh(artGeometry[d.fixture+'Crest'],vertex,0,0,0,f);return f;});slot.group.position.y=d.suggested?0:.15;}
 if(d.log){const slot=mount('prop/fallenLog',parent,()=>new T.Mesh(artGeometry.fallenLog,vertex));slot.group.position.y=.06;slot.group.rotation.y=d.dx?Math.PI/2:0;}
 if(d.bird)mesh(birdDropGeometry,dropMat,BIRD_DROP_OFFSET[0],.116,BIRD_DROP_OFFSET[1],parent);
 if(d.birdSelected)mesh(ring,mat(0x8c3e50),0,.125,0,parent);
 for(const [i,t] of d.coverage.entries()){const a=mesh(ring,mat(TYPES[t].color),0,.077+i*.001,0,parent);a.scale.setScalar(1-i*.12);}
 }
 for(const [x,z] of service)mountPaver(models,root,x,z,{onAttach:render,fallback:()=>{const m=new T.Mesh(roundedTileGeometry,mat(0xa9aca3));m.position.y=.08;return m;}});
 if(dims!==w+','+h){dims=w+','+h;controls.target.set(cx,0,cz);const s=Math.max(w,h);camera.position.set(cx+s*.72,s*.92,cz+s*.82);controls.update();}render();}};
}
