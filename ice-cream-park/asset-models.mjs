// Rendering-only, lazy GLB catalog. Gameplay coordinates are not read from models.
import * as T from 'three';
import {GLTFLoader} from './vendor/loaders/GLTFLoader.js';
import {TERRAIN_OVERRIDES} from './asset-overrides.mjs?v=20261208-25';
export const MODEL_REVISION='20261208-25';
const flavors=['mango','blackberry','apple','strawberry','blueberry','tangerine','cherry','reclaim'];
export const MODEL_FILES=Object.freeze({...Object.fromEntries([
 ...flavors.map(t=>['cart/'+t,'carts/'+(t==='reclaim'?'unscooper':t)+'.glb']),
 ...['tree','statue','picnic','fountain','fallenLog','fixturePlinth','bird','shrub','flowers','tallgrass'].map(t=>['prop/'+t,'props/'+({fallenLog:'fallenlog',fixturePlinth:'fixture-plinth'}[t]||t)+'.glb']),
 ...['entrance','exit'].flatMap(t=>[1,2,3].map(n=>['gate/'+t+'/'+n,'props/'+t+'-arch-'+n+'.glb'])),
 ...['standard','express','cluster','preloaded'].map(t=>['cone/'+t,'cones/'+t+'.glb']),
 ...flavors.filter(t=>t!=='reclaim').map(t=>['scoop/'+t,'cones/scoops/'+t+'.glb']),
 ['terrain/kit','terrain/kit.glb'],['terrain/paver','terrain/pebble-paver.glb'],
]),...TERRAIN_OVERRIDES});
export function modelMode(){return 'imported';}
// Cart finish is applied per authored mesh role, not by flavor color.
// Existing fruit silhouettes, awning patterns and gameplay flashes remain authoritative.
export const CART_FINISH=Object.freeze({
 cabinet:Object.freeze({roughness:.77,metalness:0}),
 flavor:Object.freeze({roughness:.57,metalness:.04}),
 signage:Object.freeze({roughness:.61,metalness:0}),
 crest:Object.freeze({roughness:.55,metalness:0})
});
export function cartFinishRole(name=''){
 const label=name.toLowerCase().replaceAll('_',' ');
 if(label.includes('cabinet'))return 'cabinet';
 if(label.includes('flavor awning'))return 'flavor';
 if(label.includes('fruit signage'))return 'signage';
 if(label.includes('roof crest'))return 'crest';
 return null;
}
export function applyCartFinish(material,role){
 const spec=CART_FINISH[role];if(!spec||!material.isMeshStandardMaterial)return material;
 if(!material.roughnessMap)material.roughness=spec.roughness;
 if(!material.metalnessMap)material.metalness=spec.metalness;
 return material;
}



// Preserve the authored albedo and UVs: the original waffle and ice cream
// textures provide the height signal, without a second texture or extra meshes.
export const CARRIER_FINISH=Object.freeze({
 waffle:Object.freeze({roughness:.91,bumpScale:.018}),
 rim:Object.freeze({roughness:.55,bumpScale:0}),
 scoop:Object.freeze({roughness:.83,bumpScale:.009}),
 cherry:Object.freeze({roughness:.32,bumpScale:0}),
 stem:Object.freeze({roughness:.79,bumpScale:0})
});
export function carrierFinishRole(key,name=''){
 const label=name.toLowerCase().replaceAll('_',' ');
 if(key.startsWith('cone/'))return label.includes('waffle cone')?'waffle':label.includes('rim band')?'rim':null;
 if(key==='scoop/cherry')return label.includes('stem')?'stem':label==='cherry'?'cherry':null;
 if(key.startsWith('scoop/')&&label===key.slice(6))return 'scoop';
 return null;
}
export function applyCarrierFinish(material,role){
 const spec=CARRIER_FINISH[role];if(!spec||!material.isMeshStandardMaterial)return material;
 if(!material.roughnessMap)material.roughness=spec.roughness;
 if(!material.metalnessMap)material.metalness=0;
 // Existing authored normal/height maps have priority. Do not change the shared texture.
 if(spec.bumpScale&&material.map&&!material.bumpMap&&!material.normalMap){
  material.bumpMap=material.map;material.bumpScale=spec.bumpScale;
 }
 return material;
}

export function polishCartSignage(root,type){
 // The authored signage mesh includes both side badges and the rooftop fruit.
 // Scale only the upper vertices, preserving side badges and the cart footprint.
 const node=namedNode(root,'Fruit signage and details');
 if(!node?.isMesh||type==='cherry'||type==='reclaim')return false;
 const original=node.geometry,position=original?.getAttribute('position');
 if(!position||position.count===0)return false;
 const geometry=original.clone(),p=geometry.getAttribute('position');
 for(let i=0;i<p.count;i++){const y=p.getY(i);if(y<=1.29)continue;
  const blend=Math.min(1,(y-1.29)/.08);
  p.setX(i,p.getX(i)*(1+.10*blend));p.setZ(i,p.getZ(i)*(1+.10*blend));
  p.setY(i,1.29+(y-1.29)*(1+.12*blend));
 }
 p.needsUpdate=true;geometry.computeBoundingBox();geometry.computeBoundingSphere();
 node.geometry=geometry;node.userData.parkOwnedGeometry=true;return true;
}

export class ModelBank {
 constructor({files=MODEL_FILES,base=new URL('./assets/models/',import.meta.url),loader=new GLTFLoader(),revision=MODEL_REVISION,onError=()=>{}}={}){
  this.mode='imported';this.files=files;this.base=base;this.loader=loader;this.revision=revision;this.onError=onError;this.cache=new Map();this.sharedGeometry=new WeakSet();
 }
 url(key){const file=this.files[key];if(!file)return null;const u=new URL(file,this.base);u.searchParams.set('v',this.revision);return u.href;}
 load(key){
  if(!this.files[key])return Promise.resolve(null);
  if(this.cache.has(key))return this.cache.get(key).promise;
  const entry={status:'loading',promise:null};this.cache.set(key,entry);
  entry.promise=Promise.resolve().then(()=>this.loader.loadAsync(this.url(key))).then(gltf=>{
   const scene=gltf.scene;let meshes=0;
   if(key.startsWith('cone/')||key.startsWith('scoop/'))scene?.traverse(o=>{if(!o.isMesh)return;const role=carrierFinishRole(key,o.name);if(!role)return;for(const m of Array.isArray(o.material)?o.material:[o.material])applyCarrierFinish(m,role);});scene?.traverse(o=>{if(o.isMesh&&o.geometry?.attributes.position){meshes++;this.sharedGeometry.add(o.geometry);}});
   if(!meshes)throw Error('GLB contains no mesh');entry.status='loaded';return scene;
  }).catch(err=>{entry.status='fallback';this.onError(key,err);return null;});return entry.promise;
 }
 stats(){const counts={loaded:0,loading:0,fallback:0};for(const e of this.cache.values())counts[e.status]++;return {mode:this.mode,...counts};}
 mount(key,parent,fallback,{mutable=false,ghost=false,validate=null,onAttach=null}={}){
  const group=new T.Group();group.name='model-slot:'+key;group.userData.modelKey=key;group.userData.assetSource='loading';parent.add(group);
  const slot={group,fallback:typeof fallback==='function'?null:fallback,imported:null,materials:[],active:true};group.userData.modelSlot=slot;
  if(slot.fallback)group.add(slot.fallback);
  const showFallback=()=>{if(!slot.active)return false;if(!slot.fallback&&typeof fallback==='function'){slot.fallback=fallback();if(slot.fallback)group.add(slot.fallback);}if(slot.fallback)slot.fallback.visible=true;group.userData.assetSource='fallback';return false;};
  // Normal play mounts only the authored model. A lazy emergency visual is
  // constructed only on an actual load or contract failure.
  slot.ready=this.load(key).then(template=>{
   if(!slot.active)return false;if(!template)return showFallback();
   const copy=template.clone(true);if(validate&&!validate(copy)){this.onError(key,Error('Model does not meet the required node contract'));return showFallback();}
   const materialMap=new Map();
   // Give the existing fruit ornaments slightly more visual weight, without adding geometry.
   if(key.startsWith('cart/'))polishCartSignage(copy,key.slice(5));
   if(mutable||ghost||key.startsWith('cart/'))copy.traverse(o=>{if(!o.isMesh)return;const role=key.startsWith('cart/')?cartFinishRole(o.name):null;const clone=m=>{let roles=materialMap.get(m);if(!roles){roles=new Map();materialMap.set(m,roles);}if(roles.has(role))return roles.get(role);
    const c=applyCartFinish(m.clone(),role);c.userData={...c.userData,parkOwnedMaterial:true};const baseline={material:c,color:c.color?.clone(),opacity:c.opacity,transparent:c.transparent,depthWrite:c.depthWrite,emissive:c.emissive?.clone(),emissiveIntensity:c.emissiveIntensity};
    if(ghost){c.transparent=true;c.depthWrite=false;c.opacity=.35;if(c.emissive)c.emissiveIntensity=0;}
    slot.materials.push(baseline);roles.set(role,c);return c;};o.material=Array.isArray(o.material)?o.material.map(clone):clone(o.material);});
   group.add(copy);if(slot.fallback)slot.fallback.visible=false;slot.imported=copy;group.userData.assetSource='imported';onAttach?.(copy);return true;
  }).catch(err=>{slot.imported?.removeFromParent();slot.imported=null;this.onError(key,err);return showFallback();});return slot;
 }
}
// Preserve authored material colors/textures; flash and construction are runtime state.
export function styleModel(slot,{blink=0,building=false,progress=1,ghost=false,flash=0}={}){
 if(!slot?.imported)return;
 for(const b of slot.materials){const m=b.material;
  if(b.color&&m.color)m.color.copy(b.color).lerp(WHITE,ghost?flash:blink>0?.75:0);
  if(m.emissive&&b.emissive){m.emissive.copy(b.emissive);if(blink>0||ghost&&flash>0)m.emissive.copy(WHITE);m.emissiveIntensity=blink>0?.32:ghost&&flash>0?.20*flash:b.emissiveIntensity;}
  const transparent=ghost||building||b.transparent;if(m.transparent!==transparent){m.transparent=transparent;m.needsUpdate=true;}
  m.depthWrite=!ghost&&!building&&b.depthWrite;m.opacity=ghost?.35+.25*flash:building?(.25+.65*progress)*b.opacity:b.opacity;
 }
}
const WHITE=new T.Color(0xffffff);
export function releaseModelNode(o){if(o.userData?.modelSlot)o.userData.modelSlot.active=false;if(o.isInstancedMesh)o.dispose();if(o.isMesh){if(o.userData?.parkOwnedGeometry)o.geometry.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material])if(m?.userData?.parkOwnedMaterial)m.dispose();}}
export function visibleInTree(o){for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;}
export function namedNode(o,name){return o.getObjectByName(name)||o.getObjectByName(name.replaceAll(' ','_'));}
