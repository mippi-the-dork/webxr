import {miniatureDetail,equipmentDetail} from './hex-miniature-detail.mjs?v=hex-100';
// Shared procedural art; all geometry/materials are cached for inexpensive rebuilds.
export const CLASS_ART={
 vanguard:{color:0x286f92,accent:0xfff1e6,letter:'V',icon:'sword',shape:'sword-and-shield'},
 ranger:{color:0x0a6f73,accent:0xa4d7c8,letter:'R',icon:'bow',shape:'hood-and-bow'},
 geomancer:{color:0x9270b8,accent:0xffe3f1,letter:'G',icon:'crystal',shape:'robe-and-staff'},
 bulwark:{color:0xd95d59,accent:0xfff1e6,letter:'B',icon:'shield',shape:'tower-shield'},
 marksman:{color:0xc77959,accent:0xffc9a9,letter:'M',icon:'crossbow',shape:'crossbow'}
};
export const CARDINALS=[{label:'N',x:0,z:-3.73,face:0,arrow:'↑'},{label:'E',x:3.73,z:0,face:1,arrow:'→'},{label:'S',x:0,z:3.73,face:2,arrow:'↓'},{label:'W',x:-3.73,z:0,face:3,arrow:'←'}];
const BOSS_ART={miresovereign:{color:0x52684a,accent:0xb3d492,letter:'M'},drownedcolossus:{color:0x3d686d,accent:0x94d9d2,letter:'D'},fallenarchitect:{color:0x83725c,accent:0xe3bc75,letter:'F'},oathkeeper:{color:0x514f69,accent:0xf1d18a,letter:'O'}};
export const tokenArt=u=>({...CLASS_ART[({shaper:'geomancer',medic:'geomancer',assassin:'ranger',pikeman:'vanguard',saboteur:'ranger',bombardier:'marksman',geomguard:'bulwark'})[u.kind]??u.kind],...({shaper:{color:0x8062a0,accent:0xc6a6ff,letter:'E'},medic:{color:0x487e71,accent:0xd0f5d5,letter:'M'},assassin:{color:0x424c65,accent:0xcaa1e7,letter:'A'},pikeman:{color:0x986a4d,accent:0xffd6a0,letter:'P'},saboteur:{color:0x6d8050,accent:0xd9e5a1,letter:'S'},bombardier:{color:0x9d5b47,accent:0xffbd84,letter:'B'},geomguard:{color:0x69737b,accent:0xb8d5dc,letter:'G'}}[u.kind]??{}),...(u.role==='warden'?{color:0x4c596b,accent:0xffcf72,letter:'W'}:u.role==='oracle'?{color:0x6c4caa,accent:0x8fe9f5,letter:'O'}:u.role==='titan'?{color:0x675a49,accent:0xed8358,letter:'T'}:u.role==='breaker'?{color:0x8d4232,accent:0xe4a45c,letter:'B'}:u.role==='hunter'?{color:0x9a713e,accent:0xffd696,letter:'H'}:u.role==='sentinel'?{letter:'S'}:u.role==='skirmisher'?{letter:'K'}:{}),...(BOSS_ART[u.role]??{})});
export function terrainArt(h,surface,parity){
 const ground=[[[0x73a99b,0x7eafa0],0x54837d],[[0xa8c6aa,0xb4cdb5],0x7eaa9a],[[0xe5ddc9,0xf0e7d6],0xb6b7a1]][h];
 if(surface==='mud')return {cap:parity%2?0xc79075:0xb77e65,side:0x966d5a,accent:0xffc5a7};
 return {cap:surface==='water'?0x0a6f73:ground[0][parity%2],side:surface==='water'?0x275f66:ground[1],accent:surface==='water'?0x91d7d0:0xd9e4cd};
}
export function createArt(T,mesh){
 const wallHex=new T.CylinderGeometry(1,1,1,6),box=new T.BoxGeometry(1,1,1),helm=new T.IcosahedronGeometry(1,1),pauldron=new T.DodecahedronGeometry(1,0),ball=new T.IcosahedronGeometry(1,0),cone=new T.ConeGeometry(1,1,6),cylinder=new T.CylinderGeometry(1,1,1,8),robe=new T.CylinderGeometry(.57,1,1,8),bow=new T.TorusGeometry(1,.13,5,12,Math.PI),crystal=new T.OctahedronGeometry(1);
 // Shared painted surface textures and one shadow plane per miniature.
 const plaques=new Map(),surfaces=new Map();
 const surfaceGeo=new T.PlaneGeometry(.91,.91).rotateX(-Math.PI/2);
 const shadowGeo=new T.PlaneGeometry(.88,.88).rotateX(-Math.PI/2);
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=64;
 const sc=shadowCanvas.getContext('2d'),gradient=sc.createRadialGradient(32,32,5,32,32,31);
 gradient.addColorStop(0,'rgba(15,24,18,.44)');gradient.addColorStop(.52,'rgba(15,24,18,.28)');gradient.addColorStop(1,'rgba(15,24,18,0)');
 sc.fillStyle=gradient;sc.fillRect(0,0,64,64);
 const shadowTexture=new T.CanvasTexture(shadowCanvas);
 const shadowMaterial=new T.MeshBasicMaterial({map:shadowTexture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
 function shadow(group){const m=new T.Mesh(shadowGeo,shadowMaterial);m.position.y=.013;m.userData.decorative=true;group.add(m);}
 function paintedSurface(style,water){
  const k=style.cap+':'+water;if(surfaces.has(k))return surfaces.get(k);
  const cv=document.createElement('canvas');cv.width=cv.height=128;const ctx=cv.getContext('2d');
  ctx.fillStyle='#'+style.cap.toString(16).padStart(6,'0');ctx.fillRect(0,0,128,128);
  let n=style.cap;const rand=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
  for(let j=0;j<110;j++){const x=rand()*128,y=rand()*128;ctx.fillStyle=j%2?'rgba(255,241,230,.085)':'rgba(10,111,115,.065)';ctx.fillRect(x,y,2+rand()*9,1+rand()*3);}
  if(water){ctx.strokeStyle='rgba(206,245,235,.22)';ctx.lineWidth=1.5;for(let j=0;j<8;j++){const x=rand()*100,y=rand()*128;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+10,y-3,x+24,y);ctx.stroke();}}
  else {for(let j=0;j<8;j++){const x=rand()*128,y=rand()*128;ctx.strokeStyle=j%2?'rgba(255,241,230,.23)':'rgba(10,111,115,.18)';ctx.beginPath();ctx.moveTo(x-2,y+3);ctx.lineTo(x,y);ctx.lineTo(x+2,y+3);ctx.stroke();}}
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
  const mat=new T.MeshStandardMaterial({map:tex,roughness:water?.58:.94});surfaces.set(k,mat);return mat;
 }

 const put=(p,g,c,x,y,z,sx,sy,sz)=>mesh(g,c,p,x,y,z,sx,sy,sz);
 function compass(board){
  // Arrows are fixed to board coordinates; letters face the viewer.
  for(const d of CARDINALS){
   put(board,box,0x174f55,d.x,.075,d.z,.43,.1,.43);
   if(!plaques.has(d.label)){
    const cv=document.createElement('canvas');cv.width=cv.height=128;const ctx=cv.getContext('2d');
    ctx.fillStyle='#fff1e6';ctx.textAlign='center';ctx.font='bold 90px system-ui';ctx.textBaseline='middle';ctx.fillText(d.label,64,67);
    const texture=new T.CanvasTexture(cv);texture.colorSpace=T.SRGBColorSpace;plaques.set(d.label,new T.SpriteMaterial({map:texture,transparent:true,depthWrite:false}));
   }
   const m=new T.Sprite(plaques.get(d.label));m.scale.set(.35,.35,1);m.position.set(d.x,.30,d.z);board.add(m);
   const dx=Math.sign(d.x),dz=Math.sign(d.z);const arrow=put(board,cone,0xfff1e6,d.x+dx*.13,.15,d.z+dz*.13,.09,.15,.09);arrow.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(dx,0,dz));
  }
 }
 function ground(group,style,t,i){
  put(group,box,style.cap,0,-.027,0,.94,.07,.94);
  const surface=new T.Mesh(surfaceGeo,paintedSurface(style,t.surface==='water'));surface.position.y=.009;group.add(surface);
  // Keep raised decoration in the corner, clear of the central unit base.
  if(t.surface!=='water'&&i%7===0){put(group,ball,0x91927b,.34,.025,-.32,.07,.035,.055);}

 }
 function hexDecoration(group,kind){if(kind==='stones'){put(group,ball,0x919685,.38,.045,.13,.075,.055,.065);put(group,ball,0xb0ab94,.30,.028,.24,.045,.035,.05);}else{for(const [x,z,r] of [[.34,.19,-.22],[.39,.12,.18],[.29,.23,-.1]]){const blade=put(group,cone,0x527c59,x,.065,z,.025,.12,.025);blade.rotation.z=r;}}}
 function wall(group){
  // Six-sided masonry follows the same footprint and orientation as the hex terrain.
  // Cached geometry: one wall family shared by all redraws.
  const geo=wallHex;
  put(group,geo,0x778b87,0,.41,0,.46,.82,.46);
  put(group,geo,0xb8b9a4,0,.86,0,.51,.12,.51);
  put(group,geo,0xd4cdb5,0,.935,0,.485,.035,.485);
  for(const h of [.22,.62])put(group,geo,0x53635d,0,h,0,.463,.025,.463);
  put(group,geo,0x888a77,0,.42,0,.47,.045,.47);
  for(let face=0;face<6;face++){const angle=(face+.5)*Math.PI/3,r=.46*Math.cos(Math.PI/6)+.008;for(const [height,shift] of [[.12,-.10],[.32,.10],[.52,-.10],[.72,.10]]){const joint=put(group,box,0x53635d,Math.sin(angle)*r+Math.cos(angle)*shift,height,Math.cos(angle)*r-Math.sin(angle)*shift,.022,.15,.015);joint.rotation.y=angle;}}
 }
 function miniatureParts(turn,u){
  const art=tokenArt(u),armor=art.color,accent=art.accent,leather=0x554332,skin=0xe4b994,metal=0xc4cdce;
  // Distinct equipment and silhouette, not just palette swaps.
  const special=['shaper','medic','assassin','pikeman','saboteur','bombardier','geomguard'].includes(u.kind);
  if(special){
   const kind=u.kind,armored=['pikeman','geomguard'].includes(kind),wide=kind==='geomguard',hood=['assassin','saboteur'].includes(kind);
   const bodyWidth=wide?.39:kind==='bombardier'?.33:.25;
   for(const x of [-.095,.095])put(turn,box,leather,x,.12,0,.13,.19,.17);
   put(turn,armored?box:robe,armor,0,.36,0,bodyWidth,.39,.27);
   put(turn,box,accent,0,.28,-.145,bodyWidth,.045,.035);
   put(turn,ball,armored?metal:hood?armor:skin,0,.64,0,.18,.18,.17);
   if(hood){put(turn,ball,skin,0,.61,-.13,.105,.08,.05);put(turn,box,0x30383b,0,.62,-.174,.09,.023,.02);}
   else if(armored)put(turn,box,0x354448,0,.64,-.145,.20,.04,.035);
   else put(turn,cone,armor,0,.79,0,.21,.24,.21);
   for(const x of [-.18,.18]){put(turn,box,armor,x,.43,0,wide?.18:.10,.20,.14);put(turn,box,armored?metal:skin,x,.32,-.07,.085,.08,.09);}
   if(kind==='pikeman'){
    const shaft=put(turn,cylinder,leather,.24,.55,-.13,.027,1.01,.027);shaft.rotation.x=-.23;
    const head=put(turn,cone,metal,.24,1.08,-.25,.078,.24,.078);head.rotation.x=-.23;
    put(turn,box,accent,.24,.93,-.21,.10,.04,.08);
    put(turn,box,metal,-.19,.37,-.20,.20,.27,.055);
   }else if(kind==='geomguard'){
    for(const x of [-.22,.22]){put(turn,box,armor,x,.53,0,.20,.19,.25);put(turn,crystal,accent,x,.66,0,.08,.10,.08);}
    put(turn,box,metal,-.16,.40,-.24,.36,.49,.08);put(turn,crystal,accent,-.16,.43,-.295,.105,.16,.035);
    put(turn,box,leather,.26,.43,-.09,.065,.46,.065);put(turn,box,armor,.26,.68,-.09,.24,.17,.19);
   }else if(kind==='assassin'){
    for(const x of [-.26,.26]){const dagger=put(turn,box,metal,x,.40,-.13,.045,.30,.035);dagger.rotation.z=x<0?-.42:.42;put(turn,box,accent,x,.29,-.13,.11,.04,.05);}
    put(turn,robe,armor,0,.36,.15,.25,.38,.10);
   }else if(kind==='saboteur'){
    put(turn,box,leather,.23,.42,-.14,.09,.08,.37);put(turn,box,accent,.23,.42,-.28,.33,.045,.055);
    for(const x of [-.14,0,.14])put(turn,ball,accent,x,.32,.16,.067,.09,.065);
   }else if(kind==='bombardier'){
    put(turn,box,leather,0,.43,.19,.31,.36,.19);
    for(const x of [-.10,.10])put(turn,ball,0x444849,x,.66,.19,.11,.11,.11);
    put(turn,ball,0x444849,.25,.42,-.14,.135,.135,.135);put(turn,box,accent,.25,.57,-.14,.035,.11,.035);
   }else{
    put(turn,box,leather,.25,.45,-.07,.055,.78,.055);
    if(kind==='medic'){put(turn,box,accent,.25,.85,-.07,.18,.055,.055);put(turn,box,accent,.25,.85,-.07,.055,.18,.055);put(turn,box,accent,0,.42,-.15,.15,.04,.035);put(turn,box,accent,0,.42,-.15,.04,.15,.035);}
    else {put(turn,crystal,accent,.25,.9,-.07,.16,.23,.16);put(turn,crystal,accent,-.20,.40,-.12,.11,.15,.11);}
   }
   return;
  }
  const heavy=u.kind==='vanguard'||u.kind==='bulwark',archer=u.kind==='ranger'||u.kind==='marksman';
  // Broad heraldic shapes read at tabletop distance; decoration stays on the miniature.
  if(heavy)put(turn,box,armor,0,.35,.16,.37,.42,.065);
  if(u.kind==='geomancer')put(turn,robe,accent,0,.20,0,.30,.065,.29);
  put(turn,box,leather,-.10,.13,0,.14,.18,.18);put(turn,box,leather,.10,.13,0,.14,.18,.18);
  put(turn,heavy?box:robe,armor,0,.37,0,heavy?.33:.26,.39,heavy?.24:.25);
  put(turn,box,accent,0,.28,-.125,.28,.065,.045);
  put(turn,box,leather,0,.28,.015,.30,.065,.25);
  put(turn,box,accent,0,.28,-.145,.075,.075,.035);
  if(!heavy){put(turn,box,armor,-.14,.43,-.02,.10,.23,.12);put(turn,box,skin,-.14,.31,-.055,.075,.08,.08);put(turn,box,armor,.14,.43,-.02,.10,.23,.12);put(turn,box,skin,.14,.31,-.055,.075,.08,.08);}

  if(heavy){
   put(turn,helm,0xa6b8bc,0,.66,0,.20,.21,.18);put(turn,box,0x65777b,0,.76,-.03,.12,.09,.24);
   put(turn,box,0x3b464b,0,.645,-.145,.23,.055,.06);
   put(turn,box,metal,0,.59,-.155,.055,.10,.04);
   put(turn,box,accent,0,.42,-.13,.12,.12,.025);
   put(turn,pauldron,metal,-.19,.50,0,.115,.10,.145);put(turn,pauldron,metal,.19,.50,0,.115,.10,.145);
   put(turn,box,armor,-.19,.46,0,.12,.14,.20);put(turn,box,armor,.19,.46,0,.12,.14,.20);
   // Tower shield is visibly taller and broader than the Vanguard's round shield.
   const shield=u.kind==='bulwark'?put(turn,box,metal,-.15,.34,-.24,.37,.51,.08):put(turn,cylinder,metal,-.17,.36,-.23,.20,.06,.20);
   if(u.kind==='vanguard')shield.rotation.x=Math.PI/2;
   if(u.role==='warden'){for(const x of [-.12,0,.12])put(turn,cone,accent,x,.84,0,.055,.17,.055);put(turn,box,accent,-.15,.35,-.34,.30,.38,.035);}
   if(u.role==='titan'){for(const x of [-.21,.21])put(turn,box,armor,x,.54,0,.21,.19,.28);put(turn,box,metal,.24,.71,-.08,.32,.23,.22);}
   // Four boss silhouettes fit the existing miniature footprint and label height.
   if(u.role==='miresovereign'){
    for(const [x,z,tilt] of [[-.15,0,-.24],[0,.02,0],[.15,0,.24]]){const reed=put(turn,cone,accent,x,.86,z,.037,.24,.037);reed.rotation.z=tilt;}
    for(const x of [-.20,.20]){put(turn,pauldron,armor,x,.53,.02,.16,.12,.17);put(turn,ball,0x78945b,x,.62,.04,.065,.055,.075);}
    put(turn,box,0x324c3f,-.15,.35,-.315,.29,.40,.026);for(const x of [-.23,-.15,-.07])put(turn,crystal,accent,x,.36,-.34,.025,.14,.018);
   }
   if(u.role==='drownedcolossus'){
    for(const x of [-.23,.23]){put(turn,box,armor,x,.53,0,.19,.20,.25);put(turn,box,0x819e9a,x,.65,0,.15,.045,.23);}
    put(turn,box,0x32565a,.24,.65,-.08,.29,.17,.20);for(const x of [.13,.24,.35])put(turn,box,accent,x,.65,-.193,.035,.10,.025);
    put(turn,box,armor,-.15,.34,-.32,.32,.43,.035);put(turn,box,accent,-.15,.35,-.35,.26,.06,.022);
   }
   if(u.role==='fallenarchitect'){
    put(turn,box,armor,0,.83,0,.28,.09,.21);put(turn,box,accent,0,.91,0,.16,.065,.16);
    for(const x of [-.21,.21]){put(turn,box,armor,x,.54,0,.15,.16,.23);put(turn,box,accent,x,.635,0,.13,.035,.18);}
    put(turn,box,0x564c42,-.15,.34,-.32,.30,.44,.033);for(const y of [.21,.34,.47])put(turn,box,accent,-.15,y,-.35,.23,.035,.025);
   }
   if(u.role==='oathkeeper'){
    for(const x of [-.12,.12])put(turn,cone,accent,x,.85,0,.052,.19,.052);
    put(turn,box,armor,-.15,.34,-.32,.32,.46,.038);put(turn,box,accent,-.15,.34,-.35,.052,.35,.024);put(turn,box,accent,-.15,.39,-.35,.24,.052,.024);
    for(const x of [-.20,.20])put(turn,pauldron,accent,x,.55,0,.13,.08,.15);
   }
   if(u.role==='sentinel')put(turn,box,accent,0,.83,0,.075,.12,.29);
   if(u.role==='breaker'){for(const x of [-.19,.19])put(turn,cone,metal,x,.58,0,.09,.19,.09);put(turn,box,accent,-.15,.35,-.33,.24,.16,.035);put(turn,box,metal,.24,.66,-.08,.22,.13,.14);}
   put(turn,box,accent,-.15,.35,-.292,.07,.23,.03);
   if(u.kind==='vanguard')put(turn,ball,accent,-.17,.36,-.28,.09,.09,.035);
   put(turn,box,0xa8b8bd,.24,.48,-.08,.085,.48,.045);put(turn,box,0xe8e8d9,.24,.49,-.108,.024,.43,.012);put(turn,cone,metal,.24,.75,-.08,.048,.12,.036);
   put(turn,box,accent,.24,.23,-.08,.17,.05,.07);put(turn,box,leather,.24,.17,-.08,.055,.10,.055);
   put(turn,box,armor,0,.37,.14,.27,.35,.055);
  }else if(archer){
   put(turn,helm,armor,0,.66,0,.215,.245,.20);put(turn,ball,skin,0,.61,-.14,.115,.11,.045);
   const cloak=put(turn,robe,u.kind==='ranger'?0x174e50:0x875541,0,.37,.13,.32,.43,.13);cloak.rotation.x=-.10;
   put(turn,box,leather,.14,.44,.15,.10,.27,.10);
   if(u.kind==='ranger'){for(const dx of [-.024,.024])put(turn,box,accent,.14+dx,.62,.15,.018,.13,.018);}
   put(turn,box,0x3d4231,0,.625,-.182,.075,.025,.02);
   put(turn,box,accent,0,.53,-.12,.07,.07,.04);
   if(u.kind==='ranger'){const b=put(turn,bow,0xc69a62,.26,.46,-.10,.235,.32,.20);b.rotation.y=Math.PI/2;b.rotation.z=-Math.PI/2;put(turn,box,0xe8dfbf,.26,.46,-.10,.015,.57,.015);}
   else{put(turn,box,leather,.25,.42,-.13,.10,.10,.45);put(turn,box,accent,.25,.42,-.29,.42,.06,.07);}
   if(u.role==='oracle'){put(turn,crystal,accent,0,.92,0,.13,.18,.13);put(turn,crystal,accent,.25,.53,-.29,.12,.10,.12);}
   if(u.role==='skirmisher')put(turn,box,accent,0,.68,.15,.25,.08,.11);
   if(u.role==='hunter'){const feather=put(turn,box,accent,.13,.82,.02,.05,.25,.035);feather.rotation.z=-.35;put(turn,box,0x554332,.25,.48,-.26,.09,.08,.18);put(turn,box,accent,.25,.53,-.20,.045,.045,.11);}
  }else{
   put(turn,helm,skin,0,.64,0,.15,.17,.15);put(turn,cone,armor,0,.80,0,.25,.32,.25);put(turn,cylinder,accent,0,.69,0,.25,.035,.25);
   put(turn,box,leather,.27,.47,-.05,.06,.86,.06);put(turn,crystal,0xc9b1f4,.27,.98,-.05,.15,.23,.15);put(turn,crystal,accent,.27,1.04,-.05,.065,.10,.065);
   put(turn,cylinder,accent,.27,.78,-.05,.075,.055,.075);
   put(turn,box,0xd9d4ba,0,.56,-.115,.14,.13,.05);
   put(turn,box,accent,0,.40,-.13,.075,.075,.035);
   put(turn,box,accent,0,.16,-.17,.22,.045,.035);
  }
 }
 function miniature(turn,u){
  miniatureParts(turn,u);
  // Broad painted accents, kept deliberately sparse at gameplay distance.
  const {color,accent}=tokenArt(u),heavy=['vanguard','bulwark','pikeman','geomguard'].includes(u.kind);
  if(heavy){put(turn,box,0x6e7d7a,0,.25,-.135,.28,.045,.045);put(turn,pauldron,accent,0,.43,-.15,.065,.065,.028);}
  else{put(turn,box,0x594735,0,.26,-.13,.25,.055,.045);put(turn,box,accent,0,.26,-.16,.07,.07,.025);}
  if(u.kind==='vanguard'){put(turn,box,0x286f92,-.17,.36,-.307,.23,.23,.018);put(turn,crystal,0xffe3ad,-.17,.36,-.329,.07,.10,.025);}
  if(u.kind==='bulwark'){put(turn,box,0x743d3d,-.15,.34,-.30,.29,.39,.025);put(turn,box,accent,-.15,.34,-.322,.065,.32,.016);}
  if(u.kind==='geomancer'){put(turn,robe,0x68518c,0,.24,0,.31,.16,.28);put(turn,crystal,accent,0,.44,-.17,.055,.08,.025);}
  if(u.kind==='ranger'){put(turn,box,0x9dbb97,-.10,.51,.17,.08,.21,.035);}
  if(u.kind==='bombardier'){put(turn,box,accent,0,.40,.30,.23,.04,.03);}
  if(u.kind==='saboteur'){put(turn,box,0x485b3b,0,.48,.16,.25,.15,.05);}
  // Sculpted trim and equipment accents use existing cached primitives.
  const detail=miniatureDetail(u.kind),equipment=equipmentDetail(u.kind);
  if(detail.family==='armor'){
   for(const x of [-.10,.10]){put(turn,box,detail.boots,x,.115,-.077,.115,.115,.05);put(turn,box,detail.trim,x,.19,-.075,.10,.035,.045);}
   put(turn,box,detail.trim,0,.36,-.145,.22,.038,.028);
   put(turn,box,detail.trim,0,.48,-.128,.21,.035,.025);
  }else if(detail.family==='scout'){
   const strap=put(turn,box,detail.boots,0,.43,-.153,.045,.27,.035);strap.rotation.z=.55;
   put(turn,box,detail.trim,-.09,.29,-.16,.065,.085,.055);
   put(turn,box,detail.boots,.085,.29,-.155,.07,.085,.055);
  }else{
   for(const x of [-.085,.085])put(turn,box,detail.trim,x,.19,-.146,.035,.14,.025);
   put(turn,crystal,accent,0,.46,-.17,.05,.08,.025);
  }
  if(equipment==='roundShield'){const rim=put(turn,cylinder,0x87999a,-.17,.36,-.236,.205,.025,.205);rim.rotation.x=Math.PI/2;put(turn,ball,0xe8e8d9,-.17,.36,-.345,.048,.048,.026);}
  if(equipment==='towerShield'){for(const x of [-.30,0])put(turn,box,0x87999a,x,.34,-.334,.022,.45,.022);for(const y of [.13,.55])put(turn,box,0x87999a,-.15,y,-.334,.31,.025,.022);}
  if(equipment==='bow'){for(const y of [.23,.69])put(turn,ball,detail.trim,.26,y,-.10,.035,.045,.035);put(turn,box,detail.boots,.26,.46,-.10,.047,.10,.047);}
  if(equipment==='crossbow'){put(turn,box,0x87999a,.25,.45,-.25,.31,.035,.045);put(turn,box,detail.trim,.25,.49,-.13,.055,.035,.25);}
  if(equipment==='crystalStaff'||equipment==='mendingStaff'){const x=u.kind==='geomancer'?.27:.25,z=u.kind==='geomancer'?-.05:-.07;for(const y of [.57,.72])put(turn,cylinder,detail.trim,x,y,z,.065,.035,.065);}
  if(equipment==='pike'){put(turn,cylinder,detail.trim,.24,.77,-.18,.04,.055,.04);}
  if(equipment==='hammer'){put(turn,box,0x87999a,.26,.68,-.09,.25,.055,.20);}
  if(equipment==='daggers'){for(const x of [-.26,.26])put(turn,box,detail.trim,x,.29,-.13,.12,.035,.055);}
  if(equipment==='bomb'){put(turn,cylinder,detail.trim,.25,.55,-.14,.06,.035,.06);}
  const groups={};
  const collect=(slot,pivot,filter)=>{const parts=turn.children.filter(filter);if(!parts.length)return;const g=new T.Group();g.position.set(...pivot);turn.add(g);for(const part of parts){part.position.sub(g.position);g.add(part);}groups[slot]=g;};
  if(['vanguard','bulwark'].includes(u.kind)){collect('blade',[.24,.23,-.08],n=>n.position.x>.21&&Math.abs(n.position.z+.08)<.045&&n.position.y<=.82);collect('shield',[-.16,.35,-.23],n=>n.position.x<-.08&&n.position.z<-.21);}
  else if(u.kind==='pikeman'){collect('blade',[.24,.4,-.13],n=>n.position.x>.20&&n.position.y>=.5);}
  else if(u.kind==='geomguard'){collect('shield',[-.16,.40,-.24],n=>n.position.x<-.08&&n.position.z<-.21);collect('blade',[.26,.43,-.09],n=>n.position.x>.24&&n.position.y>=.4&&Math.abs(n.position.z+.09)<.05);}
  else if(['ranger','marksman','saboteur'].includes(u.kind)){collect('bow',[.24,.42,-.10],n=>n.position.x>.20&&n.position.z<-.06&&(u.kind==='ranger'?n.position.y>=.22&&n.position.y<=.70:n.position.y>=.38&&n.position.y<.60));}
  else if(['geomancer','shaper','medic'].includes(u.kind)){collect('staff',[.25,.4,-.06],n=>n.position.x>.22&&n.position.y>=.4);}
  else if(u.kind==='assassin'){collect('blade',[.26,.29,-.13],n=>n.position.x>.23&&n.position.z<-.09);}
  turn.userData.weaponGroups=groups;
 }
 return {compass,ground,wall,miniature,shadow,hexDecoration};
}
