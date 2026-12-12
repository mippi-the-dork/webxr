// Runtime assembly of the shared, replaceable kit. No gameplay state comes from GLB.
import * as T from 'three';
import {withoutLegacyDisc} from './obstacle-disc.mjs?v=1';
import {detailTerrainMaterial} from './terrain-surfaces.mjs?v=1';
import {namedNode} from './asset-models.mjs?v=visual8g';
import {tileColor,recolorGateGeometry} from './park-art.mjs?v=20261208-visual1';
export const TERRAIN_NAMES=Object.freeze(['Tile','Base','Skirt0','Skirt1','Skirt2','Grass0','Grass1','Grass2','Lot0','Lot1','Lot2','Lawn0','Lawn1','Lawn2','Obstacle0','Obstacle1','Obstacle2','Path0','Path1','Path2','PathTrim']);
const matrix=(x,y,z,rotation=0,sx=1,sy=1,sz=1)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),rotation),new T.Vector3(sx,sy,sz));
function meshesFor(template,name){
 const node=namedNode(template,name);if(!node)throw Error('Missing terrain node '+name);
 const out=[],inv=template.matrixWorld.clone().invert();
 node.traverse(o=>{if(o.isMesh)out.push({geometry:o.geometry,material:o.material,local:inv.clone().multiply(o.matrixWorld)});});
 if(!out.length)throw Error('Terrain node has no mesh: '+name);return out;
}
export function validTerrain(template){return TERRAIN_NAMES.every(n=>{const node=namedNode(template,n);let found=false;node?.traverse(o=>{if(o.isMesh)found=true;});return found;});}
export function assembleTerrain(template,board,{serviceIds=new Set(),limitedLots=!!board.lots}={}){
 template.updateWorldMatrix(true,true);
 const group=new T.Group(),details=new Map(),batches=new Map(),tiles=board.tiles;
 // One clone per instanced batch. No changes to mesh shape, tile tint or coverage.
 const materialCache=new Map(),geometryCache=new Map();
 const geometryFor=(geometry,name)=>{if(!/^Obstacle[012]$/.test(name))return geometry;if(!geometryCache.has(geometry))geometryCache.set(geometry,withoutLegacyDisc(geometry));return geometryCache.get(geometry);};
 const detail=(source,name)=>{let byName=materialCache.get(source);if(!byName){byName=new Map();materialCache.set(source,byName);}if(!byName.has(name))byName.set(name,detailTerrainMaterial(source,name));return byName.get(name);};
 const queue=(name,m,color=null)=>{if(!batches.has(name))batches.set(name,[]);batches.get(name).push({m,color});};
 const add=(parent,name,entries)=>{for(const mesh of meshesFor(template,name)){
  const material=Array.isArray(mesh.material)?mesh.material.map(m=>detail(m,name)):detail(mesh.material,name);
  const geometry=geometryFor(mesh.geometry,name),inst=new T.InstancedMesh(geometry,material,entries.length);
  if(geometry!==mesh.geometry)inst.userData.parkOwnedGeometry=true;
  entries.forEach(({m,color},i)=>{inst.setMatrixAt(i,m.clone().multiply(mesh.local));if(color!==null)inst.setColorAt(i,new T.Color(color));});
  inst.instanceMatrix.needsUpdate=true;if(inst.instanceColor)inst.instanceColor.needsUpdate=true;inst.computeBoundingSphere();parent.add(inst);
 }};
 queue('Base',matrix((board.minX+board.maxX)/2,-.14,(board.minZ+board.maxZ)/2,0,board.width-.12,.20,board.height-.12));
 const grass=new Set(tiles.filter(t=>['empty','lawn','obstacle'].includes(t.kind)&&!serviceIds.has(t.id)).map(t=>t.x+','+t.z));
 for(const t of tiles){
  queue('Tile',matrix(t.x,.02,t.z),t.base??tileColor(t));
  if(t.x===board.minX||t.x===board.maxX||t.z===board.minZ||t.z===board.maxZ)queue('Skirt'+t.id%3,matrix(t.x,0,t.z));
  if(t.bare)continue;
  const label={empty:limitedLots?'Lot':'Grass',lawn:'Lawn',obstacle:'Obstacle',path:'Path'}[t.kind];if(!label)continue;
  const name=label+(t.id%3),m=matrix(t.x,0,t.z);
  if(serviceIds.has(t.id)&&['empty','lawn','obstacle'].includes(t.kind)){const g=new T.Group();add(g,name,[{m,color:null}]);group.add(g);details.set(t.id,g);}
  else queue(name,m);
  if(t.kind==='path')for(const [dx,dz] of [[-1,0],[1,0],[0,-1],[0,1]])if(grass.has((t.x+dx)+','+(t.z+dz)))for(const u of [-.24,.20])queue('PathTrim',matrix(t.x+dx*.43+dz*u,.066,t.z+dz*.43+dx*u,dz?Math.PI/2:0));
 }
 for(const [name,entries] of batches)add(group,name,entries);
 return {group,details};
}
export function mountTerrain(bank,parent,board,{serviceIds=new Set(),limitedLots=!!board.lots,onDetails=()=>{},onAttach=()=>{},fallback=null}={}){
 return bank.mount('terrain/kit',parent,fallback,{validate:validTerrain,onAttach:template=>{
  const {group,details}=assembleTerrain(template,board,{serviceIds,limitedLots});
  template.clear();template.add(group);onDetails(details);onAttach();
 }});
}
export function validPaver(template){return ['PaverTop','PaverSides'].every(name=>{let mesh=false;namedNode(template,name)?.traverse(o=>{if(o.isMesh)mesh=true;});return mesh;});}
export function mountPaver(bank,parent,x,z,{fallback=null,onAttach=()=>{}}={}){
 const slot=bank.mount('terrain/paver',parent,fallback,{mutable:true,validate:validPaver,onAttach:()=>{applyPaverState(slot,slot.group.userData.paverState);onAttach();}});
 slot.group.position.set(x,0,z);return slot.group;
}
function applyPaverState(slot,ok){
 const top=slot.imported&&namedNode(slot.imported,'PaverTop');if(!top)return;
 top.traverse(o=>{if(!o.isMesh)return;for(const m of Array.isArray(o.material)?o.material:[o.material]){
  const baseline=slot.materials.find(b=>b.material===m);if(!m.color||!baseline?.color)continue;
  m.color.copy(baseline.color);if(ok!==undefined)m.color.lerp(new T.Color(ok?0x9bc9a5:0xe1a3a1),.45);
 }});
}
export function setPaverState(group,ok){if(group.userData.paverState===ok)return;group.userData.paverState=ok;applyPaverState(group.userData.modelSlot,ok);}

// Old exports use colored vertices. Replacement models can instead name the
// accent mesh or a neutral material PathAccent to receive the route color.
export function styleGateModel(template,kind,style,route,color){
 template.traverse(n=>{if(n.isMesh&&n.geometry.getAttribute('color')){const original=n.geometry;n.geometry=recolorGateGeometry(original,kind,style,route);if(n.geometry!==original)n.userData.parkOwnedGeometry=true;}if(n.isMesh)for(const mat of Array.isArray(n.material)?n.material:[n.material])if(mat.name==='PathAccent'&&mat.color)mat.color.set(color);});
 for(const name of ['PathAccent','Flag'])namedNode(template,name)?.traverse(n=>{if(n.isMesh)for(const mat of Array.isArray(n.material)?n.material:[n.material])mat.color?.set(color);});
 return namedNode(template,'Flag');
}
