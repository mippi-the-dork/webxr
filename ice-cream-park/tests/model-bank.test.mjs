import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {readFileSync,existsSync} from 'node:fs';
registerHooks({resolve(s,c,next){return next(s==='three'?new URL('../vendor/three.module.js',import.meta.url).href:s,c)}});
const T=await import('three');
const {ModelBank,MODEL_FILES,modelMode,styleModel,releaseModelNode,visibleInTree,namedNode}=await import('../asset-models.mjs');
assert.equal(modelMode('?assets=procedural'),'imported');assert.equal(modelMode(''),'imported');
for(const [key,path] of Object.entries(MODEL_FILES)){
 const file=new URL('../assets/models/'+path,import.meta.url);assert.ok(existsSync(file),key);
 const bytes=readFileSync(file);assert.equal(bytes.toString('ascii',0,4),'glTF');assert.equal(bytes.readUInt32LE(4),2);assert.equal(bytes.readUInt32LE(8),bytes.length);
}
let calls=0,resolveLoad;const template=new T.Group(),mesh=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial({color:0xffaa00}));template.add(mesh);
const bank=new ModelBank({files:{a:'test.glb'},loader:{loadAsync:()=>{calls++;return new Promise(r=>resolveLoad=r)}}});
const p=new T.Group(),f1=new T.Group(),f2=new T.Group(),s1=bank.mount('a',p,f1,{mutable:true}),s2=bank.mount('a',p,f2,{mutable:true});assert.equal(f1.visible,true);await Promise.resolve();assert.equal(calls,1);
resolveLoad({scene:template});assert.equal(await s1.ready,true);assert.equal(await s2.ready,true);assert.equal(f1.visible,false);assert.equal(visibleInTree(f1),false);
const a=s1.imported.children[0],b=s2.imported.children[0];assert.equal(a.geometry,b.geometry);assert.ok(bank.sharedGeometry.has(a.geometry));assert.notEqual(a.material,b.material);assert.notEqual(a.material,mesh.material);
styleModel(s1,{building:true,progress:.5,blink:1});assert.equal(a.material.transparent,true);assert.equal(a.material.depthWrite,false);assert.equal(b.material.transparent,false);assert.equal(a.material.emissiveIntensity,.32);
styleModel(s1);assert.equal(a.material.transparent,false);assert.equal(a.material.depthWrite,true);assert.equal(a.material.color.getHex(),0xffaa00);
let disposed=0;a.material.addEventListener('dispose',()=>disposed++);s1.group.traverse(releaseModelNode);assert.equal(disposed,1);assert.equal(s1.active,false);assert.equal(bank.stats().loaded,1);
let missing=0;const fail=new ModelBank({files:{x:'bad.glb'},loader:{loadAsync:async()=>{throw Error('missing')}},onError:()=>missing++});const fx=new T.Group();const sx=fail.mount('x',p,fx);assert.equal(await sx.ready,false);assert.equal(fx.visible,true);assert.equal(fail.stats().fallback,1);await fail.load('x');assert.equal(missing,1);
let requested=0,materialized=0;const modelOnly=new ModelBank({mode:'procedural',files:{x:'ok.glb'},loader:{loadAsync:async()=>{requested++;return {scene:template};}}});
const lazy=modelOnly.mount('x',p,()=>{materialized++;return new T.Group();});assert.equal(lazy.group.userData.assetSource,'loading');assert.equal(await lazy.ready,true);assert.equal(requested,1);assert.equal(materialized,0);assert.equal(lazy.group.userData.assetSource,'imported');
const failed=fail.mount('x',p,()=>{materialized++;return new T.Group();});assert.equal(await failed.ready,false);assert.equal(materialized,1);assert.equal(failed.group.userData.assetSource,'fallback');
const pending=new ModelBank({files:{a:'test.glb'},loader:{loadAsync:async()=>({scene:template})}}),slot=pending.mount('a',p,new T.Group());releaseModelNode(slot.group);assert.equal(await slot.ready,false);assert.equal(slot.imported,null);
const bird=new T.Group();const wing=new T.Group();wing.name='Left_wing';bird.add(wing);assert.equal(namedNode(bird,'Left wing'),wing);
const ghost=bank.mount('a',p,new T.Group(),{ghost:true});assert.equal(await ghost.ready,true);assert.equal(ghost.imported.children[0].material.opacity,.35);assert.equal(ghost.imported.children[0].material.depthWrite,false);assert.equal(mesh.material.opacity,1);
console.log('Model registry, load deduplication, shared geometry, isolated materials, animation styling, emergency fallback only, imported mode, disposal and ghost variants passed ('+Object.keys(MODEL_FILES).length+' seeded GLBs).');
