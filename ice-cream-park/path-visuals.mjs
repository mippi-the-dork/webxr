// Shared 3D, 2D and HUD visual language; no simulation state is modified.
export const PATH_IDENTITIES=Object.freeze([
 Object.freeze({letter:'A',entrance:'#75af8e',exit:'#d65d6b',name:'Path A'}),
 Object.freeze({letter:'B',entrance:'#558ecb',exit:'#e89a48',name:'Path B'})
]);
// Sand tones distinguish the four beats by lightness, not hue alone.
export const PATH_BEAT_COLORS=Object.freeze([0xeac897,0xe1bc87,0xd7af75,0xcda266]);
export const pathBeatColorHex=s=>'#'+PATH_BEAT_COLORS[((s%4)+4)%4].toString(16).padStart(6,'0');
export function gateColor(route,kind){return (PATH_IDENTITIES[route]||PATH_IDENTITIES[0])[kind];}
export const SERVICE_COLORS=Object.freeze({neutral:'#b4b4ad',good:'#9bc9a5',bad:'#e1a3a1'});
export function pathAssignment(order,choice,coneSpec){
 const counts=[0,0];for(let i=0;i<order.count;i++){const r=coneSpec(order,i,choice).route;if(r===0||r===1)counts[r]++;}
 return {counts,selectable:!!order.inputs?.some(s=>s.route==='choice'),choice:choice===1?1:0};
}
// Presentation-only sites. Their grass is hidden only while the paver is visible.
export function serviceSites(board,pathAt,deliveryPoint){
 const sites=[];
 for(const [route,r] of board.routes.entries()){
  for(const s of [-1,-2]){
   const {x,z}=pathAt(s,r),tile=board.byKey.get(x+','+z);
   if(!tile||['approach','empty','lawn'].includes(tile.kind))sites.push({kind:'approach',route,x,z,id:tile?.id});
  }
  const p=deliveryPoint(board,route);
  if(p.full)sites.push({kind:'apron',route,x:p.toX,z:p.toZ,id:board.byKey.get(p.toX+','+p.toZ)?.id});
 }
 return sites;
}
export function serviceSiteState(site,machines,apronState){
 return site.kind==='apron'?apronState(site.route):{visible:site.id===undefined||!machines[site.id],ok:undefined};
}
// Custom routes may share a preview/apron location. Draw one slab per
// coordinate even when multiple routes reference it.
export function servicePaverCells(sites){
 const cells=new Map();
 for(const site of sites){const key=site.x+','+site.z;if(!cells.has(key))cells.set(key,{x:site.x,z:site.z,id:site.id,sites:[]});cells.get(key).sites.push(site);}
 return [...cells.values()];
}
export function serviceCellState(cell,machines,apronState){
 let result={visible:false,ok:undefined};
 for(const site of cell.sites){const state=serviceSiteState(site,machines,apronState);if(state.visible&&(!result.visible||state.ok!==undefined))result=state;}
 return result;
}
export function serviceTileColor(ok){return ok===undefined?SERVICE_COLORS.neutral:ok?SERVICE_COLORS.good:SERVICE_COLORS.bad;}
// Rounded staggered stone pavers, drawn in normalized tile units. Same motif
// for the preview approach and the delivery apron, without a beat arrow.
export function paintServiceTile(c,x=0,z=0,ok=undefined){
 c.save();c.translate(x,z);
 const rr=(x,y,w,h,r,fill)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();};
 rr(-.485,-.485,.97,.97,.055,'#777b76');rr(-.46,-.46,.92,.92,.045,serviceTileColor(ok));
 const tones=['#d8dbd3','#c4c7c0','#e6e6dc','#b8bdb7','#d0d0c5'];
 for(let row=0;row<4;row++)for(let col=0;col<4;col++){
  const width=.205,px=-.43+col*.217+(row%2?.016:0),py=-.43+row*.217;
  rr(px,py+.014,width,.190,.055,'#727a735d');
  rr(px,py,width,.181,.052,tones[(row*3+col*2)%tones.length]);
  rr(px+.024,py+.019,width-.048,.031,.016,'#ffffff5c');
 }
 if(ok!==undefined){c.globalAlpha=.38;rr(-.46,-.46,.92,.92,.045,serviceTileColor(ok));}
 c.restore();
}
