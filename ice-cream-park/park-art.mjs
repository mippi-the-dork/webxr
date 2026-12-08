// Procedural park art. All static decoration is baked into shared colored meshes.
import * as T from 'three';
import {gateColor} from './path-visuals.mjs?v=20261208-25';
export const parkTileColors={empty:0x82b945,lawn:0x72a945,path:0xdcb77d,entrance:0xe7bd81,exit:0xe7bd81,obstacle:0x83b648,approach:0xdfb678};
const cream=0xffedce,wood=0xc18b52,darkWood=0x805030,metal=0x644332,green=0x7eaa58,gold=0xd5a55d;
function part(geo,color,x=0,y=0,z=0,rx=0,ry=0,rz=0){geo.rotateX(rx);geo.rotateY(ry);geo.rotateZ(rz);geo.translate(x,y,z);return {geo,color};}
const b=(w,h,d,c,x,y,z)=>part(new T.BoxGeometry(w,h,d),c,x,y,z);
const cy=(rt,rb,h,c,x,y,z,n=10,rx=0,ry=0,rz=0)=>part(new T.CylinderGeometry(rt,rb,h,n),c,x,y,z,rx,ry,rz);
const rounded=(w,h,d,r=.035)=>{
 const x=w/2-r,y=h/2-r,shape=new T.Shape();shape.moveTo(-x,-y);shape.lineTo(x,-y);shape.lineTo(x,y);shape.lineTo(-x,y);shape.closePath();
 const g=new T.ExtrudeGeometry(shape,{depth:Math.max(.001,d-2*r),bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:2,steps:1,curveSegments:2});g.translate(0,0,-(d-2*r)/2);return g;
};
const rb=(w,h,d,c,x,y,z,r=.035)=>part(rounded(w,h,d,r),c,x,y,z);
const ball=(r,c,x,y,z,sx=1,sy=1,sz=1)=>part(new T.SphereGeometry(r,12,8).scale(sx,sy,sz),c,x,y,z);
export const roundedTileGeometry=rounded(.97,.08,.97,.023);
// Four muted sand tones follow route distance, not the tile ID or world axes.
export const pathBeatColors=Object.freeze([0xe5bf86,0xe1b981,0xddb47d,0xd9af79]);
export function tileBeat(t){return Number.isInteger(t.s)&&t.s>=0?t.s%4+1:null;}
// Stable tile shades make the diorama feel hand-painted without obscuring the grid.
export function tileColor(t){
 const beat=tileBeat(t);if(beat!==null&&['path','entrance','exit'].includes(t.kind))return pathBeatColors[beat-1];
 const palette={empty:[0x8cbf50,0x83b94a,0x88bd4d,0x80b447],lawn:[0x6d9943,0x739d47],obstacle:[0x82b64c,0x87bc51],approach:[0xdcb77d]};
 const colors=palette[t.kind];return colors?colors[Math.abs(Math.imul(t.id+19,1103515245)>>>0)%colors.length]:parkTileColors[t.kind];
}
// A rounded, hollow sugar cone, preserving the carrier's original scale and scoop seat.
export const coneProfile=Object.freeze([[0,-.285],[.016,-.283],[.036,-.257],[.08,-.16],[.135,-.035],[.193,.095],[.226,.173],[.245,.228],[.251,.253],[.252,.271],[.246,.283],[.235,.285],[.223,.278],[.215,.263],[.211,.226],[.183,.145],[.118,-.012],[.061,-.14],[.024,-.209],[0,-.217]]);
export const coneGeometry=new T.LatheGeometry(coneProfile.map(([r,y])=>new T.Vector2(r,y)),32);
{
 // Map the waffle along the actual height. The inner wall and rolled lip sample
 // a plain toasted strip; they are a continuation of the same geometry.
 const uv=coneGeometry.attributes.uv,n=coneProfile.length;
 for(let i=0;i<uv.count;i++){const j=i%n,y=coneProfile[j][1];uv.setY(i,j<8?.04+.80*(y+.285)/.57:.96);}
 uv.needsUpdate=true;coneGeometry.computeBoundingBox();
}
// A thin colored wrapper stripe leaves the rim and aperture visible.
export const coneBandGeometry=new T.LatheGeometry([[.244,-.065],[.250,-.058],[.256,-.026],[.256,-.012],[.251,-.004]].map(([r,y])=>new T.Vector2(r,y)),32);
export function paintWaffle(ctx,w=256,h=128){
 const g=ctx.createLinearGradient(0,h,0,0);g.addColorStop(0,'#ac682c');g.addColorStop(.28,'#d3974c');g.addColorStop(.78,'#f1bf75');g.addColorStop(1,'#d69a52');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 // Diagonal toasted channels with a pale baked ridge and shaded edges.
 const step=w/8,depth=h*.90;
 ctx.save();ctx.beginPath();ctx.rect(0,h*.11,w,h*.89);ctx.clip();
 for(const dir of [-1,1])for(let x=-w;x<=w*2;x+=step){
  const line=(offset,color,width)=>{ctx.beginPath();ctx.moveTo(x+offset,h);ctx.lineTo(x+dir*w*.5+offset,h-depth);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();};
  line(0,'#925722',4.8);line(-dir*2.6,'#e9b96f',3.2);line(-dir*3.5,'#ffda91',1.4);
 }
 ctx.restore();
 // The upper texture strip is smooth rolled wafer and the inside is darker.
 ctx.fillStyle='#cc934c';ctx.fillRect(0,0,w,h*.11);
}
// A solid paver with one top face. Its pebble material replaces the top
// of the box instead of layering a nearly coplanar plane over it.
// Reorder the face indices so the five plain faces remain one draw call.
export function servicePaverGeometry(){
 const g=new T.BoxGeometry(.97,.095,.97).translate(0,.0765,0),indices=Array.from(g.index.array);
 const top=g.groups.find(group=>group.materialIndex===2);
 const sides=indices.slice(0,top.start).concat(indices.slice(top.start+top.count));
 g.setIndex(sides.concat(indices.slice(top.start,top.start+top.count)));
 g.clearGroups();g.addGroup(0,sides.length,0);g.addGroup(sides.length,top.count,1);
 return g;
}
export function boardGround(board){return bake(board.tiles.map(t=>part(roundedTileGeometry.clone(),tileColor(t),t.x,.02,t.z)));}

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
// Baked toy cart, with candy-colored curved awning and rounded cabinet.
// Distinct roof patterns share the exact same footprint and material split.
export const awningPatterns={mango:[2,1,2,1,2],blackberry:[1,1,1,1,1,1,1,1,1],apple:[1,2,1,2,1],strawberry:[1,1,2,1,2,1,1],blueberry:[1,2,2,2,1],tangerine:[3,1,1,1,3],cherry:[1,1,3,1,1],reclaim:[2,2,1,2,2]};
function cartMeshes(type){
const cartParts=[
 rb(.75,.45,.55,cream,0,.41,0,.055),rb(.78,.07,.59,wood,0,.65,0,.025),rb(.72,.07,.52,darkWood,0,.19,0,.024),
 ...[-.28,.28].flatMap(x=>[-.19,.19].map(z=>rb(.055,.46,.055,cream,x,.88,z,.012))),
 rb(.82,.05,.69,cream,0,1.075,0,.018),rb(.18,.07,.08,darkWood,.43,.48,0,.025),rb(.055,.07,.34,darkWood,.53,.48,0,.025)
];
for(const x of [-.24,.24])for(const z of [-.285,.285]){cartParts.push(cy(.145,.145,.075,metal,x,.21,z,14,Math.PI/2),cy(.082,.082,.082,cream,x,.21,z,12,Math.PI/2),cy(.035,.035,.09,wood,x,.21,z,10,Math.PI/2));}
// Curved candy-striped cloth awning. Adjacent extruded strips meet exactly; it
// retains the existing cart dimensions, rotation, material split and draw calls.
function valance(x,w,color,z){
 const shape=new T.Shape();shape.moveTo(-w/2,1.096);shape.lineTo(w/2,1.096);shape.lineTo(w/2,1.052);shape.quadraticCurveTo(0,.945,-w/2,1.052);shape.closePath();
 const g=new T.ExtrudeGeometry(shape,{depth:.032,bevelEnabled:true,bevelSize:.006,bevelThickness:.005,bevelSegments:1,curveSegments:5});g.translate(x,0,z-.016);return {geo:g,color};
}
function canopyStrip(x,w,color){
 const shape=new T.Shape(),half=.36,arc=z=>1.09+.195*Math.cos(z/half*Math.PI/2);
 for(let i=0;i<=12;i++){const z=-half+i*half/6;if(i===0)shape.moveTo(z,arc(z));else shape.lineTo(z,arc(z));}
 for(let i=12;i>=0;i--){const z=-half+i*half/6;shape.lineTo(z,arc(z)-.035);}
 shape.closePath();
 const g=new T.ExtrudeGeometry(shape,{depth:w,bevelEnabled:false,steps:1});g.rotateY(Math.PI/2);g.translate(x-w/2,0,0);
 return {geo:g,color};
}

const colorParts=[rb(.60,.27,.022,0xffffff,0,.41,.271,.009),rb(.60,.27,.022,0xffffff,0,.41,-.271,.009),rb(.022,.27,.40,0xffffff,-.371,.41,0,.009),rb(.022,.27,.40,0xffffff,.371,.41,0,.009)];
const weights=awningPatterns[type],total=weights.reduce((a,b)=>a+b,0);let left=-.41;for(let i=0;i<weights.length;i++){const w=.82*weights[i]/total,x=left+w/2,parts=i%2?cartParts:colorParts,c=i%2?cream:0xffffff;parts.push(canopyStrip(x,w,c));for(const z of [-.355,.355])parts.push(valance(x,w,c,z));left+=w;}
// A little serving counter with a tub, stacked wafer cups and wooden trim.
cartParts.push(cy(.106,.085,.09,0xafa698,-.19,.735,.03,12),cy(.111,.111,.018,cream,-.19,.79,.03,12),cy(.065,.04,.12,0xe7be82,.16,.75,-.035,10),cy(.066,.066,.017,cream,.16,.817,-.035,10),rb(.13,.022,.12,0xe0b47c,.16,.697,-.035,.006));
// Cabinet piping and brass accents visually separate the roof, body and wheels.
for(const z of [-.29,.29]){for(const y of [.29,.55])cartParts.push(rb(.61,.025,.022,gold,0,y,z,.007));for(const x of [-.31,.31])cartParts.push(rb(.024,.26,.022,gold,x,.42,z,.006));}
for(const x of [-.24,.24])for(const z of [-.334,.334])cartParts.push(cy(.031,.031,.012,gold,x,.21,z,10,Math.PI/2));

return {base:bake(cartParts),color:bake(colorParts,false)};}
export const cartArt=Object.fromEntries(Object.keys(awningPatterns).map(type=>[type,cartMeshes(type)]));
const tree=bake([cy(.067,.105,.62,darkWood,0,.39,0,10),ball(.36,0x629d35,0,.82,0,1,.92,1),ball(.28,0x82bc43,-.16,1.03,.08),ball(.29,0x92c94e,.10,1.13,-.02),ball(.26,0x72ad3a,.18,.88,-.13),ball(.20,0x6aa332,-.21,.83,-.10),ball(.18,0x86ba4b,-.25,.99,-.12,1,.8,1),ball(.16,0x95c655,.04,1.28,.10,1,.75,1),ball(.17,0x77ad41,.27,.98,.09,1,.85,1)]);
const statue=bake([rb(.60,.13,.60,0xe3d5b4,0,.13,0,.04),rb(.36,.42,.36,0xd1c2a4,0,.40,0,.035),rb(.45,.06,.45,0xe5d5b5,0,.24,0,.019),rb(.43,.055,.43,0xe5d5b5,0,.58,0,.017),rb(.21,.24,.018,0xe9dbc1,0,.40,.184,.008),rb(.53,.10,.53,0xf0e1c6,0,.65,0,.03),cy(.21,.045,.40,0xd2b78e,0,.90,0,16),ball(.245,0xf3e6ce,0,1.19,0,1,.88,1),ball(.13,0xf3e6ce,0,1.35,0,1,.7,1)]);
const picnicParts=[rb(.73,.065,.32,0xc99154,0,.61,0,.024),rb(.73,.056,.17,0xc99154,0,.36,.29,.022),rb(.73,.056,.17,0xc99154,0,.36,-.29,.022),rb(.12,.056,.65,darkWood,-.25,.30,0,.018),rb(.12,.056,.65,darkWood,.25,.30,0,.018)];
for(const x of [-.25,.25])for(const z of [-.16,.16])picnicParts.push(part(rounded(.075,.56,.075,.016),darkWood,x,.34,z,Math.sign(z)*-.40,0,0));
for(const z of [-.10,0,.10])picnicParts.push(rb(.69,.017,.008,0x9b6337,0,.647,z,.003));
// A miniature gingham table runner and two little dessert cups.
for(let i=0;i<4;i++)for(let j=0;j<3;j++)picnicParts.push(b(.092,.009,.068,(i+j)%2?0xe6a29a:0xffe8ca,-.138+i*.092,.652,-.068+j*.068));
for(const x of [-.13,.13])picnicParts.push(cy(.043,.028,.072,0xfff0cf,x,.693,0,10),ball(.044,x<0?0xf4bd5b:0xf3859f,x,.743,0,1,.70,1));
const picnic=bake(picnicParts);
const fountain=bake([part(new T.TorusGeometry(.365,.014,6,24),0xf8e6c7,0,.286,0,-Math.PI/2),part(new T.TorusGeometry(.258,.012,5,20),0x9bd9dd,0,.294,0,-Math.PI/2),part(new T.TorusGeometry(.198,.012,5,18),0xc5edf0,0,.779,0,-Math.PI/2),cy(.42,.43,.11,0xd6bea0,0,.12,0,18),cy(.40,.42,.09,0xf1debe,0,.20,0,18),cy(.34,.34,.07,0x65c5d2,0,.255,0,18),cy(.12,.18,.40,0xe6d2b4,0,.44,0,12),cy(.27,.13,.12,0xf1debe,0,.68,0,16),cy(.23,.23,.025,0x70ccdc,0,.759,0,16),cy(.045,.06,.22,0x9bdbeb,0,.87,0,8),ball(.075,0xc9eff2,0,1.0,0)]);
// Gateway footprint stays on the path; raised pillars clear a six-scoop cone.
export const GATE={innerWidth:1.30,spring:2.83,innerRadius:.65,outerRadius:.81,flagY:3.92,top:4.08};
function arch(color,style=0){const {spring,innerRadius,outerRadius,flagY}=GATE,parts=[];
 for(const x of [-.73,.73]){parts.push(rb(.25,.16,.42,wood,x,.145,0,.025),rb(.20,2.58,.30,cream,x,1.48,0,.025),rb(.25,.13,.39,color,x,.27,0,.02),rb(.25,.15,.36,color,x,2.76,0,.02),rb(.25,.035,.36,gold,x,2.64,0,.008),rb(.25,.035,.36,gold,x,.37,0,.008));}
 for(let i=0;i<9;i++){const a=i*Math.PI/9,z=(i+1)*Math.PI/9,shape=new T.Shape();shape.moveTo(innerRadius*Math.cos(a),innerRadius*Math.sin(a));shape.lineTo(outerRadius*Math.cos(a),outerRadius*Math.sin(a));shape.absarc(0,0,outerRadius,a,z,false);shape.lineTo(innerRadius*Math.cos(z),innerRadius*Math.sin(z));shape.absarc(0,0,innerRadius,z,a,true);shape.closePath();const g=new T.ExtrudeGeometry(shape,{depth:.32,bevelEnabled:true,bevelSize:.01,bevelThickness:.015,bevelSegments:1,curveSegments:3});g.translate(0,spring,-.16);parts.push(part(g,i%2===0?color:cream));}
 // Three silhouettes: classic brass cap, ice-cream emblem, and candy scallops.
 if(style===0)parts.push(ball(.075,gold,0,spring+outerRadius,0,1,.84,.9));
 if(style===1){for(const z of [-.142,.142]){parts.push(cy(.09,.018,.19,wood,0,spring+outerRadius-.05,z,9),ball(.12,cream,0,spring+outerRadius+.09,z,1,.77,.55));}}
 if(style===2){for(const x of [-.24,0,.24])parts.push(ball(.09,x===0?gold:cream,x,spring+outerRadius-Math.abs(x)*.25,0,1,.9,.95));}
 parts.push(cy(.017,.017,.31,darkWood,-.16,flagY-.10,0,6));return bake(parts);
}
// Permanently installed carts sit on a bolted stone plinth, with no floating labels.
const fixtureParts=[rb(.90,.14,.86,0xd2c5af,0,.125,0,.04),rb(.84,.055,.80,0xa49a87,0,.21,0,.016)];
for(const x of [-.35,.35])for(const z of [-.32,.32])fixtureParts.push(cy(.041,.041,.04,0xc2a05b,x,.25,z,8));
const fixturePlinth=bake(fixtureParts);
// Special machines have a recognizable silhouette in addition to their color.
const cherryCrest=bake([ball(.11,0xcc2841,-.10,1.36,0),ball(.11,0xea4056,.10,1.36,0),
 cy(.015,.015,.24,0x63843e,-.04,1.51,0,6,0,0,-.40),cy(.015,.015,.24,0x63843e,.04,1.51,0,6,0,0,.40),ball(.055,0x74a94a,.045,1.62,0,1.25,.35,.65)]);
// A real hollow metal scoop with a rolled rim, neck and long rounded handle.
export const scoopBowlProfile=Object.freeze([[0,-.095],[.061,-.090],[.108,-.065],[.137,-.027],[.15,.014],[.151,.039],[.139,.044],[.128,.033],[.122,.006],[.095,-.025],[.055,-.051],[0,-.057]]);
// Everything is built in the bowl's local coordinate system: the metal neck
// touches the outside wall below the lip, never crosses the hollow interior.
const scoopCrestParts=[
 cy(.033,.043,.29,0x416e67,.32,-.055,0,12,0,0,-Math.PI/2),
 ball(.041,0x416e67,.464,-.055,0),
 cy(.029,.032,.095,0xc4cfda,.16,-.055,0,12,0,0,-Math.PI/2),
 part(new T.LatheGeometry(scoopBowlProfile.slice(0,7).map(([r,y])=>new T.Vector2(r,y)),24),0xcbd8db),
 part(new T.LatheGeometry(scoopBowlProfile.slice(6).map(([r,y])=>new T.Vector2(r,y)),24),0x819ba2),
 part(new T.TorusGeometry(.145,.008,6,24),0xf7fcf4,0,.039,0,Math.PI/2)
];
for(const {geo} of scoopCrestParts){geo.rotateZ(-.60);geo.rotateX(.77);geo.translate(-.16,1.49,.015);}
const reclaimCrest=bake(scoopCrestParts);

// The low fallen branch is identifiable as a log without a text label.
const logParts=[cy(.108,.126,.78,0x956039,0,.12,0,12,0,0,Math.PI/2)];
for(const x of [-.39,.39]){logParts.push(cy(.10,.10,.015,0xe6b47c,x,.12,0,12,0,0,Math.PI/2),cy(.067,.067,.017,0xbd8b52,x+Math.sign(x)*.009,.12,0,12,0,0,Math.PI/2),cy(.037,.037,.02,0xe3b785,x+Math.sign(x)*.017,.12,0,10,0,0,Math.PI/2));}
for(const z of [-.068,.065])logParts.push(rb(.63,.025,.025,0x704b32,0,.18,z,.008));
logParts.push(cy(.046,.064,.18,0x94633d,.12,.20,0,8,0,0,-.66),ball(.047,0xd0a169,.175,.27,0,1,.78,1));
const fallenLog=bake(logParts);
export const propTypes=['tree','statue','picnic','fountain'];
// Original vertex color accents in the exported gateways. Replace only the
// striped paint, never the cream stone, timber, or brass.
const originalGateColors={entrance:[0x75af8e,0x5d9d81,0x76ac81],exit:[0xd65d6b,0xd88959,0xc85e80]};
export const gatewayArt=Array.from({length:3},(_,i)=>({entrance:arch(originalGateColors.entrance[i],i),exit:arch(originalGateColors.exit[i],i)}));
export function recolorGateGeometry(geometry,kind,style,route){
 const colors=geometry.getAttribute('color');if(!colors)return geometry;
 const from=new T.Color(originalGateColors[kind][style]),to=new T.Color(gateColor(route,kind));
 if(from.equals(to))return geometry;
 const copy=geometry.clone(),attr=copy.getAttribute('color');
 for(let i=0;i<attr.count;i++)if(Math.abs(attr.getX(i)-from.r)<.0001&&Math.abs(attr.getY(i)-from.g)<.0001&&Math.abs(attr.getZ(i)-from.b)<.0001)attr.setXYZ(i,to.r,to.g,to.b);
 attr.needsUpdate=true;return copy;
}
export const gateStyle=level=>Math.min(2,Math.floor(level/4));
const shrub=bake([ball(.22,0x508442,-.16,.19,.04,1,.75,1),ball(.25,0x619a47,.15,.22,.03,1,.8,1),ball(.25,0x80b452,0,.30,-.13,1,.82,1),ball(.14,0x96c461,-.05,.38,-.02,1,.65,1)]);
const flowers=bake(Array.from({length:5},(_,i)=>{const x=Math.cos(i*2.4)*.25,z=Math.sin(i*2.4)*.25,y=.16+(i%3)*.025;return [cy(.013,.018,y,0x548c42,x,y/2+.05,z,6),...Array.from({length:5},(_,j)=>ball(.043,i%2?0xffacc2:0xfff3d1,x+Math.cos(j*1.256)*.042,y+.05,z+Math.sin(j*1.256)*.042,1,.43,1)),ball(.035,0xe9ac40,x,y+.065,z,1,.55,1)];}).flat());
const tallgrass=bake(Array.from({length:12},(_,i)=>{const a=i*2.4,x=Math.sin(a)*.24,z=Math.cos(a)*.24,h=.16+(i%4)*.045;return ball(.09,i%2?0x679b42:0x4d793d,x,.06+h*.5,z,.32,h/.18,.30);}));
export const artGeometry={shrub,flowers,tallgrass,cartBase:cartArt.mango.base,cartColor:cartArt.mango.color,fallenLog,tree,statue,picnic,fountain,fixturePlinth,cherryCrest,reclaimCrest,...gatewayArt[0]};
// A broad, dark scooped-out bowl and a long molded grip read as a utensil,
// even at tabletop scale. Both cabinet faces show the same silhouette outward.
function scoopBadge(face,sign){
 const parts=[],neckX=.042,neckY=.407,depth=face+sign*.011;
 const relief=(profile,color)=>part(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r*.75,y*.22)),20),color,-.108,.455,depth+sign*.036,sign*Math.PI/2,0,0);
 const turned=(geo,color,x,y,z,rz)=>part(geo,color,x,y,z,0,0,rz);
 parts.push(rb(.49,.245,.019,0x526d68,0,.42,face,.009));
 parts.push(rb(.445,.212,.017,0xffefd0,0,.42,depth,.008));
 // Diagonal handle, tapered metal neck, and rolled lip on open bowl.
 parts.push(turned(new T.BoxGeometry(.067,.153,.031),0x416e67,.088,.386,depth+sign*.023,.94));
 parts.push(ball(.035,0x416e67,.149,.343,depth+sign*.023,1,1,.53));
 parts.push(turned(new T.CylinderGeometry(.022,.020,.071,10),0xa4b3b6,neckX,neckY,depth+sign*.019, .94));
 parts.push(relief(scoopBowlProfile.slice(0,7),0xa3b4b8),relief(scoopBowlProfile.slice(6),0x617b85),relief([[.139,.043],[.151,.039],[.153,.026],[.150,.014]],0xf9fcf2));
 // Bright crescent at one edge of the deep bowl.
 parts.push(ball(.021,0xcfdde0,-.159,.497,depth+sign*.043,1.2,.42,.25));
 return parts;
}
const flavors={mango:0xffd34e,blackberry:0x9966e8,apple:0x81d65a,strawberry:0xff6c98,blueberry:0x4ba5ff,tangerine:0xff8a35,cherry:0xf33145,reclaim:0xc4cfda};
function cartDecoration(type,c){const a=[];
 if(type==='reclaim'||type==='cherry'){}
 else{
  // A scoop sign and a fruit-shaped finial: silhouette + flavor, not color alone.
  a.push(ball(.15,c,-.065,1.39,0,1.05,.80,1.05),ball(.15,c,-.065,1.32,0,1.08,.25,1.08));
  const leaf=(x,y,z)=>a.push(ball(.055,0x548f36,x,y,z,1.35,.30,.65));
  if(type==='mango'){a.push(ball(.105,0xf19b35,.13,1.38,0,.74,1.32,.83));leaf(.15,1.52,0);}
  if(type==='apple'){a.push(ball(.095,0x76b946,.10,1.39,0,1.08,.99,1),ball(.095,0x81c653,.17,1.39,0,.85,1.02,.82));leaf(.16,1.50,0);}
  if(type==='blueberry'){for(const [x,y,z] of [[.10,1.35,.06],[.19,1.35,-.03],[.13,1.45,0]])a.push(ball(.067,0x456ba3,x,y,z));}
  if(type==='blackberry'){for(let row=0;row<3;row++){const r=[.048,.065,.047][row],n=[4,6,5][row];for(let i=0;i<n;i++){const q=i*2*Math.PI/n+row*.6;a.push(ball(.036, i%2?0x523369:0x724a82,.14+Math.cos(q)*r,1.34+row*.065,Math.sin(q)*r));}}leaf(.15,1.53,0);}
  if(type==='strawberry'){const profile=[[0,-.115],[.034,-.10],[.066,-.057],[.094,.005],[.097,.049],[.069,.078],[0,.080]];a.push(part(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),16),0xd95059,.14,1.43,0));for(let j=0;j<3;j++)for(let i=0;i<6;i++){const q=i*Math.PI/3+j*.5,r=[.060,.088,.094][j];a.push(ball(.008,0xffdd85,.14+Math.cos(q)*r,1.39+j*.045,Math.sin(q)*r,1,1.3,1));}for(let i=0;i<5;i++){const q=i*Math.PI*2/5;a.push(ball(.035,0x548f36,.14+Math.cos(q)*.04,1.515,Math.sin(q)*.04,1,.25,1));}}
  if(type==='tangerine'){a.push(ball(.105,0xf28c31,.14,1.40,0,1.05,.93,1.05));leaf(.14,1.50,0);}
 }
 for(const z of [-.30,.30]){const sign=Math.sign(z),face=z+sign*.016;
 if(type==='reclaim'){a.push(...scoopBadge(face,sign));continue;}
 a.push(ball(.142,0xffefd0,0,.42,face,1.05,1.05,.15));
 if(type==='strawberry'){const d=face+sign*.02;for(const [x,y,r] of [[0,.455,.075],[0,.40,.056],[0,.365,.033]])a.push(ball(r,0xdd4355,x,y,d,1,.8,.35));for(const [x,y] of [[-.04,.45],[.04,.45],[0,.41],[-.022,.39],[.022,.39]])a.push(ball(.009,0xffd67b,x,y,d+sign*.027,1,1.3,.5));}
 else if(type==='blackberry'){for(let j=0;j<3;j++){const n=j===1?4:3;for(let i=0;i<n;i++)a.push(ball(.029,0x6c4484,(i-(n-1)/2)*.045,.37+j*.049,face+sign*.025,1,1,.6));}}
 else if(type==='blueberry'||type==='cherry'){for(const [x,y] of [[-.045,.39],[.045,.39],[0,.48]])a.push(ball(type==='cherry'?.046:.05,c,x,y,face+sign*.018,1,1,.45));}

 else a.push(ball(.091,c,0,.42,face+sign*.02,type==='mango'?.78:1,1.05,.35));
 if(type!=='reclaim')a.push(ball(.038,0x548f36,.035,.52,face+sign*.023,1.4,.5,.45));
 }return bake(a);}
export const cartDecorations=Object.fromEntries(Object.entries(flavors).map(([k,c])=>[k,cartDecoration(k,c)]));
export const sharedArtGeometry=new Set([...Object.values(artGeometry),...Object.values(cartDecorations),...Object.values(cartArt).flatMap(Object.values),...gatewayArt.flatMap(Object.values),roundedTileGeometry]);
// A beveled dirt skirt adds miniature-diorama depth without individual tile draw calls.
export function boardSkirt(board){const parts=[];for(const t of board.tiles)if(t.x===board.minX||t.x===board.maxX||t.z===board.minZ||t.z===board.maxZ){const c=[0xb3824a,0xa77745,0xc08a51][t.id%3];parts.push(rb(.99,.23,.99,c,t.x,-.115,t.z,.045));for(const [dx,dz] of [[-1,0],[1,0],[0,-1],[0,1]])if((dx===-1&&t.x===board.minX)||(dx===1&&t.x===board.maxX)||(dz===-1&&t.z===board.minZ)||(dz===1&&t.z===board.maxZ)){parts.push(b(dx?.023:.96,.028,dz?.023:.96,0x85613c,t.x+dx*.48,-.195,t.z+dz*.48));}}return bake(parts);}
export const propFor=(board,tile)=>board.props?.find(p=>p.x===tile.x&&p.z===tile.z)?.type??propTypes[(board.index+Math.max(0,board.obstacles.findIndex(([x,z])=>x===tile.x&&z===tile.z)))%propTypes.length];
// SVG illustrations fit the existing machine button and recipe slots, with transparent surroundings.
const scoop=(color)=>'<path d="M2 20a5 5 0 0 1 1.4-4.2A9.5 9.5 0 1 1 22 15.8a5 5 0 0 1 1.6 4.1c-.5 2.8-4 3.2-5.5 1.8-1.8 2.3-5.1 2-6.6.1-1.7 1.8-4.5 1.5-5.6-.4C3.4 23 1.8 22 2 20z" fill="'+color+'" stroke="#684c452a" stroke-width=".8"/><path d="M6 12c.5-3.3 3.6-5.8 6.6-5.8" fill="none" stroke="#fffae6" stroke-width="2.1" stroke-linecap="round"/><path d="M3 19q3 3 6 0 3 4 6 1 3 3 7 0" fill="none" stroke="#684c4535" stroke-width="1.1" stroke-linecap="round"/><g fill="#684c4545"><circle cx="7.5" cy="15.5" r=".6"/><circle cx="13" cy="10" r=".55"/><circle cx="17" cy="14" r=".65"/><circle cx="10" cy="17.5" r=".5"/><circle cx="19.4" cy="10" r=".45"/></g>';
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
 if(key==='reclaim')return '<path d="M12 16 16 12 26 23Q29 27 25 29L23 29 12 18Z" fill="#416e67" stroke="#294e48" stroke-width="1.2"/><path d="m13 13 5 5-2 3-5-5" fill="#a9bbc0" stroke="#637b84" stroke-width=".9"/><path d="M2 8C2 2 8 1 14 3c6 2 8 9 4 14-3 4-10 4-14 0C1 14 1 11 2 8z" fill="#b9cbd0" stroke="#526f78" stroke-width="1.3"/><path d="M4 8c1-4 6-5 10-3 4 2 5 6 3 10-3 4-8 4-11 1C3 13 3 11 4 8z" fill="#6c8992" stroke="#f6ffff" stroke-width="1.4"/><path d="M6 8c1-2 3-3 5-2M6 14q3 4 7 2" stroke="#cce1e4" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="m19 20 4 4" fill="none" stroke="#87b0a5" stroke-width="1.3" stroke-linecap="round"/>';
 return scoop('#'+color.toString(16).padStart(6,'0'))+(fruit[key]||'');
}

// Stable, irregular patches at tile edges leave the cart footprint and timing outline readable.
export function vegetationFor(t){
 if(t.bare)return [];
 if(t.kind!=='empty'&&t.kind!=='obstacle'&&t.kind!=='lawn')return [];
 let seed=(t.id+1)*0x45d9f3b;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const spots=[[-.34,-.32],[.33,-.31],[-.31,.34],[.33,.32]];
 const omit=Math.floor(rand()*4),items=[];
 for(let i=0;i<4;i++){if(i===omit)continue;const [x,z]=spots[i];items.push({kind:'grass',x:t.x+x+(rand()-.5)*.055,z:t.z+z+(rand()-.5)*.055,angle:rand()*Math.PI,color:rand()<.5?0x508d43:0x93bc68});}
 if(t.kind==='lawn'){
  // Dark grass reads as unbuildable vegetation rather than empty land.
  const cluster=[[-.19,-.12],[.10,.02],[-.02,.22],[.22,-.23]];
  for(const [x,z] of cluster)items.push({kind:'tall',x:t.x+x,z:t.z+z,angle:rand()*Math.PI,color:rand()<.5?0x50783b:0x80a94c,height:.19+rand()*.08});
  if(t.id%5===0)items.push({kind:'shrub',x:t.x-.10,z:t.z-.06,angle:rand()*Math.PI,color:0x4b803d});
 }
 if(rand()<.46){const [x,z]=spots[omit];items.push({kind:'flower',x:t.x+x,z:t.z+z,angle:rand()*Math.PI,color:[0xfff8de,0xfff6ea,0xffe4eb][Math.floor(rand()*3)]});}
 return items;
}
function triangle(points,color){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));g.computeVertexNormals();return {geo:g,color};}
// All grass and flowers share the one baked board mesh; no additional draw calls.
export function parkDetails(tiles,limitedLots=false){const parts=[],grass=new Set(tiles.filter(t=>['empty','lawn','obstacle'].includes(t.kind)).map(t=>t.x+','+t.z));for(const t of tiles){
 for(const v of vegetationFor(t)){
  if(v.kind==='tall'){for(let i=0;i<5;i++){const a=v.angle+i*2.39996,dx=Math.cos(a),dz=Math.sin(a),h=v.height*(.78+(i%3)*.11),wx=-dz*.025,wz=dx*.025;const x=v.x+dx*.03,z=v.z+dz*.03;const pts=[[x+wx,.065,z+wz],[x-wx,.065,z-wz],[x+dx*.043+wx*.65,.065+h*.64,z+dz*.043+wz*.65],[x+dx*.043-wx*.65,.065+h*.64,z+dz*.043-wz*.65],[x+dx*.085,.065+h,z+dz*.085]];for(const tri of [[pts[0],pts[1],pts[2]],[pts[1],pts[3],pts[2]],[pts[2],pts[3],pts[4]]])parts.push(triangle(tri,i%2?v.color:0x669345),triangle([...tri].reverse(),i%2?v.color:0x669345));}}
  else if(v.kind==='shrub'){for(const [dx,dz,h,r,c] of [[-.10,.05,.165,.15,0x4a7c3d],[.09,.05,.175,.16,0x558d40],[.03,-.09,.18,.16,0x689c46],[-.04,.02,.23,.13,0x80b152]]){const g=new T.IcosahedronGeometry(r,1).scale(1,.70,1);parts.push(part(g,c,v.x+dx,h,v.z+dz));for(let i=0;i<2;i++){const q=v.angle+i*2.4+dx*7;parts.push(ico(r*.46,c,v.x+dx+Math.cos(q)*r*.58,h+.035,v.z+dz+Math.sin(q)*r*.58,0));}}}
  else if(v.kind==='grass'){for(let i=0;i<3;i++){const a=v.angle+i*2.1,dx=Math.cos(a),dz=Math.sin(a),x=v.x+dx*.016,z=v.z+dz*.016,h=.065+i*.012;const pts=[[x-dz*.014,.062,z+dx*.014],[x+dz*.014,.062,z-dx*.014],[x+dx*.037,.062+h,z+dz*.037]];parts.push(triangle(pts,v.color),triangle([...pts].reverse(),v.color));}}
  else{parts.push(cy(.009,.011,.085,0x508d43,v.x,.104,v.z,4));for(let i=0;i<5;i++){const a=v.angle+i*Math.PI*2/5,dx=Math.cos(a),dz=Math.sin(a);parts.push(triangle([[v.x-dz*.027,.148,v.z+dx*.027],[v.x+dx*.076,.155,v.z+dz*.076],[v.x+dz*.027,.148,v.z-dx*.027]],v.color));}parts.push(cy(.022,.022,.008,0xf0b748,v.x,.16,v.z,5));}
 }
 if(t.kind==='path'){
  for(const [dx,dz] of [[-1,0],[1,0],[0,-1],[0,1]])if(grass.has((t.x+dx)+','+(t.z+dz))){
   for(const u of [-.24,.20]){const shade=(t.id+Math.round(u*10))%2?0xcaa16a:0xeac58b;parts.push(b(dx?.035:.20,.009,dz?.035:.20,shade,t.x+dx*.43+dz*u,.066,t.z+dz*.43+dx*u));}
  }
  const sign=t.id%2?1:-1;parts.push(b(.065,.009,.035,0xc9a16d,t.x+sign*.35,.066,t.z+.31),b(.032,.009,.024,0xf1d29c,t.x-sign*.33,.066,t.z-.34));}
 if(t.kind==='obstacle'){parts.push(cy(.40,.40,.008,0x739e45,t.x,.066,t.z,16));}
 if(['empty','lawn','obstacle'].includes(t.kind)){const a=(t.id*2.39996)% (2*Math.PI),x=t.x+Math.cos(a)*.36,z=t.z+Math.sin(a)*.36,shade=t.kind==='lawn'?0x648f40:0x79ac48;for(let j=0;j<3;j++){const o=(j-1)*.045;parts.push(triangle([[x+o-.057,.065,z-.034],[x+o+.057,.065,z-.034],[x+o,.096,z+.039]],shade));}}


 if(t.kind==='empty'||t.kind==='lawn'){const q=t.id%5;if(q===0||q===3){const x=t.x+((q===0)?-.32:.31),z=t.z+.28;for(let j=0;j<5;j++){const a=j*Math.PI*2/5,dx=Math.cos(a),dz=Math.sin(a);parts.push(triangle([[x-dz*.022,.103,z+dx*.022],[x+dx*.062,.115,z+dz*.062],[x+dz*.022,.103,z-dx*.022]],q===0?0xfff9ec:0xffd5e0));}parts.push(cy(.019,.019,.008,0xf5c457,x,.12,z,5));}}
 // On constrained levels the four cream corner pips define buildable lots,
 // without coloring the path or interfering with coverage outlines.
 if(limitedLots&&t.kind==='empty')for(const dx of [-1,1])for(const dz of [-1,1]){parts.push(b(.12,.012,.028,0xffe4a1,t.x+dx*.38,.068,t.z+dz*.43),b(.028,.012,.12,0xffe4a1,t.x+dx*.43,.068,t.z+dz*.38));}
}return bake(parts);}
