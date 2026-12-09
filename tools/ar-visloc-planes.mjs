// Research-only gravity-constrained horizontal support. +Z up. No inferred continuous surface.
export function horizontalSupport(flat){
 if(!Array.isArray(flat)||flat.length%3||flat.length>6000||!flat.every(Number.isFinite))throw Error('Invalid landmark cloud');
 const pts=[];for(let i=0;i<flat.length;i+=3)pts.push(flat.slice(i,i+3));
 const candidates=[];
 for(const seed of pts){
  let group=pts.filter(p=>Math.abs(p[2]-seed[2])<=.02);
  if(group.length<8)continue;
  const h=group.map(p=>p[2]).sort((a,b)=>a-b)[Math.floor(group.length/2)];
  group=pts.filter(p=>Math.abs(p[2]-h)<=.02);
  const xs=group.map(p=>p[0]),ys=group.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  if(x1-x0<.2||y1-y0<.2)continue;
  const cells=new Set(group.map(p=>Math.min(3,Math.floor(4*(p[0]-x0)/(x1-x0)))+4*Math.min(3,Math.floor(4*(p[1]-y0)/(y1-y0)))));
  const quadrants=new Set(group.map(p=>Number(p[0]>(x0+x1)/2)+2*Number(p[1]>(y0+y1)/2)));
  if(cells.size<6||quadrants.size<4)continue;
  const sorted=group.map(p=>[p[0],p[1]]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  const half=list=>{const out=[];for(const p of list){while(out.length>=2&&cross(out.at(-2),out.at(-1),p)<=0)out.pop();out.push(p);}return out.slice(0,-1);};
  const hull=half(sorted).concat(half([...sorted].reverse()));
  const area=Math.abs(hull.reduce((s,p,i)=>{const q=hull[(i+1)%hull.length];return s+p[0]*q[1]-p[1]*q[0];},0))/2;
  if(area<.04)continue;
  const residual=Math.sqrt(group.reduce((s,p)=>s+(p[2]-h)**2,0)/group.length);
  const c={heightM:h,count:group.length,extentX:x1-x0,extentY:y1-y0,cells:cells.size,areaM2:area,residualM:residual,hull};
  const old=candidates.findIndex(v=>Math.abs(v.heightM-h)<.04);
  if(old<0)candidates.push(c);else if(c.count>candidates[old].count)candidates[old]=c;
 }
 return candidates.sort((a,b)=>b.count-a.count).slice(0,5);
}
export function planeFixtures(){
 const grid=Array.from({length:25},(_,i)=>[(i%5)*.075,Math.floor(i/5)*.075,1+.004*Math.sin(i)]).flat();
 const a=horizontalSupport(grid);if(a.length!==1||a[0].areaM2<.08||Math.abs(a[0].heightM-1)>.005)throw Error('Horizontal plane fixture');
 const wall=Array.from({length:25},(_,i)=>[0,(i%5)*.075,Math.floor(i/5)*.075]).flat();
 const line=Array.from({length:25},(_,i)=>[i*.02,i*.02,1]).flat();
 if(horizontalSupport(wall).length||horizontalSupport(line).length||horizontalSupport(grid.slice(0,21)).length)throw Error('Degenerate support accepted');
 return 'Horizontal support fixtures passed';
}
