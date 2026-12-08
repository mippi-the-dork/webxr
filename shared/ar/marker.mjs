// Original single-ID square fiducial. Black=1; one-cell black border.
// This is deliberately NOT an ArUco/AprilTag decoder.
export const MARKER_BITS=['11001','00101','10110','01000','11101'];
export const MARKER_GRID=['1111111',...MARKER_BITS.map(row=>'1'+row+'1'),'1111111'];
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const area=p=>Math.abs(p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-a[1]*b[0]},0))/2;
function hull(points){
 const p=points.sort((a,b)=>a[0]-b[0]||a[1]-b[1]),half=arr=>{const r=[];for(const x of arr){while(r.length>1&&cross(r.at(-2),r.at(-1),x)<=0)r.pop();r.push(x);}return r.slice(0,-1);};
 return [...half(p),...half([...p].reverse())];
}
// Fit the four straight edges using raster boundary samples, not the jagged
// convex-hull corners. This reduces angle and distance error on oblique views.
function refine(quad,points){
 const lines=quad.map((a,i)=>{
  const b=quad[(i+1)%4],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len;
  const near=points.filter(p=>{const x=p[0]-a[0],y=p[1]-a[1],t=(x*ux+y*uy)/len;return t>.15&&t<.85&&Math.abs(x*uy-y*ux)<4;});
  if(near.length<5)return null;
  const cx=near.reduce((s,p)=>s+p[0],0)/near.length,cy=near.reduce((s,p)=>s+p[1],0)/near.length;
  let xx=0,xy=0,yy=0;for(const p of near){const x=p[0]-cx,y=p[1]-cy;xx+=x*x;xy+=x*y;yy+=y*y;}
  const theta=.5*Math.atan2(2*xy,xx-yy),nx=-Math.sin(theta),ny=Math.cos(theta),sign=nx*uy-ny*ux>0?1:-1;
  return [nx,ny,nx*cx+ny*cy+sign*.5];
 });
 if(lines.some(l=>!l))return quad;
 const out=lines.map((b,i)=>{const a=lines[(i+3)%4],d=a[0]*b[1]-a[1]*b[0];return [(a[2]*b[1]-a[1]*b[2])/d,(a[0]*b[2]-a[2]*b[0])/d];});
 return out.every((p,i)=>p.every(Number.isFinite)&&Math.hypot(p[0]-quad[i][0],p[1]-quad[i][1])<10)?out:quad;
}
export function homography(from,to){
 const rows=from.flatMap(([x,y],i)=>{const [u,v]=to[i];return [[x,y,1,0,0,0,-u*x,-u*y,u],[0,0,0,x,y,1,-v*x,-v*y,v]];});
 for(let c=0;c<8;c++){
  let k=c;for(let i=c+1;i<8;i++)if(Math.abs(rows[i][c])>Math.abs(rows[k][c]))k=i;
  [rows[c],rows[k]]=[rows[k],rows[c]];const d=rows[c][c];if(Math.abs(d)<1e-10)return null;
  for(let j=c;j<9;j++)rows[c][j]/=d;
  for(let i=0;i<8;i++)if(i!==c){const f=rows[i][c];for(let j=c;j<9;j++)rows[i][j]-=f*rows[c][j];}
 }
 const h=[...rows.map(r=>r[8]),1];return h.every(Number.isFinite)?h:null;
}
export function project(h,x,y){const d=h[6]*x+h[7]*y+1;return [(h[0]*x+h[1]*y+h[2])/d,(h[3]*x+h[4]*y+h[5])/d];}
const UNIT=[[0,0],[1,0],[1,1],[0,1]];
function threshold(gray){
 const hist=new Uint32Array(256);let sum=0;for(const v of gray){hist[v]++;sum+=v;}
 let w=0,s=0,best=0,t=0;for(let i=0;i<255;i++){w+=hist[i];s+=i*hist[i];if(!w||w===gray.length)continue;const score=w*(gray.length-w)*(s/w-(sum-s)/(gray.length-w))**2;if(score>best){best=score;t=i;}}
 return best?Math.max(20,Math.min(220,t)):null;
}
export class SquareMarkerDetector{
 detect(gray,w,h){
  if(!Number.isInteger(w)||!Number.isInteger(h)||w<50||h<50||w*h!==gray.length||w*h>1280*720)return null;
  const t=threshold(gray);if(t===null)return null;
  if(this.seen?.length!==gray.length){this.seen=new Uint8Array(gray.length);this.queue=new Int32Array(gray.length);}
  const seen=this.seen,q=this.queue;seen.fill(0);const matches=[];
  for(let i=0;i<gray.length;i++){
   if(seen[i]||gray[i]>t)continue;
   let count=1,head=0,minX=w,maxX=0,minY=h,maxY=0;q[0]=i;seen[i]=1;
   while(head<count){
    const p=q[head++],x=p%w,y=(p/w)|0;minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);
    if(x>0&&!seen[p-1]&&gray[p-1]<=t){seen[p-1]=1;q[count++]=p-1;}
    if(x<w-1&&!seen[p+1]&&gray[p+1]<=t){seen[p+1]=1;q[count++]=p+1;}
    if(y>0&&!seen[p-w]&&gray[p-w]<=t){seen[p-w]=1;q[count++]=p-w;}
    if(y<h-1&&!seen[p+w]&&gray[p+w]<=t){seen[p+w]=1;q[count++]=p+w;}
   }
   if(maxX-minX<35||maxY-minY<35||minX<2||minY<2||maxX>=w-2||maxY>=h-2||count<400||count>gray.length*.65)continue;
   const left=new Int32Array(maxY-minY+1).fill(w),right=new Int32Array(left.length).fill(-1),top=new Int32Array(maxX-minX+1).fill(h),bottom=new Int32Array(top.length).fill(-1);
   for(let j=0;j<count;j++){const p=q[j],x=p%w,y=((p/w)|0)-minY;left[y]=Math.min(left[y],x);right[y]=Math.max(right[y],x);top[x-minX]=Math.min(top[x-minX],y+minY);bottom[x-minX]=Math.max(bottom[x-minX],y+minY);}
   const pts=[];for(let y=0;y<left.length;y++)if(right[y]>=0){pts.push([left[y],y+minY],[right[y],y+minY]);}
   for(let x=0;x<top.length;x++)if(bottom[x]>=0)pts.push([x+minX,top[x]],[x+minX,bottom[x]]);
   const poly=hull([...pts]),a=area(poly);if(poly.length<4)continue;
   while(poly.length>4){let k=0,small=Infinity;for(let j=0;j<poly.length;j++){const v=Math.abs(cross(poly[(j+poly.length-1)%poly.length],poly[j],poly[(j+1)%poly.length]));if(v<small){small=v;k=j;}}poly.splice(k,1);}
   if(area(poly)<a*.89||area(poly)<1200||poly.some((p,j)=>Math.hypot(p[0]-poly[(j+1)%4][0],p[1]-poly[(j+1)%4][1])<24))continue;
   const refined=refine(poly,pts);
   for(let rot=0;rot<4;rot++){
    const corners=refined.map((_,j)=>refined[(j+rot)%4]),H=homography(UNIT,corners);if(!H)continue;
    const read=(x,y)=>{const [u,v]=project(H,x,y),ix=Math.round(u),iy=Math.round(v);return ix>=0&&ix<w&&iy>=0&&iy<h?gray[iy*w+ix]:NaN;};
    let ok=true,black=0,white=0,nb=0,nw=0;
    for(let y=0;y<7&&ok;y++)for(let x=0;x<7&&ok;x++){
     const values=[[-.19,0],[.19,0],[0,-.19],[0,.19],[0,0]].map(([a,b])=>read((x+.5+a)/7,(y+.5+b)/7));
     const bit=MARKER_GRID[y][x]==='1';if(values.some(v=>!Number.isFinite(v))||values.filter(v=>(v<=t)===bit).length<4){ok=false;break;}
     for(const v of values){if(bit){black+=v;nb++;}else{white+=v;nw++;}}
    }
    if(!ok||white/nw-black/nb<70)continue;
    for(let k=0;k<7&&ok;k++){const u=(k+.5)/7;for(const [x,y] of [[u,-.07],[u,1.07],[-.07,u],[1.07,u]])if(!(read(x,y)>t)){ok=false;break;}}
    if(ok){matches.push(corners);break;}
   }
   if(matches.length>1)return null;
  }
  return matches[0]??null;
 }
}
// Marker +X right, +Z down the printed sheet, +Y out of the paper.
// The returned matrix is a unit-scale Three/GL camera in marker coordinates.
export function markerCamera(T,corners,cal,width){
 if(!Array.isArray(corners)||corners.length!==4||corners.some(p=>p.length!==2||!p.every(Number.isFinite))||!cal||![cal.fx,cal.fy,cal.cx,cal.cy,width].every(Number.isFinite)||cal.fx<=0||cal.fy<=0||width<.02||width>1)return null;
 const points=UNIT.map(([x,y])=>[x-.5,y-.5]),H=homography(points,corners.map(([u,v])=>[(u-cal.cx)/cal.fx,(v-cal.cy)/cal.fy]));if(!H)return null;
 const a=new T.Vector3(H[0],H[3],H[6]),b=new T.Vector3(H[1],H[4],H[7]),s=2/(a.length()+b.length());if(!Number.isFinite(s)||s<=0)return null;
 const r=a.normalize(),z=b.addScaledVector(r,-b.dot(r)).normalize(),y=new T.Vector3().crossVectors(z,r).normalize(),t=new T.Vector3(H[2],H[5],1).multiplyScalar(s*width);
 if(y.lengthSq()<.9)return null;
 const m=new T.Matrix4().set(r.x,y.x,z.x,t.x,-r.y,-y.y,-z.y,-t.y,-r.z,-y.z,-z.z,-t.z,0,0,0,1),camera=m.clone().invert(),p=new T.Vector3().setFromMatrixPosition(camera);
 if(p.y<.02||p.y/p.length()<.25)return null;
 let error=0;for(let i=0;i<4;i++){const v=new T.Vector3(points[i][0]*width,0,points[i][1]*width).applyMatrix4(m);if(v.z>=0)return null;error+=(cal.cx-cal.fx*v.x/v.z-corners[i][0])**2+(cal.cy+cal.fy*v.y/v.z-corners[i][1])**2;}
 return Math.sqrt(error/4)<=2.5?camera.toArray():null;
}
