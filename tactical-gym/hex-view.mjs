import * as T from 'three';
import {hexToWorld} from './hex.mjs';
export function createView(canvas,pick){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(40,1,.1,100),group=new T.Group();scene.add(group);
 scene.add(new T.HemisphereLight(0xffffff,0x42645e,2.3));const light=new T.DirectionalLight(0xfff1e6,2);light.position.set(-4,9,6);scene.add(light);
 const ray=new T.Raycaster(),pointer=new T.Vector2();let angle=.65,tiles=[],start=null;
 function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.position.set(Math.sin(angle)*10,12,Math.cos(angle)*10);camera.lookAt(0,1,0);camera.fov=camera.aspect<1?Math.min(75,40/camera.aspect):40;camera.updateProjectionMatrix();renderer.render(scene,camera);}
 function clear(){for(const obj of group.children){obj.geometry?.dispose();obj.material?.dispose();}group.clear();tiles=[];}
 function mesh(geometry,color,x,y,z){const m=new T.Mesh(geometry,new T.MeshStandardMaterial({color}));m.position.set(x,y,z);group.add(m);return m;}
 function draw(s,valid,pending,selected){clear();const colors=[0xc38d74,0x8bb9aa,0x66a997,0xa5c9ad,0xfff1e6];
 for(let i=0;i<s.tiles.length;i++){const t=s.tiles[i],[x,z]=hexToWorld(s.coordinates[i],.62),top=(t.h+2)*.35+.22;
 const color=t.wall?0x536b6b:t.surface==='mud'?0xbd9473:t.surface==='water'?0x237e91:colors[t.h+2];
 const tile=mesh(new T.CylinderGeometry(.59,.59,top,6),color,x,top/2,z);tile.rotation.y=0;tile.userData.tile=i;tiles.push(tile);
 if(valid.has(i)||pending===i){const mark=mesh(new T.CylinderGeometry(.56,.56,.045,6),pending===i?0xff8a72:0x438ed9,x,top+.026,z);mark.userData.tile=i;tiles.push(mark);}
 if(t.wall){const wall=mesh(new T.BoxGeometry(.65,.65,.45),0x435b58,x,top+.325,z);wall.userData.tile=i;tiles.push(wall);}
 const u=s.units.find(v=>v.hp>0&&v.pos===i);if(u){const c=u.team==='player'?0x185889:0xbd4d48;
 const base=mesh(new T.CylinderGeometry(.28,.32,.09,20),u.id===selected?0xfff1e6:c,x,top+.06,z);base.userData.tile=i;tiles.push(base);
 const body=mesh(new T.CapsuleGeometry(.15,.27,4,8),c,x,top+.34,z);body.userData.tile=i;tiles.push(body);
 const head=mesh(new T.SphereGeometry(.13,10,8),0xffd4af,x,top+.65,z);head.userData.tile=i;tiles.push(head);
 const a=u.face*Math.PI/3;const arrow=mesh(new T.SphereGeometry(.07,8,6),0xfff1e6,x+Math.cos(a)*.25,top+.14,z+Math.sin(a)*.25);arrow.userData.tile=i;tiles.push(arrow);
 }}resize();}
 canvas.addEventListener('pointerdown',e=>{start={x:e.clientX,y:e.clientY,angle};canvas.setPointerCapture(e.pointerId);});
 canvas.addEventListener('pointermove',e=>{if(!start)return;const dx=e.clientX-start.x;if(Math.abs(dx)>5){angle=start.angle-dx*.008;resize();}});
 canvas.addEventListener('pointerup',e=>{if(!start)return;const moved=Math.hypot(e.clientX-start.x,e.clientY-start.y);start=null;if(moved>6)return;const r=canvas.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(tiles,false)[0];if(hit)pick(hit.object.userData.tile);});
 canvas.addEventListener('pointercancel',()=>{start=null;});new ResizeObserver(resize).observe(canvas);return {draw};
}
