// Frozen P2.3 reference; do not optimize.
// FF4: local multi-source reverse Dijkstra over a static clearance layer.
// All mutable work arrays are local to the active window. Published fields
// are immutable by interface; callers can keep an old field during rebuilds.
export function createRoadFlowFieldBuilder(layer,window,seeds,{cellCost=()=>1}={}){
 const grid=layer.grid,n=window.count;
 if(!Number.isInteger(n)||n<1||!Array.isArray(seeds)||!seeds.length)throw Error('Invalid flow field settings');
 const costs=new Float64Array(n),distance=new Float64Array(n),next=new Int32Array(n),settled=new Uint8Array(n);
 const heap=new Int32Array(n),positions=new Int32Array(n);
 distance.fill(Infinity);next.fill(-1);positions.fill(-1);
 let size=0,openCount=0,seedCount=0,settledCount=0,relaxations=0;
 for(let i=0;i<n;i++){
  const g=window.globalIndex(i);
  if(!layer.isOpen(g)){costs[i]=Infinity;continue}
  const c=cellCost(g);
  if(!(c>=1))throw Error('Flow cell cost must be at least one');
  costs[i]=c;if(Number.isFinite(c))openCount++;
 }
 const less=(a,b)=>distance[a]<distance[b]||(distance[a]===distance[b]&&a<b);
 function swap(a,b){const q=heap[a];heap[a]=heap[b];heap[b]=q;positions[heap[a]]=a;positions[heap[b]]=b}
 function push(i){let p=positions[i];if(p<0){p=size++;heap[p]=i;positions[i]=p}
  while(p>0){const parent=(p-1)>>1;if(!less(heap[p],heap[parent]))break;swap(p,parent);p=parent}
 }
 function pop(){const i=heap[0];positions[i]=-1;size--;
  if(size){heap[0]=heap[size];positions[heap[0]]=0;let p=0;
   for(;;){let q=p*2+1;if(q>=size)break;if(q+1<size&&less(heap[q+1],heap[q]))q++;if(!less(heap[q],heap[p]))break;swap(p,q);p=q}
  }return i;
 }
 for(const seed of seeds){
  const i=window.localIndex(seed.cell),c=seed.cost??0;
  if(i<0||!Number.isFinite(costs[i])||!Number.isFinite(c)||c<0)throw Error('Invalid flow destination seed');
  if(c<distance[i]){if(!Number.isFinite(distance[i]))seedCount++;distance[i]=c;next[i]=i;push(i)}
 }
 const cardinal=grid.cellSize,diagonal=cardinal*Math.SQRT2;
 function advance(maxSettled= n){
  if(!Number.isInteger(maxSettled)||maxSettled<1)throw Error('Invalid flow work budget');
  const before=settledCount,limit=before+maxSettled;
  while(size&&settledCount<limit){
  const i=pop(),g=window.globalIndex(i);settled[i]=1;settledCount++;
  for(let d=0;d<8;d++){
   const neighbor=layer.neighbor(g,d);
   if(neighbor<0)continue;
   const j=window.localIndex(neighbor);
   if(j<0||settled[j]||!Number.isFinite(costs[j]))continue;
   // Symmetric edge cost, positive even when both cells are inexpensive.
   const candidate=distance[i]+(d<4?cardinal:diagonal)*(costs[i]+costs[j])*.5;
   if(candidate<distance[j]){distance[j]=candidate;next[j]=i;push(j);relaxations++}
  }
 }
  return settledCount-before;
 }
 const local=g=>window.localIndex(g);
 function status(g){const i=local(g);return i<0?'outside':!Number.isFinite(costs[i])?'blocked':settled[i]?next[i]===i?'destination':'reachable':size?'pending':'unreachable'}
 function nextCell(g){const i=local(g);return i>=0&&settled[i]?window.globalIndex(next[i]):-1}
 function direction(g){const j=nextCell(g);if(j<0||j===g)return null;
  const a=grid.center(g),b=grid.center(j),length=Math.hypot(b.x-a.x,b.z-a.z);
  return {x:(b.x-a.x)/length,z:(b.z-a.z)/length,cell:j};
 }
 function snapshot(){return Object.freeze({layer,window,complete:size===0,openCount,seedCount,settledCount,relaxations,
  unreachableCount:size===0?openCount-settledCount:null,
  status,nextCell,direction,distance:g=>{const i=local(g);return i>=0&&settled[i]?distance[i]:Infinity},
  bytes:costs.byteLength+distance.byteLength+next.byteLength+settled.byteLength+heap.byteLength+positions.byteLength})}
 // A snapshot is only published when the builder will no longer mutate it.
 let sealed=false;
 return Object.freeze({advance(budget){if(sealed)throw Error('Flow builder sealed');return advance(budget)},complete:()=>size===0,progress:()=>({settledCount,openCount}),finish(){if(size)throw Error('Flow field unfinished');sealed=true;return snapshot()},stop(){sealed=true;return snapshot()}});
}
export function createRoadFlowField(layer,window,seeds,{cellCost=()=>1,maxSettled=window.count}={}){
 if(!Number.isInteger(maxSettled)||maxSettled<1||maxSettled>window.count)throw Error('Invalid flow field settings');
 const b=createRoadFlowFieldBuilder(layer,window,seeds,{cellCost});b.advance(maxSettled);return b.stop();
}
