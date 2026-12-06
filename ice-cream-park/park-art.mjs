// Procedural park art. All static decoration is baked into shared colored meshes.
import * as T from 'three';
export const parkTileColors={empty:0x79ad59,lawn:0x659b61,path:0xc6a06d,entrance:0xcfa873,exit:0xc09a64,obstacle:0x6fa255,approach:0xc6a06d};
const cream=0xfff0cd,wood=0xb87e4a,darkWood=0x785238,metal=0x485358,green=0x306a47;
function part(geo,color,x=0,y=0,z=0,rx=0,ry=0,rz=0){geo.rotateX(rx);geo.rotateY(ry);geo.rotateZ(rz);geo.translate(x,y,z);return {geo,color};}
const b=(w,h,d,c,x,y,z)=>part(new T.BoxGeometry(w,h,d),c,x,y,z);
const cy=(rt,rb,h,c,x,y,z,n=10,rx=0,ry=0,rz=0)=>part(new T.CylinderGeometry(rt,rb,h,n),c,x,y,z,rx,ry,rz);
const ico=(r,c,x,y,z,detail=0)=>part(new T.IcosahedronGeometry(r,detail),c,x,y,z);
function bake(parts,colored=true){
 const positions=[],normals=[],colors=[];
 for(const {geo,color} of parts){const g=geo.index?geo.toNonIndexed():geo,p=g.getAttribute('position'),n=g.getAttribute('normal'),c=new T.Color(color);
  for(let i=0;i<p.count;i++){positions.push(p.getX(i),p.getY(i),p.getZ(i));normals.push(n.getX(i),n.getY(i),n.getZ(i));if(colored)colors.push(c.r,c.g,c.b);}
  if(g!==geo)g.dispose();geo.dispose();
 }
 const result=new T.BufferGeometry();
 result.setAttribute('position',new T.Float32BufferAttribute(positions,3));result.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
 if(colored)result.setAttribute('color',new T.Float32BufferAttribute(colors,3));result.computeBoundingSphere();return result;
}
const cartParts=[
 b(.67,.34,.48,cream,0,.38,0),b(.73,.07,.54,wood,0,.585,0),b(.69,.07,.49,darkWood,0,.21,0),
 b(.05,.44,.05,wood,-.29,.82,-.20),b(.05,.44,.05,wood,.29,.82,-.20),b(.05,.44,.05,wood,-.29,.82,.20),b(.05,.44,.05,wood,.29,.82,.20),
 b(.76,.08,.62,cream,0,1.04,0),b(.76,.055,.035,cream,0,.99,.30),b(.76,.055,.035,cream,0,.99,-.30),
 b(.17,.04,.05,darkWood,.42,.43,0),b(.035,.04,.30,darkWood,.50,.43,0)
];
for(const x of [-.23,.23])for(const z of [-.255,.255]){cartParts.push(cy(.14,.14,.07,metal,x,.21,z,12,Math.PI/2),cy(.06,.06,.075,cream,x,.21,z,10,Math.PI/2));}
const colorParts=[b(.58,.21,.018,0xffffff,0,.40,.25),b(.58,.21,.018,0xffffff,0,.40,-.25),b(.018,.21,.38,0xffffff,-.34,.4,0),b(.018,.21,.38,0xffffff,.34,.4,0)];
for(const x of [-.28,0,.28]){colorParts.push(b(.13,.045,.64,0xffffff,x,1.09,0),b(.13,.09,.025,0xffffff,x,.985,.31),b(.13,.09,.025,0xffffff,x,.985,-.31));}
const tree=bake([cy(.065,.095,.70,darkWood,0,.42,0,7),ico(.34,0x4a8a43,0,.85,0,1),ico(.26,0x74ad52,-.12,1.03,.07),ico(.25,0x5d9e46,.15,1.04,-.09)]);
const statue=bake([b(.60,.12,.60,0xd8d2b8,0,.13,0),b(.35,.40,.35,0xc1bba5,0,.38,0),b(.53,.09,.53,0xe0d9c4,0,.62,0),cy(.20,.045,.40,0xb7b2a5,0,.87,0,10),ico(.22,0xe4e0d4,0,1.15,0,1)]);
const picnicParts=[b(.70,.07,.28,wood,0,.61,0),b(.70,.055,.16,wood,0,.36,.29),b(.70,.055,.16,wood,0,.36,-.29),b(.60,.06,.65,darkWood,0,.30,0)];
for(const x of [-.25,.25])for(const z of [-.16,.16])picnicParts.push(b(.07,.48,.07,darkWood,x,.32,z));
const picnic=bake(picnicParts);
const fountain=bake([cy(.39,.42,.12,0xe2d8bf,0,.13,0,12),cy(.35,.35,.07,0x54b6cb,0,.205,0,12),cy(.12,.18,.43,0xd4c9b4,0,.43,0,8),cy(.26,.12,.11,0xd4c9b4,0,.68,0,10),cy(.23,.23,.025,0x54b6cb,0,.746,0,10),cy(.045,.06,.22,0x8ad4e2,0,.86,0,8),ico(.075,0xbfe8ef,0,1.0,0)]);
function arch(color){return bake([
 b(.23,.13,.30,wood,-.43,.13,0),b(.23,.13,.30,wood,.43,.13,0),
 b(.16,1.93,.20,cream,-.43,1.12,0),b(.16,1.93,.20,cream,.43,1.12,0),
 b(.20,.12,.23,color,-.43,.32,0),b(.20,.12,.23,color,.43,.32,0),
 b(.20,.12,.23,color,-.43,1.92,0),b(.20,.12,.23,color,.43,1.92,0),
 part(new T.TorusGeometry(.43,.095,6,12,Math.PI),color,0,2.08,0),
 b(.54,.24,.17,color,0,2.50,0)
]);}
export const propTypes=['tree','statue','picnic','fountain'];
export const artGeometry={cartBase:bake(cartParts),cartColor:bake(colorParts,false),tree,statue,picnic,fountain,entrance:arch(green),exit:arch(0xb65c43)};
export const sharedArtGeometry=new Set(Object.values(artGeometry));
export const propFor=(board,tile)=>propTypes[(board.index+Math.max(0,board.obstacles.findIndex(([x,z])=>x===tile.x&&z===tile.z)))%propTypes.length];
// SVG illustrations fit the existing machine button and recipe slots, with transparent surroundings.
const scoop=(color)=>'<path d="M2 20a5 5 0 0 1 1.4-4.2A9.5 9.5 0 1 1 22 15.8a5 5 0 0 1 1.6 4.1c-.5 2.8-4 3.2-5.5 1.8-1.8 2.3-5.1 2-6.6.1-1.7 1.8-4.5 1.5-5.6-.4C3.4 23 1.8 22 2 20z" fill="'+color+'" stroke="#684c452a" stroke-width=".8"/><path d="M6 12c.5-3.3 3.6-5.8 6.6-5.8" fill="none" stroke="#fff9" stroke-width="2.1" stroke-linecap="round"/>';
const fruit={
 mango:'<ellipse cx="21" cy="22" rx="5" ry="6.5" transform="rotate(25 21 22)" fill="#ee9230" stroke="#a85921" stroke-width=".8"/><path d="M20 16c2-4 5-3 7-1-2 2-4 3-7 1z" fill="#508c42"/>',
 apple:'<path d="M21 19c-4-4-8 .5-6.5 4.5s4 5.5 6.5 3.8c2.6 1.7 5-1 6-4.3s-2-7.8-6-4z" fill="#79b844" stroke="#44772c" stroke-width=".7"/><path d="M21 20v-5m0 3c1-3 4-3 5-2-1 2-3 3-5 2z" stroke="#50723b" fill="#5b963d" stroke-width="1"/>',
 blueberry:'<g fill="#466da8" stroke="#264d7d" stroke-width=".6"><circle cx="18" cy="23" r="4.4"/><circle cx="23.5" cy="24.5" r="4.2"/><circle cx="22" cy="18.7" r="4.5"/></g><path d="m20 17 2 1.5 2-1.5-.8 2.5 1 1.5-2.2-.6-2 .6 1-2z" fill="#b8cae4"/>',
 blackberry:'<g fill="#553466" stroke="#362340" stroke-width=".5"><circle cx="19" cy="19" r="3"/><circle cx="23" cy="19" r="3"/><circle cx="17" cy="22" r="3"/><circle cx="21" cy="22" r="3"/><circle cx="25" cy="22" r="3"/><circle cx="19" cy="26" r="2.8"/><circle cx="23" cy="26" r="2.8"/></g><path d="m18 17 3-3 3 3" fill="#5b9846"/>',
 strawberry:'<path d="M16 18c-4 3 1 10 5 11 4-2 8-8 5-11-2-2-8-2-10 0z" fill="#e85252" stroke="#ac303b" stroke-width=".7"/><path d="m15 18 3-4 3 2 3-3 3 5-5 1z" fill="#549447"/><path d="M17 21h.3m4 1h.3m3-2h.3m-4 5h.3" stroke="#ffda8e" stroke-width="1.2" stroke-linecap="round"/>',
 tangerine:'<circle cx="22" cy="23" r="6" fill="#ed882d" stroke="#ba5d22" stroke-width=".7"/><circle cx="22" cy="23" r="4.8" fill="#fbbc60" stroke="#fff1c2" stroke-width=".8"/><path d="M22 18v10m-4.3-7.5 8.6 5m-8.6 0 8.6-5" stroke="#fff1c2" stroke-width=".8"/><path d="M23 17c0-3 3-3 4-2-1 2-2 3-4 2z" fill="#558e40"/>'
};
export function flavorIcon(key,color){
 if(key==='cherry')return '<path d="M8 18c5-6 6-10 6-14m6 14C15 12 14 8 14 4c3-1 6 0 9 2" fill="none" stroke="#466b37" stroke-width="1.7" stroke-linecap="round"/><path d="M14 5c4-4 8-3 11 0-4 2-7 2-11 0z" fill="#6ca348"/><circle cx="8" cy="20" r="6" fill="#dc3547" stroke="#9c243a"/><circle cx="20" cy="20" r="6" fill="#e1454e" stroke="#9c243a"/><path d="M5 18c1-2 2-2 3-2m9 2c1-2 2-2 3-2" fill="none" stroke="#ffc7bd" stroke-width="1.6" stroke-linecap="round"/>';
 if(key==='reclaim')return '<path d="M14.5 15 24 25c1.6 1.8-1 4.5-2.8 2.8l-10-10" fill="#688e83" stroke="#3d5f59" stroke-width="1.1"/><ellipse cx="10.3" cy="11.1" rx="7.8" ry="9.3" transform="rotate(-35 10.3 11.1)" fill="#a5b9bd" stroke="#566e76" stroke-width="1.1"/><ellipse cx="10.3" cy="10.8" rx="5.4" ry="6.7" transform="rotate(-35 10.3 10.8)" fill="#dbe4e5"/><path d="M6 7c-1 2-.8 4 1 6" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round"/>';
 return scoop('#'+color.toString(16).padStart(6,'0'))+(fruit[key]||'');
}

// Stable, irregular patches at tile edges leave the cart footprint and timing outline readable.
export function vegetationFor(t){
 if(t.kind!=='empty'&&t.kind!=='obstacle'&&t.kind!=='lawn')return [];
 let seed=(t.id+1)*0x45d9f3b;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const spots=[[-.34,-.32],[.33,-.31],[-.31,.34],[.33,.32]];
 const omit=Math.floor(rand()*4),items=[];
 for(let i=0;i<4;i++){if(i===omit)continue;const [x,z]=spots[i];items.push({kind:'grass',x:t.x+x+(rand()-.5)*.055,z:t.z+z+(rand()-.5)*.055,angle:rand()*Math.PI,color:rand()<.5?0x508d43:0x93bc68});}
 if(rand()<.16){const [x,z]=spots[omit];items.push({kind:'flower',x:t.x+x,z:t.z+z,angle:rand()*Math.PI,color:[0xffe9aa,0xffc5da,0xe8e3ff][Math.floor(rand()*3)]});}
 return items;
}
function triangle(points,color){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));g.computeVertexNormals();return {geo:g,color};}
// All grass and flowers share the one baked board mesh; no additional draw calls.
export function parkDetails(tiles){const parts=[];for(const t of tiles){
 for(const v of vegetationFor(t)){
  if(v.kind==='grass'){for(let i=0;i<3;i++){const a=v.angle+i*2.1,dx=Math.cos(a),dz=Math.sin(a),x=v.x+dx*.016,z=v.z+dz*.016,h=.065+i*.012;const pts=[[x-dz*.014,.062,z+dx*.014],[x+dz*.014,.062,z-dx*.014],[x+dx*.037,.062+h,z+dz*.037]];parts.push(triangle(pts,v.color),triangle([...pts].reverse(),v.color));}}
  else{parts.push(cy(.009,.011,.085,0x508d43,v.x,.104,v.z,4));for(let i=0;i<5;i++){const a=v.angle+i*Math.PI*2/5,dx=Math.cos(a),dz=Math.sin(a);parts.push(triangle([[v.x-dz*.020,.148,v.z+dx*.020],[v.x+dx*.055,.155,v.z+dz*.055],[v.x+dz*.020,.148,v.z-dx*.020]],v.color));}parts.push(cy(.017,.017,.008,0xeab34b,v.x,.16,v.z,5));}
 }
 if(t.kind==='path')parts.push(b(.045,.009,.025,0xb58c5c,t.x+(t.id%2?.34:-.34),.066,t.z+.32));
}return bake(parts);}
