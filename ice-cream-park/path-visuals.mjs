// Shared 3D, 2D and HUD visual language; no simulation state is modified.
export const PATH_IDENTITIES=Object.freeze([
 Object.freeze({letter:'A',color:'#287e88',light:'#d7eff0',name:'Path A',marks:1}),
 Object.freeze({letter:'B',color:'#80519a',light:'#efdef8',name:'Path B',marks:2})
]);
export const SERVICE_COLORS=Object.freeze({neutral:'#b4b4ad',good:'#9bc9a5',bad:'#e1a3a1'});
export function pathAssignment(order,choice,coneSpec){
 const counts=[0,0];for(let i=0;i<order.count;i++){const r=coneSpec(order,i,choice).route;if(r===0||r===1)counts[r]++;}
 return {counts,selectable:!!order.inputs?.some(s=>s.route==='choice'),choice:choice===1?1:0};
}
// Marks sit toward the side of the path so the beat arrow and cart outlines
// remain intact. One dash = A, two short dashes = B, independent of color.
export function laneMarks(route,dx,dz){
 const n=PATH_IDENTITIES[route].marks,marks=[];
 for(const side of [-1,1])for(let i=0;i<n;i++){
  const along=n===1?0:(i===0?-.13:.13);
  marks.push({x:dx*along-dz*side*.33,z:dz*along+dx*side*.33,w:dx?(n===1?.34:.19):.065,h:dx?.065:(n===1?.34:.19)});
 }
 return marks;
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
