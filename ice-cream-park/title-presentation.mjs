// Private decorative canvas, never the campaign renderer.
import {createTitlePark,advanceTitlePark} from './title-park.mjs?v=4';
import {boardFor,pathAt,isPath,flavorOf,pathFlash} from './sim.mjs?v=20261209-replace1';
import {tileArt,cartArt2D,propArt2D,gateArt2D,coneArt,arrowArt} from './park-2d.mjs?v=visual8';
function mountFlat(canvas){
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('Title canvas unavailable');
 let g=createTitlePark(),frame=0,last=0,stopped=false;
 const flashes=new Map(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 for(let i=0;i<120;i++)g=advanceTitlePark(g,1/15);
 function draw(){
  const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;
  const d=Math.min(devicePixelRatio||1,2),w=Math.round(r.width*d),h=Math.round(r.height*d);
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
  ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,r.width,r.height);
  const b=boardFor(g),k=Math.min(r.width/(b.width+1.1),r.height/(b.height+1.3));
  const cx=b.minX+(b.width-1)/2,cz=b.minZ+(b.height-1)/2;
  ctx.save();ctx.translate(r.width/2-cx*k,r.height/2-cz*k);ctx.scale(k,k);
  ctx.save();ctx.shadowColor='#405e4b55';ctx.shadowBlur=.5*k;ctx.shadowOffsetY=.18*k;ctx.fillStyle='#8b6244';ctx.beginPath();ctx.roundRect(b.minX-.57,b.minZ-.57,b.width+.14,b.height+.24,.22);ctx.fill();ctx.restore();
  for(const t of b.tiles)tileArt(ctx,t.x,t.z,t.kind,isPath(t)?'#dfb37b':t.kind==='approach'?'#c8b08a':'#95bc68',t.id);
  for(const t of b.tiles)if(t.kind==='path'){const a=pathAt(t.s,b.routes[t.route]),q=pathAt(t.s+.5,b.routes[t.route]);arrowArt(ctx,t.x,t.z,q.x-a.x,q.z-a.z,.75,pathFlash(t,g.pulse,g.beatTime,g));}
  for(const p of g.customLevel.props||[])propArt2D(ctx,p.type,p.x,p.z);
  for(const t of b.tiles){const m=g.machines[t.id];if(m)cartArt2D(ctx,m.type,t.x,t.z,(flashes.get(m.uid)||0)>0);}
  for(const c of g.carriers){const p=pathAt(c.s,b.routes[c.route]);coneArt(ctx,p.x,p.z,c.stack,{flavor:flavorOf,scale:1.1,lift:reduced?0:Math.sin(g.beatTime*Math.PI)*.08});}
  for(const t of b.tiles)if(t.kind==='entrance'||t.kind==='exit'){const route=b.routes[t.route],p=pathAt(t.kind==='entrance'?0:route.length-.01,route);gateArt2D(ctx,t.x,t.z,p.dx,t.kind==='entrance',t.route);}
  ctx.restore();canvas.dataset.ready='true';
 }
 function tick(t){if(stopped)return;try{const dt=last?Math.min(.1,(t-last)/1000):0;last=t;if(!reduced&&!document.hidden){for(const [id,v] of flashes)if(v<=dt)flashes.delete(id);else flashes.set(id,v-dt);g=advanceTitlePark(g,dt);for(const e of g.events)if(e.kind==='process')flashes.set(e.uid,.18);}if(!document.hidden)draw();frame=requestAnimationFrame(tick);}catch(error){stopped=true;console.warn('Title presentation stopped',error);}}
 draw();frame=requestAnimationFrame(tick);
 return ()=>{stopped=true;cancelAnimationFrame(frame);delete canvas.dataset.ready;};
}

import * as T from 'three';
import {createFountainArt} from './fountain-art.mjs?v=1';
import {detailTerrainMaterial} from './terrain-surfaces.mjs?v=1';
import {animateVegetation,VEGETATION_FINISH} from './vegetation-motion.mjs?v=1';
import {gateColor} from './path-visuals.mjs';
import {styleGateModel} from './terrain-models.mjs?v=visual8g';
import {ModelBank,styleModel,releaseModelNode} from './asset-models.mjs?v=visual8g';
import {stackTransition,scoopPose,carrierPose} from './cone-motion.mjs?v=2';
import {standPose} from './stand-motion.mjs?v=1';
import {TYPES,tilePulse,state,BEAT} from './sim.mjs?v=20261209-replace1';
function mount3D(canvas){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));renderer.setClearColor(0x000000,0);renderer.outputColorSpace=T.SRGBColorSpace;
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-10,10,7,-7,.1,100),root=new T.Group();scene.add(root);
 scene.add(new T.HemisphereLight(0xfff8ed,0x9aa478,1.05));const light=new T.DirectionalLight(0xffe6c5,2.35);light.position.set(-6,10,4);scene.add(light);const rimLight=new T.DirectionalLight(0xc4e8ff,.65);rimLight.position.set(5,6,-7);scene.add(rimLight);
 const bank=new ModelBank({onError:(key,error)=>console.warn('Title model fallback',key,error)});
 const owned=new Set(),materials=new Map(),surfaceMaterials=new Map(),fountainArt=createFountainArt();
 function surface(color,name){const key=name+':'+color;if(!surfaceMaterials.has(key)){const m=detailTerrainMaterial(mat(color),name);surfaceMaterials.set(key,m);owned.add(m);}return surfaceMaterials.get(key);}
 function mat(color){if(!materials.has(color)){const m=new T.MeshStandardMaterial({color,roughness:.82});materials.set(color,m);owned.add(m);}return materials.get(color);}
 const boxGeo=new T.BoxGeometry(1,1,1),sphereGeo=new T.SphereGeometry(1,12,8),coneGeo=new T.ConeGeometry(.24,.62,16),discGeo=new T.CylinderGeometry(1,1,1,20);[boxGeo,sphereGeo,coneGeo,discGeo].forEach(x=>owned.add(x));
 function mesh(parent,geo,color,x,y,z,sx=1,sy=1,sz=1){const m=new T.Mesh(geo,mat(color));m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m;}
 function box(parent,color,x,y,z,sx,sy,sz){return mesh(parent,boxGeo,color,x,y,z,sx,sy,sz);}
 function group(parent,x=0,y=0,z=0){const q=new T.Group();q.position.set(x,y,z);parent.add(q);return q;}
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=128;const shadowCtx=shadowCanvas.getContext('2d'),gradient=shadowCtx.createRadialGradient(64,64,3,64,64,62);gradient.addColorStop(0,'#fff');gradient.addColorStop(.24,'#ffffffed');gradient.addColorStop(.55,'#ffffff78');gradient.addColorStop(1,'#ffffff00');shadowCtx.fillStyle=gradient;shadowCtx.fillRect(0,0,128,128);const shadowTexture=new T.CanvasTexture(shadowCanvas),shadowGeo=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),shadowMat=new T.MeshBasicMaterial({color:0x4d3825,map:shadowTexture,transparent:true,opacity:.48,depthWrite:false});[shadowTexture,shadowGeo,shadowMat].forEach(x=>owned.add(x));
 function contact(parent,w=1,h=1){let o=parent.children.find(n=>n.userData.contactShadow);if(!o){o=new T.Mesh(shadowGeo,shadowMat);o.name='soft-contact-shadow';o.userData.contactShadow=true;o.position.y=.028;o.renderOrder=-1;o.raycast=()=>{};parent.add(o);}o.scale.set(w,1,h);return o;}
 function model(key,parent,fallback,opts){return bank.mount(key,parent,fallback,opts);}
 function disposeNode(o){const released=new Set();o.traverse(n=>releaseModelNode(n,released));o.removeFromParent();}
 let g=createTitlePark(),frame=0,last=0,stopped=false,clock=0;
 for(let i=0;i<120;i++)g=advanceTitlePark(g,1/15);
 const b=boardFor(g),flashes=new Map(),stands=new Map(),cones=new Map(),indicators=[],vegetation=[],fountains=[],reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const cx=b.minX+(b.width-1)/2,cz=b.minZ+(b.height-1)/2;
 box(root,0x916b49,cx,-.25,cz,b.width+.09,.38,b.height+.09).material=surface(0x916b49,'Base');box(root,0x795638,cx,-.405,cz,b.width+.16,.075,b.height+.16).material=surface(0x795638,'Skirt');
 const grass=[0x8db963,0x92bf68,0x89b35e,0x98c16c],dirt=[0xe3bb83,0xdab07a,0xe8c18c,0xdfb57e];
 for(const t of b.tiles){const p=isPath(t),base=p?dirt[(t.s||0)%4]:t.kind==='approach'?0xc4b7a1:grass[t.id%4];box(root,base,t.x,-.055,t.z,.976,.14,.976).material=surface(base,p||t.kind==='approach'?'Path':t.kind==='lawn'?'Lawn':'Grass');
  if(p){const arrow=group(root,t.x,.035,t.z),material=new T.MeshStandardMaterial({color:0xf7dfb2,emissive:0xfff5cb,emissiveIntensity:0,roughness:.8});owned.add(material);if(t.kind==='path'){const a=pathAt(t.s,b.routes[t.route]),q=pathAt(t.s+.5,b.routes[t.route]);arrow.rotation.y=Math.atan2(q.x-a.x,q.z-a.z);const left=box(arrow,0xf7dfb2,-.065,0,0,.045,.012,.23),right=box(arrow,0xf7dfb2,.065,0,0,.045,.012,.23);left.rotation.y=.65;right.rotation.y=-.65;left.material=right.material=material;}else{const marker=mesh(arrow,discGeo,0xf7dfb2,0,0,0,.27,.012,.27);marker.material=material;}indicators.push({tile:t,material});}
 }
 function propFallback(type){const p=new T.Group();if(type==='tree'||type==='shrub'){box(p,0x865a36,0,.25,0,.13,.5,.13);mesh(p,sphereGeo,0x5e9d57,0,.62,0,.34,.4,.34);}else if(type==='fountain'){mesh(p,discGeo,0xdac5a3,0,.12,0,.39,.24,.39);mesh(p,discGeo,0x70c8e8,0,.25,0,.32,.03,.32);}else{box(p,0xd6a06c,0,.15,0,.65,.3,.5);}return p;}
 for(const p of g.customLevel.props||[]){const q=group(root,p.x,0,p.z);contact(q,1.15,1.05);const slot=model('prop/'+p.type,q,()=>propFallback(p.type));if(VEGETATION_FINISH[p.type])vegetation.push({group:slot.group,type:p.type,seed:p.x*17+p.z*31});if(p.type==='fountain')slot.ready.then(ok=>{if(ok&&!stopped)fountains.push(fountainArt.mount(q,p.x*17+p.z*31));});}
 for(const t of b.tiles){const m=g.machines[t.id];if(m){const stand=group(root,t.x,0,t.z);contact(stand,1.12,.96);
  if(m.fixed)model('prop/fixturePlinth',stand,()=>{const q=new T.Group();box(q,0xb8ad98,0,.08,0,.9,.16,.9);return q;});
  const cart=group(stand,0,m.fixed?.15:0,0);
  const slot=model('cart/'+m.type,cart,()=>{const q=new T.Group();box(q,0xffecd2,0,.36,0,.62,.55,.62);box(q,TYPES[m.type].color,0,.72,0,.72,.15,.7);return q;},{mutable:true});stands.set(m.uid,slot);
  if(m.level===2){const mark=mesh(stand,discGeo,0xe8b84b,.32,.08,.32,.13,.12,.13);mark.rotation.y=Math.PI/4;}
 }}
 for(const t of b.tiles)if(t.kind==='entrance'||t.kind==='exit'){const route=b.routes[t.route],p=pathAt(t.kind==='entrance'?0:route.length-.01,route),q=group(root,t.x,0,t.z);q.rotation.y=Math.abs(p.dx)>0?Math.PI/2:0;contact(q,1.16,.63);model('gate/'+t.kind+'/1',q,()=>{const a=new T.Group();for(const x of [-.35,.35])box(a,0xffe4b7,x,.65,0,.13,1.3,.18);box(a,gateColor(t.route||0,t.kind),0,1.3,0,.85,.18,.22);return a;},{mutable:true,onAttach:o=>styleGateModel(o,t.kind,0,t.route||0,gateColor(t.route||0,t.kind))});}
 for(const l of b.logs){const t=b.tiles[l.tile],ground=group(root,t.x,0,t.z),q=group(ground,0,.05,0);contact(ground,1.02,.48);model('prop/fallenLog',q,()=>{const a=new T.Group();box(a,0x936140,0,.13,0,.8,.26,.22);return a;});}
 function sync(){
  for(const v of fountains)fountainArt.animate(v,clock,reduced);
  for(const v of vegetation)animateVegetation(v.group,v.type,clock,v.seed,reduced);
  for(const {tile,material} of indicators){const flash=pathFlash(tile,g.pulse,g.beatTime,g);material.color.setHex(0xf7dfb2).lerp(new T.Color(0xffffff),flash);material.emissiveIntensity=flash*1.25;}

  const live=new Set(g.carriers.map(c=>c.id));for(const [id,v] of cones)if(!live.has(id)){disposeNode(v.root);cones.delete(id);}
  for(const c of g.carriers){let v=cones.get(c.id);if(!v){const q=group(root),body=group(q),stack=group(body);contact(q,.72,.72);model('cone/'+c.type,body,()=>{const a=new T.Group();mesh(a,coneGeo,0xd9a361,0,.37,0).rotation.z=Math.PI;return a;});v={root:q,body,stack,sig:null};cones.set(c.id,v);}
   const p=pathAt(c.s,b.routes[c.route]);v.root.position.set(p.x,0,p.z);const pose=carrierPose(g.beatTime/BEAT,{reduced});v.body.position.y=pose.lift;v.body.scale.set(pose.x,pose.y,pose.z);
   const sig=c.stack.join(',');if(sig!==v.sig){v.transition=stackTransition(v.previousStack,c.stack);v.previousStack=c.stack.slice();v.changedAt=g.pulse+g.beatTime/BEAT;for(const child of [...v.stack.children])disposeNode(child);c.stack.forEach((k,i)=>{const type=flavorOf(k),q=group(v.stack,0,.79+i*.36-(type==='cherry'?.12:0),0);model('scoop/'+type,q,()=>{const a=new T.Group(),r=type==='cherry'?.10:.22;mesh(a,sphereGeo,TYPES[type]?.color||0xffd34e,0,0,0,r,r,r);return a;});});v.sig=sig;}
   const age=g.pulse+g.beatTime/BEAT-v.changedAt;for(const [i,layer] of v.stack.children.entries()){const type=flavorOf(c.stack[i]),q=scoopPose(v.transition,i,age,{cherry:type==='cherry',reduced});layer.position.y=.79+i*.36-(type==='cherry'?.12:0)+q.lift;layer.scale.set(q.x,q.y,q.z);}
  }
  for(const m of g.machines){if(!m)continue;const slot=stands.get(m.uid);if(!slot)continue;const ready=state(g,m)==='ready',timing=tilePulse(m.type,g.pulse,g.beatTime/BEAT),life=flashes.get(m.uid)||0;styleModel(slot,{blink:life});const pose=standPose({building:!ready,progress:ready?1:Math.max(0,Math.min(1,(g.pulse+g.beatTime/BEAT-m.begin)/(m.finish-m.begin))),charge:ready?timing.progress:0,flash:ready?timing.flash:0,actionLife:ready?life:0,upgrade:m.action==='upgrade',reduced});slot.group.scale.set(pose.x,pose.y,pose.z);}
 }
 // Fit a conservative park volume in camera space, including tall arches and stacked cones.
 const fitCorners=[];for(const x of [b.minX-.75,b.maxX+.75])for(const y of [-.5,3.2])for(const z of [b.minZ-.75,b.maxZ+.75])fitCorners.push(new T.Vector3(x,y,z));
 let previousW=0,previousH=0;
 function draw(){
  const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;
  const aspect=r.width/r.height,angle=.50+(reduced?0:Math.sin(clock*.12)*.055);
  camera.position.set(cx+Math.sin(angle)*18,17,cz+Math.cos(angle)*18);camera.lookAt(cx,.20,cz);camera.updateMatrixWorld(true);
  let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
  for(const corner of fitCorners){const p=corner.clone().applyMatrix4(camera.matrixWorldInverse);minX=Math.min(minX,p.x);maxX=Math.max(maxX,p.x);minY=Math.min(minY,p.y);maxY=Math.max(maxY,p.y);}
  const midX=(minX+maxX)/2,midY=(minY+maxY)/2,span=Math.max(maxY-minY,(maxX-minX)/aspect)*1.10;
  camera.left=midX-span*aspect/2;camera.right=midX+span*aspect/2;camera.top=midY+span/2;camera.bottom=midY-span/2;camera.updateProjectionMatrix();
  if(previousW!==r.width||previousH!==r.height){renderer.setSize(r.width,r.height,false);previousW=r.width;previousH=r.height;}
  renderer.render(scene,camera);canvas.dataset.ready='true';canvas.dataset.renderer='3d';
  canvas.dataset.fit=String(fitCorners.every(c=>{const p=c.clone().project(camera);return Math.abs(p.x)<=.94&&Math.abs(p.y)<=.94;}));
 }
 function tick(t){if(stopped)return;try{const dt=last?Math.min(.1,(t-last)/1000):0;last=t;if(!document.hidden){if(!reduced){clock+=dt;for(const [id,v] of flashes)if(v<=dt)flashes.delete(id);else flashes.set(id,v-dt);const next=advanceTitlePark(g,dt);if(next!==g){for(const v of cones.values())disposeNode(v.root);cones.clear();flashes.clear();}g=next;for(const e of g.events)if(e.kind==='process')flashes.set(e.uid,.18);}sync();draw();}frame=requestAnimationFrame(tick);}catch(error){console.warn('Title 3D presentation stopped',error);cleanup();}}
 function cleanup(){if(stopped)return;stopped=true;cancelAnimationFrame(frame);const released=new Set();root.traverse(n=>releaseModelNode(n,released));fountainArt.dispose();for(const x of owned)x.dispose();for(const entry of bank.cache.values())entry.promise.then(template=>{if(!template)return;const geometries=new Set(),mats=new Set(),textures=new Set();template.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material]){mats.add(m);for(const v of Object.values(m))if(v?.isTexture)textures.add(v);}});for(const x of [...geometries,...mats,...textures])x.dispose();});renderer.dispose();renderer.forceContextLoss();delete canvas.dataset.ready;delete canvas.dataset.renderer;}
 sync();draw();frame=requestAnimationFrame(tick);return cleanup;
}
export function mountTitlePresentation(canvas){
 // Use a new canvas on every mount, since WebGL contexts cannot become 2D contexts.
 let current=canvas.cloneNode(false);canvas.replaceWith(current);
 try{return mount3D(current);}catch(error){console.warn('Title 3D unavailable; using 2D',error);const fallback=current.cloneNode(false);current.replaceWith(fallback);fallback.dataset.renderer='2d';return mountFlat(fallback);}
}
