// Decode each real GLB with the exact vendored browser loader. The Node canvas
// shim is only the image decoder; Three parses the GLB, scene and materials.
import assert from 'node:assert/strict';
import {registerHooks,createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
registerHooks({resolve(s,c,next){return next(s==='three'?new URL('../vendor/three.module.js',import.meta.url).href:s,c)}});
globalThis.self=globalThis;
if(!globalThis.ProgressEvent)globalThis.ProgressEvent=class extends Event{constructor(type,props){super(type);Object.assign(this,props);}};
const require=createRequire(import.meta.url);
const {loadImage}=require('@napi-rs/canvas');
globalThis.createImageBitmap=async blob=>loadImage(Buffer.from(await blob.arrayBuffer()));
const {GLTFLoader}=await import('../vendor/loaders/GLTFLoader.js');
const {MODEL_FILES,namedNode}=await import('../asset-models.mjs');
const {recolorGateGeometry}=await import('../park-art.mjs');
const {gateColor}=await import('../path-visuals.mjs');
const T=await import('../vendor/three.module.js');
const loader=new GLTFLoader();let triangles=0,textures=0;
for(const [key,file] of Object.entries(MODEL_FILES)){
 const buffer=readFileSync(new URL('../assets/models/'+file,import.meta.url));const scene=(await loader.parseAsync(buffer.buffer.slice(buffer.byteOffset,buffer.byteOffset+buffer.byteLength),'')).scene;
 let count=0;scene.traverse(o=>{if(o.isMesh){const p=o.geometry.attributes.position;assert.ok(p.count>0,key);assert.ok(p.array.every(Number.isFinite),key);count+=(o.geometry.index?.count||p.count)/3;for(const m of Array.isArray(o.material)?o.material:[o.material])if(m.map){assert.ok(m.map.image.width>0,key);textures++;}}});assert.ok(count>0,key);triangles+=count;
 if(key.startsWith('gate/')){
  const [,kind,n]=key.split('/');assert.ok(namedNode(scene,'Flag'),key);
  scene.traverse(o=>{if(!o.isMesh||!o.geometry.getAttribute('color'))return;
   const original=o.geometry.getAttribute('color'),before=original.array.slice();
   for(const route of [0,1]){const g=recolorGateGeometry(o.geometry,kind,+n-1,route),attr=g.getAttribute('color'),target=new T.Color(gateColor(route,kind));let found=0;
    for(let i=0;i<attr.count;i++)if(Math.abs(attr.getX(i)-target.r)<.0001&&Math.abs(attr.getY(i)-target.g)<.0001&&Math.abs(attr.getZ(i)-target.b)<.0001)found++;
    assert.ok(found>0,key+' recolor '+route);assert.deepEqual(original.array,before);if(g!==o.geometry)g.dispose();
   }
  });
 }
 if(key==='prop/bird')for(const n of ['Left wing','Right wing'])assert.ok(namedNode(scene,n),n);
}
console.log('Decoded '+Object.keys(MODEL_FILES).length+' real GLBs through Three r180; '+triangles+' triangles, '+textures+' textured mesh references; all animated node names present.');
