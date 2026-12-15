import {roadSpawnView,roadSpawnPosition,createRoadSpawnCandidates,recycleRoadEnemies} from './road-spawn.mjs';
import {smoothEnemyVisualYaw,smoothFlowVisualYaw} from './road-visual-yaw.mjs';
import {createSandboxFlowNavigation} from './road-flow-sandbox.mjs';
import {createNavigationScheduler} from './road-navigation.mjs';
import {enemyTypes} from './director.mjs';
import {enemyColor} from './enemy-data.mjs';
import {traits} from './traits.mjs';
import {roadRuntimeCache} from './road-runtime.mjs';
import {vehicles} from './profile.mjs';
import {parts} from './chassis.mjs';
import {kitColors} from './combat-body.mjs';
import {driveOnRoad,vehicleClearance} from './vehicle-drive.mjs';
import {boost,VEHICLE_SCALE} from './driving.mjs';
import {keyboardIntent} from './controls.mjs';
import {cameraDistance} from './engine-state.mjs';
import {createRoadCamera,updateRoadCamera,roadCameraScreen,roadCameraPick,roadCameraPose,roadCameraIntent} from './road-camera.mjs';
import {asphaltPixels} from './surface.mjs';
import * as T from '../ice-cream-park/vendor/three.module.js';
const $=id=>document.getElementById(id),host=$('viewport'),canvas=$('canvas'),ctx=canvas.getContext('2d');
const keys=new Set(),touch=new Map();let road,p,state,cam,vehicle,spawnIndex=0,starts=[],mode='2d',held=null,target=null,boostHeld=false,renderer,scene,camera,world,car,foot,texture,raf,last=0,acc=0,contacts=0,distance=0,scale=1,w=1,h=1;
let spawnPoints=[],requestedPopulation=0,recycled=0,nextPopulationCheck=0;let enemies=[],nav=null,navTime=0,navMs=0,navResult=null,enemyMesh=null,routeLines=null,renderView=null,frameMs=0,renderMs=0,droppedTime=0,stepsThisFrame=0;const enemyParts=new Map();
const color=(q)=>q.role==='paint'?vehicle.color:q.role==='glass'?0x7596a0:q.role==='rubber'?0x222725:kitColors[q.role]||0x555158;
const hex=c=>'#'+c.toString(16).padStart(6,'0');
for(const v of vehicles){const o=document.createElement('option');o.value=v.id;o.textContent=v.name;$('vehicle').append(o)}
for(const kind of Object.keys(enemyTypes)){const o=document.createElement('option');o.value=kind;o.textContent=kind[0].toUpperCase()+kind.slice(1);$('enemy-kind').append(o)}
function clearEnemies(){requestedPopulation=recycled=nextPopulationCheck=0;nav?.reset();nav=null;enemies=[];navTime=navMs=droppedTime=0;navResult=null;if(enemyMesh)enemyMesh.count=0;if(routeLines)routeLines.geometry.setDrawRange(0,0)}
function gameplayMode(){return $('deployment').value==='gameplay'}
function scheduler(){
 if($('simulation').value==='flow')return createSandboxFlowNavigation(road,Object.entries(enemyTypes).map(([kind,d])=>({kind,size:d.size*VEHICLE_SCALE})),{viewFor:()=>roadSpawnView(cam,Math.max(1,host.clientWidth),Math.max(1,host.clientHeight),mode),trafficEnabled:$('traffic').checked,densityStrength:$('flow-density').checked?.25:0,separationHz:Number($('flow-separation').value),adaptiveTraffic:$('flow-adaptive-traffic').checked});
 const experimental=$('simulation').value==='optimized';
 return createNavigationScheduler(road,{trafficEnabled:$('traffic').checked,branchApproaches:$('branches').checked,closeApproaches:$('close-approaches').checked,closeApproachPolicy:'opportunistic',escapePressure:$('escape-pressure').checked,simulationLOD:experimental,simpleMovement:experimental,trafficPolicy:experimental?'soft':'predictive',softSpacing:1.05,softCorrectionSpeed:8,deepOverlapBoost:experimental?1:0,distantSeparation:experimental});
}
function enemySpec(i){
 const kinds=Object.keys(enemyTypes),choice=$('enemy-kind').value,kind=choice==='mixed'?kinds[i%kinds.length]:choice,d=enemyTypes[kind];
 return {kind,size:d.size*VEHICLE_SCALE,hp:d.hp,crate:!!d.crate,speed:d.speed,mass:traits(null,kind).mass,velocity:0,yaw:0,trafficId:i};
}
function fillGameplayPopulation(limit=8){
 const v=roadSpawnView(cam,Math.max(1,host.clientWidth),Math.max(1,host.clientHeight),mode);
 const occupied=enemies.map(e=>({x:e.x,z:e.z,margin:vehicleClearance(e)}));
 for(let i=0;i<limit&&enemies.length<requestedPopulation;i++){
  const e=enemySpec(enemies.length),margin=vehicleClearance(e),position=roadSpawnPosition(road,spawnPoints,v,p,margin,{occupied});
  if(!position)break;
  Object.assign(e,position);e.yaw=Math.atan2(p.x-e.x,p.z-e.z);
  enemies.push(e);occupied.push({...position,margin});
 }
}
function deploy(){
 clearEnemies();
 const count=Math.max(0,Math.min(362,Math.floor(Number($('enemy-count').value)||0)));$('enemy-count').value=count;
 requestedPopulation=count;
 if(gameplayMode())fillGameplayPopulation();
 else{
  const nodes=road.map.graph.nodes;
  for(let i=0;i<count;i++){
   const e=enemySpec(i),margin=vehicleClearance(e),candidates=nodes.filter(n=>road.contains(n,margin)&&Math.hypot(n.x-p.x,n.z-p.z)>18);
   if(!candidates.length)continue;
   const n=candidates[(i*7+Math.floor(i/candidates.length))%candidates.length];enemies.push({...e,x:n.x,z:n.z});
  }
 }
 nav=scheduler();
}
function clearInput(){keys.clear();touch.clear();held=null;target=null;boostHeld=false}
function reset(){
 clearEnemies();clearInput();vehicle=vehicles.find(v=>v.id===$('vehicle').value)||vehicles[0];
 const size=vehicle.size*VEHICLE_SCALE,margin=vehicleClearance({chassisId:vehicle.id,size});
 starts=road.map.graph.nodes.filter(n=>road.contains(n,margin+1));
 if(!starts.length)throw Error('No safe vehicle starts');
 const n=starts[spawnIndex%starts.length],e=road.map.graph.edges[n.edges[0]],next=road.map.graph.nodes[e.a===n.id?e.b:e.a];
 p={x:n.x,z:n.z,yaw:Math.atan2(next.x-n.x,next.z-n.z),velocity:0,size,chassisId:vehicle.id,color:vehicle.color};
 state={p,nitro:100,nitroDelay:0,stats:{nitroCapacity:100}};cam=createRoadCamera(p);contacts=0;distance=0;acc=0;
 if(renderer)buildCar();
}
function load(){road=roadRuntimeCache.get($('map').value);spawnPoints=createRoadSpawnCandidates(road);spawnIndex=0;reset();if(renderer)buildWorld()}
function view(){
 if(!$('overview').checked)return cam;
 const b=road.bounds;return {x:(b.x0+b.x1)/2,z:(b.z0+b.z1)/2,angle:cam.angle,distance:Math.max(b.x1-b.x0,b.z1-b.z0)*1.25/Math.min(1,w/h)};
}
function dimensions(){w=Math.max(1,host.clientWidth);h=Math.max(1,host.clientHeight);const c=view();scale=$('overview').checked?Math.min(w/(road.bounds.x1-road.bounds.x0+30),h/(road.bounds.z1-road.bounds.z0+30)):Math.min(w/78,h/51)*33/c.distance}
function screen(q){return roadCameraScreen(renderView||view(),q,w,h,scale)}
function partsFor(kind){if(!enemyParts.has(kind))enemyParts.set(kind,parts(null,kind).slice().sort((a,b)=>a.y-b.y));return enemyParts.get(kind)}
function path(points,closed=false){for(let i=0;i<points.length;i++){const [x,y]=screen(points[i]);if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}if(closed)ctx.closePath()}
function draw2(){
 const dpr=Math.min(devicePixelRatio||1,2),W=Math.round(w*dpr),H=Math.round(h*dpr);
 if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#454b3e';ctx.fillRect(0,0,w,h);
 ctx.beginPath();for(const l of road.boundary.loops)path(l.points,true);ctx.fillStyle='#414449';ctx.fill('evenodd');
 ctx.fillStyle='#aaa49a';for(const c of road.dressing.curbs){ctx.beginPath();path(c.outer,true);path(c.inner,true);ctx.fill('evenodd')}
 ctx.strokeStyle='#ad9673';ctx.lineWidth=road.dressing.markWidth*scale;ctx.beginPath();for(const m of road.dressing.markings)path([m.a,m.b]);ctx.stroke();
 if($('routes').checked&&nav){
  for(const e of enemies.slice(0,12)){const f=nav.recordFor(e)?.follower;if(!f)continue;ctx.beginPath();path([e,...f.points.slice(f.cursor)]);ctx.strokeStyle=nav.recordFor(e)?.objective?.kind==='interception'?'#9de6ff':'#e5c375';ctx.lineWidth=1.5;ctx.stroke()}
 }
 for(const e of enemies){const [x,y]=screen(e);if(x<-20||x>w+20||y<-20||y>h+20)continue;ctx.save();ctx.translate(x,y);const [fx,fy]=screen({x:e.x+Math.sin(e.visualYaw??e.yaw),z:e.z+Math.cos(e.visualYaw??e.yaw)});ctx.rotate(Math.atan2(fy-y,fx-x)-Math.PI/2);const k=e.size*scale;for(const q of partsFor(e.kind)){ctx.fillStyle=hex(q.role==='paint'?enemyColor(e):q.role==='glass'?0x7596a0:q.role==='rubber'?0x222725:0x555158);ctx.fillRect((-q.x-q.w/2)*k,(q.z-q.l/2)*k,q.w*k,q.l*k)}ctx.restore()}
 if($('routes').checked&&nav?.debug){
  const {fields,window}=nav.debug(),f=fields.get(Number($('flow-radius').value))||fields.values().next().value;
  if(f&&window){const g=f.layer.grid;ctx.lineWidth=1;ctx.beginPath();
   for(let i=0;i<window.count;i++){const j=window.globalIndex(i),point=g.center(j),[x,y]=screen(point);if(x<0||x>w||y<0||y>h)continue;
    const d=f.direction(j);if(d){ctx.moveTo(x,y);const end=screen({x:point.x+d.x*g.cellSize*.7,z:point.z+d.z*g.cellSize*.7});ctx.lineTo(...end)}
   }ctx.strokeStyle='#83c6a0';ctx.stroke();
   for(let i=0;i<window.count;i++){const j=window.globalIndex(i);if(f.status(j)!=='destination')continue;const [x,y]=screen(g.center(j));ctx.fillStyle='#9de6ff';ctx.fillRect(x-3,y-3,6,6)}
  }
 }
 const [x,y]=screen(p);ctx.save();ctx.translate(x,y);
 const [fx,fy]=screen({x:p.x+Math.sin(p.yaw),z:p.z+Math.cos(p.yaw)});ctx.rotate(Math.atan2(fy-y,fx-x)-Math.PI/2);
 const k=p.size*scale;for(const q of parts(vehicle.id).sort((a,b)=>a.y-b.y)){ctx.fillStyle=hex(color(q));ctx.fillRect((-q.x-q.w/2)*k,(q.z-q.l/2)*k,q.w*k,q.l*k)}
 ctx.restore();
 if($('footprint').checked){ctx.beginPath();ctx.arc(x,y,vehicleClearance(p)*scale,0,Math.PI*2);ctx.strokeStyle='#f2b56b';ctx.lineWidth=1.5;ctx.stroke()}
 if(state.boosting){ctx.beginPath();ctx.arc(x,y,vehicleClearance(p)*scale+3,0,Math.PI*2);ctx.strokeStyle='#9de6ff';ctx.lineWidth=2;ctx.stroke()}
}
function disposeGroup(g){if(!g)return;g.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});g.removeFromParent()}
function init3(){
 if(renderer)return;
 renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));host.append(renderer.domElement);scene=new T.Scene();scene.background=new T.Color(0x454b3e);camera=new T.PerspectiveCamera(45,1,.1,5000);
 scene.add(new T.HemisphereLight(0xffffff,0x555044,2));const sun=new T.DirectionalLight(0xffe5c8,2);sun.position.set(-150,400,180);scene.add(sun);
 texture=new T.DataTexture(asphaltPixels().data,128,128);texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.magFilter=texture.minFilter=T.LinearFilter;texture.needsUpdate=true;buildWorld();buildCar();enemyMesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color:0xffffff}),362);enemyMesh.count=0;enemyMesh.frustumCulled=false;scene.add(enemyMesh);routeLines=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xe5c375}));routeLines.frustumCulled=false;scene.add(routeLines);
}
function buildWorld(){
 disposeGroup(world);world=new T.Group();scene.add(world);
 const b=road.meshBuffers(),g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(b.positions,3));g.setAttribute('normal',new T.BufferAttribute(b.normals,3));g.setAttribute('uv',new T.BufferAttribute(b.uvs,2));g.setIndex(new T.BufferAttribute(b.indices,1));
 world.add(new T.Mesh(g,new T.MeshStandardMaterial({color:0x414449,map:texture,roughness:1})));
 const verts=[];function quad(a,b,c,d,y){for(const p of [a,b,c,a,c,d])verts.push(p.x,y,p.z)}
 function mesh(color){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.computeVertexNormals();world.add(new T.Mesh(g,new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:1})));verts.length=0}
 for(const c of road.dressing.curbs)for(let i=0;i<c.inner.length;i++){const j=(i+1)%c.inner.length;quad(c.inner[i],c.inner[j],c.outer[j],c.outer[i],.18)}mesh(0xaaa49a);
 for(const m of road.dressing.markings){const dx=m.b.x-m.a.x,dz=m.b.z-m.a.z,l=Math.hypot(dx,dz),x=-dz/l*m.width/2,z=dx/l*m.width/2;quad({x:m.a.x+x,z:m.a.z+z},{x:m.b.x+x,z:m.b.z+z},{x:m.b.x-x,z:m.b.z-z},{x:m.a.x-x,z:m.a.z-z},.08)}mesh(0xad9673);
}
function buildCar(){
 disposeGroup(car);car=new T.Group();scene.add(car);
 for(const q of parts(vehicle.id)){const m=new T.Mesh(new T.BoxGeometry(q.w,q.h,q.l),new T.MeshStandardMaterial({color:color(q)}));m.position.set(q.x,q.y,q.z);car.add(m)}
 car.scale.setScalar(p.size);
 const r=vehicleClearance(p)/p.size,pts=Array.from({length:64},(_,i)=>new T.Vector3(Math.cos(i*Math.PI/32)*r,.12,Math.sin(i*Math.PI/32)*r));foot=new T.LineLoop(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0xf2b56b}));car.add(foot);
}
function draw3(){
 const size=renderer.getSize(new T.Vector2());if(size.x!==w||size.y!==h)renderer.setSize(w,h,false);
 camera.aspect=w/h;camera.updateProjectionMatrix();const pose=roadCameraPose(view());camera.position.set(pose.position.x,pose.position.y,pose.position.z);camera.lookAt(pose.target.x,pose.target.y,pose.target.z);camera.updateMatrixWorld();car.position.set(p.x,0,p.z);car.rotation.y=p.yaw;foot.visible=$('footprint').checked;drawEnemies3();renderer.render(scene,camera)
}
const enemyTransform=new T.Object3D(),enemyTint=new T.Color();
function drawEnemies3(){
 const o=enemyTransform,c=enemyTint;enemyMesh.count=enemies.length;
 for(let i=0;i<enemies.length;i++){const e=enemies[i],r=e.renderClearance??(e.renderClearance=vehicleClearance(e));o.position.set(e.x,.45*e.size,e.z);o.rotation.set(0,e.visualYaw??e.yaw,0);o.scale.set(r*.8,e.size,r*1.5);o.updateMatrix();enemyMesh.setMatrixAt(i,o.matrix);enemyMesh.setColorAt(i,c.setHex(enemyColor(e)))}
 enemyMesh.instanceMatrix.needsUpdate=true;if(enemyMesh.instanceColor)enemyMesh.instanceColor.needsUpdate=true;
 routeLines.visible=$('routes').checked;
 if(!routeLines.visible||!nav){routeLines.geometry.setDrawRange(0,0);return}
 let required=0;
 for(let i=0;i<Math.min(12,enemies.length);i++){const f=nav.recordFor(enemies[i])?.follower;if(f)required+=Math.max(0,f.points.length-f.cursor)*6}
 let attr=routeLines.geometry.getAttribute('position');
 if(!attr||attr.array.length<required){
  routeLines.geometry.dispose();routeLines.geometry=new T.BufferGeometry();
  attr=new T.BufferAttribute(new Float32Array(3*Math.ceil(Math.max(256,2**Math.ceil(Math.log2(Math.max(1,required))))/3)),3);attr.setUsage(T.DynamicDrawUsage);routeLines.geometry.setAttribute('position',attr);
 }
 const verts=attr.array;let n=0;
 for(let i=0;i<Math.min(12,enemies.length);i++){const e=enemies[i],f=nav.recordFor(e)?.follower;if(!f)continue;let a=e;for(let j=f.cursor;j<f.points.length;j++){const b=f.points[j];verts[n++]=a.x;verts[n++]=.3;verts[n++]=a.z;verts[n++]=b.x;verts[n++]=.3;verts[n++]=b.z;a=b}}
 attr.needsUpdate=true;routeLines.geometry.setDrawRange(0,n/3);
}
function pick(x,y){
 const rect=host.getBoundingClientRect();x-=rect.left;y-=rect.top;
 if(mode==='2d')return roadCameraPick(view(),x,y,w,h,scale);
 const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(x/w*2-1,1-y/h*2),camera);const q=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3());return q?{x:q.x,z:q.z}:null
}
function input(){const k=new Set([...keys,...touch.values()]);let i=keyboardIntent(k);if(i.x||i.y){target=null;held=null}else{if(held)target=pick(...held);if(target){i=roadCameraIntent(cam,p,target);if(!i.x&&!i.y)target=null}}return {...i,boost:keys.has('shift')||boostHeld}}
function tick(dt){const i=input(),x=p.x,z=p.z,contact=driveOnRoad(p,i,dt,12*(1+(vehicle.bonus?.speed||0))*boost(state,i,dt),road,{angle:cam.angle});if(contact.blocked)contacts++;distance+=Math.hypot(p.x-x,p.z-z);updateRoadCamera(cam,p,dt,{distance:cameraDistance(p.velocity)});if(nav){navTime+=dt;const start=performance.now(),selected=$('enemy-role').value;if(gameplayMode()&&navTime>=nextPopulationCheck){nextPopulationCheck=navTime+.25;const v=roadSpawnView(cam,Math.max(1,host.clientWidth),Math.max(1,host.clientHeight),mode);recycled+=recycleRoadEnemies(road,spawnPoints,v,p,enemies,navTime,{marginFor:vehicleClearance,budget:4,onRecycle:e=>{nav.forget(e);e.visualYaw=e.yaw}}).moved;fillGameplayPopulation(4)}navResult=nav.update(enemies,p,navTime,dt,{role:e=>selected==='mixed'?(e.kind==='interceptor'?'interception':'pursuit'):selected});navMs=performance.now()-start;const simulation=$('simulation').value;for(const e of enemies)e.visualYaw=simulation==='flow'?smoothFlowVisualYaw(e.visualYaw,e.yaw,dt,e.velocity):simulation==='optimized'&&['car','bike','truck'].includes(e.kind)?smoothEnemyVisualYaw(e.visualYaw,e.yaw,dt):e.yaw}}
function frame(now){try{acc+=Math.min(.1,Math.max(0,(now-last)/1000));last=now;frameMs=frameMs?frameMs*.9+Math.min(1000,Math.max(0,now-(frame.previous||now)))*.1:16.67;frame.previous=now;stepsThisFrame=0;const simStart=performance.now();while(acc>=1/60&&stepsThisFrame<3){tick(1/60);acc-=1/60;stepsThisFrame++;if(performance.now()-simStart>=8)break}if(acc>=1/60){const excess=acc-acc%(1/60);droppedTime+=excess;acc-=excess}dimensions();renderView=view();const renderStart=performance.now();if(mode==='2d')draw2();else draw3();renderMs=performance.now()-renderStart;renderView=null;$('nitro').value=state.nitro;$('status').textContent='Speed: '+p.velocity.toFixed(1)+' units/s | Distance: '+distance.toFixed(1)+' | Contact frames: '+contacts+' | Clearance: '+vehicleClearance(p).toFixed(2)+' | '+(road.contains(p,vehicleClearance(p))?'On road':'INVALID POSITION');$('nav-status').textContent=navResult&&nav?.debug?'Enemies: '+enemies.length+'/'+requestedPopulation+' | Recycled: '+recycled+' | Direct/Field/Graph/Waiting: '+[navResult.direct,navResult.local,navResult.fallback,navResult.waiting].join('/')+' | Intercept: '+navResult.intercept+' | Cells: '+nav.stats().activeCells+' | Overlaps: '+navResult.traffic.overlaps+' | Separation: '+nav.stats().separationHz+' Hz / '+nav.stats().separationMs.toFixed(2)+' ms | Density cells: '+nav.stats().densityCells+' | Fields: '+nav.stats().fieldCount+' | Rebuilds: '+nav.stats().builds+' | Build: '+(nav.stats().pending?'pending':'ready')+' | Last slice: '+nav.stats().sliceMs.toFixed(2)+' ms | Navigation: '+navMs.toFixed(2)+' ms/step | FPS: '+(1000/Math.max(1,frameMs)).toFixed(0)+' | Dropped sim: '+droppedTime.toFixed(2)+' s':navResult?'Enemies: '+enemies.length+'/'+requestedPopulation+' | Recycled: '+recycled+' | LOD: '+navResult.lodCounts.join('/')+' | Navigation: '+navMs.toFixed(2)+' ms/step | Queued: '+navResult.queued+' | Overlaps: '+navResult.traffic.overlaps+' | Plans: '+nav.stats().plans+' | Cache hits: '+nav.stats().fieldHits+' | FPS: '+(1000/Math.max(1,frameMs)).toFixed(0)+' | Render CPU: '+renderMs.toFixed(2)+' ms | Steps: '+stepsThisFrame+' | Dropped sim: '+droppedTime.toFixed(2)+' s':'';raf=requestAnimationFrame(frame)}catch(e){$('error').textContent=e.message}}
function setMode(next){try{if(next==='3d')init3();mode=next;canvas.hidden=next!=='2d';if(renderer)renderer.domElement.hidden=next!=='3d';$('flat').setAttribute('aria-pressed',String(next==='2d'));$('three').setAttribute('aria-pressed',String(next==='3d'));$('error').textContent=''}catch(e){$('error').textContent=e.message}}
$('deploy').onclick=deploy;$('clear-enemies').onclick=clearEnemies;$('deployment').onchange=()=>{if(nav)deploy()};$('simulation').onchange=$('flow-adaptive-traffic').onchange=$('flow-separation').onchange=$('flow-density').onchange=$('escape-pressure').onchange=$('close-approaches').onchange=$('branches').onchange=$('traffic').onchange=()=>{if(nav){nav.reset();nav=scheduler()}};$('enemy-role').onchange=()=>{if(nav)for(const e of enemies)nav.invalidate(e)};$('flat').onclick=()=>setMode('2d');$('three').onclick=()=>setMode('3d');$('map').onchange=load;$('vehicle').onchange=reset;$('reset').onclick=reset;$('spawn').onclick=()=>{spawnIndex=(spawnIndex+Math.max(1,Math.floor(starts.length/8)))%starts.length;reset()};
const controls=['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','shift'];
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(controls.includes(k)&&!['SELECT','INPUT','TEXTAREA'].includes(document.activeElement?.tagName)){e.preventDefault();keys.add(k)}});addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));addEventListener('blur',clearInput);document.addEventListener('visibilitychange',()=>{if(document.hidden)clearInput()});
host.addEventListener('pointerdown',e=>{if(e.button!==0)return;host.setPointerCapture(e.pointerId);held=[e.clientX,e.clientY];target=pick(...held)});host.addEventListener('pointermove',e=>{if(held)held=[e.clientX,e.clientY]});for(const n of ['pointerup','pointercancel','lostpointercapture'])host.addEventListener(n,()=>held=null);
for(const b of document.querySelectorAll('[data-key]')){b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);touch.set(e.pointerId,b.dataset.key)});for(const n of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,e=>touch.delete(e.pointerId))}
$('boost').addEventListener('pointerdown',e=>{e.preventDefault();$('boost').setPointerCapture(e.pointerId);boostHeld=true});for(const n of ['pointerup','pointercancel','lostpointercapture'])$('boost').addEventListener(n,()=>boostHeld=false);
addEventListener('pagehide',e=>{if(e.persisted)return;cancelAnimationFrame(raf);clearEnemies();disposeGroup(world);disposeGroup(car);disposeGroup(enemyMesh);disposeGroup(routeLines);texture?.dispose();renderer?.dispose();roadRuntimeCache.clear()});
load();last=performance.now();raf=requestAnimationFrame(frame);
