// Offline artist seed export. Never called by the game.
import {registerHooks,createRequire} from 'node:module';
import {writeFileSync,mkdirSync} from 'node:fs';
registerHooks({resolve(s,c,next){return next(s==='three'?new URL('../vendor/three.module.js',import.meta.url).href:s,c)}});
const T=await import('three'),{mergeVertices}=await import('../vendor/utils/BufferGeometryUtils.js');
const {roundedTileGeometry,boardSkirt,parkDetails,servicePaverGeometry,artGeometry}=await import('../park-art.mjs');
const {paintServiceTile}=await import('../path-visuals.mjs');
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas');
const dir=new URL('../assets/models/terrain/',import.meta.url);mkdirSync(dir,{recursive:true});
function writeGLB(filename,parts){
 const j={asset:{version:'2.0',generator:'Ice Cream Park terrain kit'},scene:0,scenes:[{nodes:[]}],nodes:[],meshes:[],materials:[],accessors:[],bufferViews:[],buffers:[{byteLength:0}]};
 let size=0;const buffers=[];
 function addBytes(b,target){const pad=(4-size%4)%4;if(pad){buffers.push(Buffer.alloc(pad));size+=pad;}const id=j.bufferViews.length;j.bufferViews.push({buffer:0,byteOffset:size,byteLength:b.length,...(target?{target}:{})});buffers.push(b);size+=b.length;return id;}
 function accessor(a,n,index=false,bounds=false){const v=addBytes(Buffer.from(a.buffer,a.byteOffset,a.byteLength),index?34963:34962),obj={bufferView:v,componentType:index?(a instanceof Uint16Array?5123:5125):5126,count:a.length/n,type:index?'SCALAR':'VEC'+n};if(bounds){obj.min=Array(n).fill(Infinity);obj.max=Array(n).fill(-Infinity);for(let i=0;i<a.length;i++){obj.min[i%n]=Math.min(obj.min[i%n],a[i]);obj.max[i%n]=Math.max(obj.max[i%n],a[i]);}}j.accessors.push(obj);return j.accessors.length-1;}
 for(const [name,geometry,color,texture] of parts){
  const g=mergeVertices(geometry,1e-5),p=g.getAttribute('position'),attrs={POSITION:accessor(new Float32Array(p.array),3,false,true)};
  for(const [attr,semantic] of [['normal','NORMAL'],['color','COLOR_0'],['uv','TEXCOORD_0']])if(g.getAttribute(attr)){const v=new Float32Array(g.getAttribute(attr).array);if(attr==='uv')for(let i=1;i<v.length;i+=2)v[i]=1-v[i];if(attr==='normal')for(let i=0;i<v.length;i+=3){const n=Math.hypot(v[i],v[i+1],v[i+2]);if(n>0){v[i]/=n;v[i+1]/=n;v[i+2]/=n;}else v[i+1]=1;}attrs[semantic]=accessor(v,g.getAttribute(attr).itemSize);}
  const c=new T.Color(color),mat={name,pbrMetallicRoughness:{baseColorFactor:[c.r,c.g,c.b,1],metallicFactor:0,roughnessFactor:.87}};
  if(texture){j.images=[{bufferView:addBytes(texture),mimeType:'image/png'}];j.textures=[{source:0}];mat.pbrMetallicRoughness.baseColorTexture={index:0};}
  const mi=j.materials.push(mat)-1,prim={attributes:attrs,material:mi,mode:4};if(g.index){const a=p.count<=65535?new Uint16Array(g.index.array):new Uint32Array(g.index.array);prim.indices=accessor(a,1,true);}
  const mesh=j.meshes.push({primitives:[prim]})-1;const node=j.nodes.push({name,mesh})-1;j.scenes[0].nodes.push(node);g.dispose();
 }
 j.buffers[0].byteLength=size;let json=Buffer.from(JSON.stringify(j));json=Buffer.concat([json,Buffer.alloc((4-json.length%4)%4,32)]);const bin=Buffer.concat([...buffers,Buffer.alloc((4-size%4)%4)]);
 const h=Buffer.alloc(12);h.write('glTF');h.writeUInt32LE(2,4);h.writeUInt32LE(28+json.length+bin.length,8);const chunk=(len,type)=>{const b=Buffer.alloc(8);b.writeUInt32LE(len,0);b.writeUInt32LE(type,4);return b;};const result=Buffer.concat([h,chunk(json.length,0x4e4f534a),json,chunk(bin.length,0x004e4942),bin]);writeFileSync(new URL(filename,dir),result);console.log(filename,result.length);
}
if(process.argv.includes('--scenery')){for(const name of ['shrub','flowers','tallgrass'])writeGLB('../props/'+name+'.glb',[[name,artGeometry[name].clone(),0xffffff]]);process.exit(0);}
const parts=[['Tile',roundedTileGeometry.clone(),0xffffff],['Base',new T.BoxGeometry(1,1,1),0x86603f]];
for(let i=0;i<3;i++)parts.push(['Skirt'+i,boardSkirt({minX:0,maxX:0,minZ:0,maxZ:0,tiles:[{x:0,z:0,id:i}]}),0xffffff]);
for(const [label,kind,limited] of [['Grass','empty',false],['Lot','empty',true],['Lawn','lawn',false],['Obstacle','obstacle',false],['Path','path',false]])for(let i=0;i<3;i++){const id=[0,3,7][i];parts.push([label+i,parkDetails([{x:0,z:0,id,kind}],limited),0xffffff]);}
const trim=new T.BoxGeometry(.035,.009,.20);parts.push(['PathTrim',trim,0xcaa16a]);writeGLB('kit.glb',parts);
// Keep the slab top and sides physically disjoint; the neutral texture is embedded.
const g=servicePaverGeometry(),idx=g.index.array;function face(start,n){const p=g.clone();p.setIndex(Array.from(idx.slice(start,start+n)));p.clearGroups();return p;}
const c=createCanvas(128,128),ctx=c.getContext('2d');ctx.fillStyle='#777b76';ctx.fillRect(0,0,128,128);ctx.translate(64,64);ctx.scale(128,128);paintServiceTile(ctx);
writeGLB('pebble-paver.glb',[['PaverSides',face(0,g.groups[0].count),0x838980],['PaverTop',face(g.groups[1].start,g.groups[1].count),0xffffff,c.toBuffer('image/png')]]);
