// Immutable broad phase for static authored road boundaries.
// Preserve original segment ordering so equal-time contacts remain deterministic.
export function createBoundaryIndex(boundary,cellSize=18){
 if(!Number.isFinite(cellSize)||cellSize<=0)throw Error('Invalid boundary cell size');
 const segments=boundary.segments,cells=new Map(),key=(x,z)=>x+','+z,cell=v=>Math.floor(v/cellSize);
 for(let i=0;i<segments.length;i++){const {a,b}=segments[i];for(let x=cell(Math.min(a.x,b.x));x<=cell(Math.max(a.x,b.x));x++)for(let z=cell(Math.min(a.z,b.z));z<=cell(Math.max(a.z,b.z));z++){const k=key(x,z);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(i)}}
 const empty=Object.freeze([]),single=new Map();
 for(const [k,ids] of cells)single.set(k,Object.freeze(ids.map(i=>segments[i])));
 function query(x0,z0,x1,z1){
  const l=cell(x0),r=cell(x1),t=cell(z0),b=cell(z1);
  if(l===r&&t===b)return single.get(key(l,t))||empty;
  if((r-l+1)*(b-t+1)>cells.size*2)return segments;
  const ids=new Set();for(let x=l;x<=r;x++)for(let z=t;z<=b;z++)for(const i of cells.get(key(x,z))||[])ids.add(i);
  return [...ids].sort((a,b)=>a-b).map(i=>segments[i]);
 }
 return Object.freeze({query,cellSize,cellCount:cells.size,segmentCount:segments.length});
}
