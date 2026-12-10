// Canonical hex geometry for Tectonic Tactics. Axial q,r; cube s=-q-r.
// Pointy-top orientation; direction 0 points east, increasing clockwise in x/z.
export const HEX_DIRS=Object.freeze([[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]].map(Object.freeze));
export const MIN_HEIGHT=-2,MAX_HEIGHT=2;
export const hexKey=([q,r])=>q+','+r;
export const hexAdd=([q,r],[u,v])=>[q+u,r+v];
export const hexDistance=([q,r],[u,v])=>Math.max(Math.abs(q-u),Math.abs(r-v),Math.abs(q+r-u-v));
export const hexNeighbor=(p,d)=>hexAdd(p,HEX_DIRS[d]);
export const hexNeighbors=p=>HEX_DIRS.map(d=>hexAdd(p,d));
export const opposite=d=>(d+3)%6;
export function hexDisk(radius,center=[0,0]){
 if(!Number.isInteger(radius)||radius<0)throw new RangeError('Invalid radius');
 const result=[];
 for(let q=-radius;q<=radius;q++)for(let r=Math.max(-radius,-q-radius);r<=Math.min(radius,-q+radius);r++)result.push(hexAdd(center,[q,r]));
 return result;
}
export const hexRing=(radius,center=[0,0])=>hexDisk(radius,center).filter(p=>hexDistance(p,center)===radius);
export function hexToWorld([q,r],size=1){return [Math.sqrt(3)*size*(q+r/2),1.5*size*r];}
export function hexRound(q,r){
 const s=-q-r;let a=Math.round(q),b=Math.round(r),c=Math.round(s);
 const da=Math.abs(a-q),db=Math.abs(b-r),dc=Math.abs(c-s);
 if(da>db&&da>dc)a=-b-c;else if(db>dc)b=-a-c;
 return [a===0?0:a,b===0?0:b];
}
export function worldToHex(x,z,size=1){return hexRound((Math.sqrt(3)*x/3-z/3)/size,2*z/(3*size));}
// Deterministic centerline, not an occlusion/supercover query.
export function hexLine(a,b){
 const n=hexDistance(a,b);if(n===0)return [...[a.slice()]];
 // Consistent cube nudge resolves exact edge ties in either traversal direction.
 return Array.from({length:n+1},(_,i)=>hexRound(a[0]+(b[0]-a[0])*i/n+1e-7,a[1]+(b[1]-a[1])*i/n+1e-7));
}
export function hexFacing(a,b){
 if(hexDistance(a,b)===0)return null;
 const [x,z]=hexToWorld([b[0]-a[0],b[1]-a[1]]);
 return ((Math.round(Math.atan2(z,x)/(Math.PI/3))%6)+6)%6;
}
export const validHeight=h=>Number.isInteger(h)&&h>=MIN_HEIGHT&&h<=MAX_HEIGHT;
export const fallDamage=(from,to)=>Math.max(0,from-to-1);
// Proposed migration rule: voluntary damaging drops terminate this action.
// Reposition retains its distinct two-level climbing allowance.
export function elevationStep(from,to,{maxClimb=1}={}){
 if(!validHeight(from)||!validHeight(to))return {allowed:false,damage:0,terminal:false};
 if(to-from>maxClimb)return {allowed:false,damage:0,terminal:false};
 const damage=fallDamage(from,to);return {allowed:true,damage,terminal:damage>0};
}
// Irregular board index, independent of rectangular array stride.
export function makeHexBoard(cells){
 const coordinates=cells.map(p=>{
  if(!Array.isArray(p)||p.length!==2||!p.every(Number.isSafeInteger))throw new TypeError('Invalid axial coordinate');
  return Object.freeze([...p]);
 });
 const indices=new Map(coordinates.map((p,i)=>[hexKey(p),i]));
 if(indices.size!==coordinates.length)throw new Error('Duplicate hex');
 return Object.freeze({coordinates:Object.freeze(coordinates),index:p=>indices.get(hexKey(p))??-1,neighbors:i=>hexNeighbors(coordinates[i]).map(p=>indices.get(hexKey(p))).filter(n=>n!==undefined)});
}
