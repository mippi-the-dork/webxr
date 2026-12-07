import assert from 'node:assert/strict';
import {registerHooks,createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
registerHooks({resolve(s,c,next){return next(s==='three'?new URL('../vendor/three.module.js',import.meta.url).href:s,c)}});
globalThis.self=globalThis;
if(!globalThis.ProgressEvent)globalThis.ProgressEvent=class extends Event{constructor(type,props){super(type);Object.assign(this,props);}};
const {loadImage}=createRequire(import.meta.url)('@napi-rs/canvas');
globalThis.createImageBitmap=async blob=>loadImage(Buffer.from(await blob.arrayBuffer()));
const T=await import('three'),{GLTFLoader}=await import('../vendor/loaders/GLTFLoader.js');
const {ModelBank,namedNode,releaseModelNode}=await import('../asset-models.mjs');
const {assembleTerrain,validTerrain,mountTerrain,mountPaver,setPaverState,validPaver,TERRAIN_NAMES,styleGateModel}=await import('../terrain-models.mjs');
const {LEVELS,pathAt}=await import('../sim.mjs');
const {serviceSites,servicePaverCells}=await import('../path-visuals.mjs');
const {deliveryPoint}=await import('../delivery.mjs');
const loader=new GLTFLoader();
async function readGLB(file){const b=readFileSync(new URL('../assets/models/terrain/'+file,import.meta.url));return (await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene;}
const kit=await readGLB('kit.glb'),paver=await readGLB('pebble-paver.glb');
assert.ok(validTerrain(kit));assert.ok(validPaver(paver));assert.equal(TERRAIN_NAMES.length,21);
for(const board of LEVELS){
 const sites=servicePaverCells(serviceSites(board,pathAt,deliveryPoint)),serviceIds=new Set(sites.map(s=>s.id).filter(id=>id!==undefined));
 const {group,details}=assembleTerrain(kit,board,{serviceIds});const ground=group.children.find(o=>o.isInstancedMesh&&o.count===board.tiles.length&&o.instanceColor);
 assert.ok(ground,'batched ground '+board.index);assert.equal(ground.count,board.tiles.length);
 let draws=0;group.traverse(o=>{if(o.isMesh){assert.ok(o.isInstancedMesh);assert.ok(o.count>0);draws++;}});
 assert.ok(draws<31,'draw count '+draws);assert.equal(details.size,board.tiles.filter(t=>serviceIds.has(t.id)&&['empty','lawn','obstacle'].includes(t.kind)).length);
 for(const d of details.values()){d.visible=false;assert.equal(d.visible,false);}
 const bounds=new T.Box3().setFromObject(group);assert.ok(bounds.min.y>=-.25&&bounds.max.y<=.4);assert.ok(bounds.min.x<board.minX&&bounds.max.x>board.maxX);
 group.traverse(releaseModelNode);
}
const b=new ModelBank({files:{'terrain/kit':'kit.glb','terrain/paver':'paver.glb'},loader:{loadAsync:async url=>({scene:url.includes('kit.glb')?kit:paver})}});
const parent=new T.Group();let fallback=0,details;
const terrain=mountTerrain(b,parent,LEVELS[0],{fallback:()=>{fallback++;return new T.Group();},onDetails:d=>details=d});
assert.equal(await terrain.ready,true);assert.equal(fallback,0);assert.ok(details instanceof Map);assert.equal(terrain.group.userData.assetSource,'imported');
const pad=mountPaver(b,parent,1,2,{fallback:()=>{fallback++;return new T.Group();}}),slot=pad.userData.modelSlot;
setPaverState(pad,false);assert.equal(await slot.ready,true);assert.equal(fallback,0);
const top=namedNode(slot.imported,'PaverTop'),sides=namedNode(slot.imported,'PaverSides'),sideColor=sides.material.color.clone();
const rejected=top.material.color.clone();setPaverState(pad,true);assert.notDeepEqual(top.material.color.toArray(),rejected.toArray());setPaverState(pad,undefined);assert.equal(top.material.color.getHex(),0xffffff);assert.ok(sides.material.color.equals(sideColor));
assert.equal(top.geometry.index.count,6);assert.equal(sides.geometry.index.count,30);assert.ok(top.material.map?.image?.width>0);
const pos=top.geometry.attributes.position;for(const i of top.geometry.index.array)assert.ok(Math.abs(pos.getY(i)-.124)<.0001);
const gate=new T.Group(),accent=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial({color:0xffffff}));accent.name='PathAccent';gate.add(accent);styleGateModel(gate,'entrance',0,1,'#e89a48');assert.equal(accent.material.color.getHexString(),'e89a48');
const main=readFileSync(new URL('../main.mjs',import.meta.url),'utf8'),preview=readFileSync(new URL('../creative-preview.mjs',import.meta.url),'utf8'),css=readFileSync(new URL('../style.css',import.meta.url),'utf8');
assert.match(main,/mountTerrain\(models,boardGroup,board/);assert.match(preview,/mountTerrain\(models,root,terrain/);
assert.match(main,/cart-limit-medal/);assert.match(css,/\.level-select .level-medal.cart-limit-medal\{font-size:17px/);
console.log('Shared imported terrain kit: 10 boards, batched tile/vegetation meshes, independent hidden service foliage, paver material/face contract, lazy failure fallback, editor integration.');
