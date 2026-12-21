import * as T from '../ice-cream-park/vendor/three.module.js';
import {chassis, parts} from './chassis.mjs';
import {bodyKit} from './combat-body.mjs';
import {vehicles} from './profile.mjs';
import {allWeapons} from './weapon-data.mjs';
import {weaponMounts} from './weapon-art.mjs';

// ---------- role -> color map ----------
const roleColors={
  paint:null,
  glass:0x7596a0,
  rubber:0x222725,
  steel:0x777078,
  engine:0x39363c,
  ram:0x666168,
  pipe:0x8c7970,
  vent:0x221f26,
  core:0xb85b42,
};

function colorFromHex(n){return new T.Color(n);}

// ---------- Three.js setup ----------
const host=document.getElementById('viewport');
const canvas=document.getElementById('canvas3d');
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5));
renderer.setSize(host.clientWidth,host.clientHeight);
renderer.setClearColor(0x000000,0);

const scene=new T.Scene();
scene.background=new T.Color(0x222222); // visible bg for debugging

const ambient=new T.HemisphereLight(0xc4d2e3,0x69534a,1.4);
scene.add(ambient);
const sun=new T.DirectionalLight(0xffffff,1.2);
sun.position.set(30,50,20);
scene.add(sun);
const fill=new T.DirectionalLight(0xa5b8d2,0.7);
fill.position.set(-30,20,-25);
scene.add(fill);

const camera=new T.PerspectiveCamera(45,1,.1,200);
camera.aspect=host.clientWidth/host.clientHeight;
camera.updateProjectionMatrix();

// ---------- camera state ----------
let theta=0, phi=Math.PI/3.2, radius=9;
const target=new T.Vector3(0,1.1,0);
let isDragging=false, isPanning=false;
let lastX=0, lastY=0;

function updateCamera(){
  const x=target.x+radius*Math.sin(phi)*Math.cos(theta);
  const y=target.y+radius*Math.cos(phi);
  const z=target.z+radius*Math.sin(phi)*Math.sin(theta);
  camera.position.set(x,y,z);
  camera.lookAt(target);
  camera.updateMatrixWorld();
}

function pan(dx,dy){
  const camDir=new T.Vector3();
  camera.getWorldDirection(camDir);
  const up=new T.Vector3(0,1,0);
  const right=new T.Vector3().crossVectors(camDir,up).normalize();
  const worldUp=new T.Vector3().crossVectors(right,camDir).normalize();
  const move=right.clone().multiplyScalar(-dx*0.01).add(worldUp.clone().multiplyScalar(dy*0.01));
  target.add(move);
}

// ---------- build vehicle ----------
let vehicleGroup=null, weaponGroup=null;

function buildVehicle(v){
  try {
    if(vehicleGroup){
      scene.remove(vehicleGroup);
      vehicleGroup.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});
      vehicleGroup=null;
    }
    if(weaponGroup){
      scene.remove(weaponGroup);
      weaponGroup.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});
      weaponGroup=null;
    }

    vehicleGroup=new T.Group();
    scene.add(vehicleGroup);

    const c=chassis(v.id);
    const paint=colorFromHex(v.color);
    const matPaint=new T.MeshStandardMaterial({color:paint,roughness:.45,metalness:.35,clearcoat:.3,clearcoatRoughness:.4});
    const matGlass=new T.MeshStandardMaterial({color:roleColors.glass,roughness:.1,metalness:.05});
    const matRubber=new T.MeshStandardMaterial({color:roleColors.rubber,roughness:.9,metalness:.1});
    const matKit=new T.MeshStandardMaterial({color:0x777078,roughness:.6,metalness:.4});

    const box=new T.BoxGeometry(1,1,1);
    const partsList=parts(v.id).concat(bodyKit(c));
    console.log('partsList count:',partsList.length,'for',v.id);

    for(const p of partsList){
      const mat=(p.role==='paint'?matPaint:p.role==='glass'?matGlass:p.role==='rubber'?matRubber:matKit);
      const m=new T.Mesh(box,mat);
      m.scale.set(p.w,p.h,p.l);
      m.position.set(p.x,p.y,p.z);
      vehicleGroup.add(m);
    }

    // center the group on its bounds
    const bbox=new T.Box3().setFromObject(vehicleGroup);
    const center=bbox.getCenter(new T.Vector3());
    vehicleGroup.position.x=-center.x;
    vehicleGroup.position.z=-center.z;
    target.set(0,center.y+0.4,0);

    // ---------- add default weapon ----------
    weaponGroup=new T.Group();
    scene.add(weaponGroup);

    const wdef=allWeapons.find(w=>w.id===v.weapon);
    if(wdef){
      const mounts=weaponMounts([{id:v.weapon,rank:1,cooldown:0}],c);
      const wmat=new T.MeshStandardMaterial({color:0xffffff,roughness:.3,metalness:.7});
      let mountCount=0, partCount=0;
      for(const mount of mounts){
        for(const p of mount.parts){
          const m=new T.Mesh(box,wmat);
          const s=mount.scale||1;
          m.scale.set(p.w*s,p.h*s,p.l*s);
          m.position.set(mount.x+p.x*s,mount.y+p.y*s,mount.z+p.z*s);
          m.rotation.y=mount.yawOffset||0;
          weaponGroup.add(m);
          partCount++;
        }
        mountCount++;
      }
      console.log('weapon mounts:',mountCount,'parts:',partCount,'for',v.weapon);
      const wbbox=new T.Box3().setFromObject(weaponGroup);
      const wcenter=wbbox.getCenter(new T.Vector3());
      weaponGroup.position.x=-wcenter.x;
      weaponGroup.position.z=-wcenter.z;
    }

    // fit camera using manual union (compatible with older Three.js)
    const allBbox=new T.Box3().setFromObject(vehicleGroup);
    if(weaponGroup){
      const wbox=new T.Box3().setFromObject(weaponGroup);
      allBbox.union(wbox);
    }
    const allCenter=allBbox.getCenter(new T.Vector3());
    const size=allBbox.getSize(new T.Vector3());
    const maxDim=Math.max(size.x,size.y,size.z);
    console.log('DEBUG buildVehicle:',v.id,'bbox min:',allBbox.min.toArray(),'max:',allBbox.max.toArray(),'size:',size.toArray(),'maxDim:',maxDim,'radius:',maxDim*3.2);
    radius=maxDim*3.2;
    target.set(allCenter.x,allCenter.y+maxDim*0.25,allCenter.z);
    updateCamera();

    // debug: add a bright red test cube at origin
    const testGeo=new T.BoxGeometry(2,2,2);
    const testMat=new T.MeshBasicMaterial({color:0xff0000});
    const testCube=new T.Mesh(testGeo,testMat);
    testCube.position.set(0,0,0);
    scene.add(testCube);
    window.__testCube=testCube;

  } catch(e){
    console.error('buildVehicle error:',e);
    const err=document.getElementById('error');
    if(err)err.textContent='Error building vehicle: '+e.message;
  }
}

// ---------- input ----------
canvas.addEventListener('pointerdown',e=>{
  if(e.button===0){isDragging=true}
  else if(e.button===2){isPanning=true}
  lastX=e.clientX;lastY=e.clientY;
  canvas.setPointerCapture(e.pointerId);
});
window.addEventListener('pointermove',e=>{
  if(!isDragging&&!isPanning)return;
  const dx=e.clientX-lastX, dy=e.clientY-lastY;
  if(isDragging){
    theta-=dx*0.008;
    phi+=dy*0.008;
    phi=Math.max(.05,Math.min(Math.PI-.05,phi));
  }else if(isPanning){
    pan(dx,dy);
  }
  lastX=e.clientX;lastY=e.clientY;
  updateCamera();
});
window.addEventListener('pointerup',e=>{isDragging=false;isPanning=false;canvas.releasePointerCapture(e.pointerId)});
window.addEventListener('wheel',e=>{
  e.preventDefault();
  radius*=Math.pow(1.002,-e.deltaY);
  radius=Math.max(2.5,Math.min(25,radius));
  updateCamera();
},{passive:false});

// ---------- vehicle selector ----------
const sel=document.getElementById('vehicle');
for(const v of vehicles){
  const o=document.createElement('option');o.value=v.id;o.textContent=v.name;sel.append(o);
}
sel.onchange=()=>{buildVehicle(vehicles.find(v=>v.id===sel.value))};

// ---------- controls ----------
document.getElementById('reset-cam').onclick=()=>{
  theta=0; phi=Math.PI/3.2; radius=9; updateCamera();
};

document.getElementById('export-png').onclick=()=>{
  const link=document.createElement('a');
  link.download=`wreckoning-${sel.value}.png`;
  link.href=renderer.domElement.toDataURL('image/png');
  link.click();
};

// ---------- render loop ----------
function frame(){
  renderer.render(scene,camera);
  requestAnimationFrame(frame);
}

window.addEventListener('resize',()=>{
  renderer.setSize(host.clientWidth,host.clientHeight);
  camera.aspect=host.clientWidth/host.clientHeight;
  camera.updateProjectionMatrix();
});

buildVehicle(vehicles.find(v=>v.id===sel.value));
const status=document.getElementById('status');
status.textContent='Vehicles: '+vehicles.length+' | First: '+sel.value;
console.log('scene children:',scene.children.length,'vehicleGroup:',!!vehicleGroup,'weaponGroup:',!!weaponGroup);
console.log('canvas size:',host.clientWidth,'x',host.clientHeight,'renderer size:',renderer.domElement.width,'x',renderer.domElement.height);
frame();
