import {buildRoadGraph,scaleRoadPaths} from './road-graph.mjs';
// Pure path sampler; SVG DOM adapter resolves Illustrator styles and transforms.
const num=/[-+]?(?:\d*\.\d+|\d+\.?\d*)(?:[eE][-+]?\d+)?/g;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const mid=(a,b)=>({x:(a.x+b.x)/2,z:(a.z+b.z)/2});
export function samplePath(d,{error=.08}={}){
 const tokens=d.match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+\.?\d*)(?:[eE][-+]?\d+)?/g)||[]; // retain exponent within numeric token
 const paths=[];let i=0,cmd='',p={x:0,z:0},start=p,points=[],last=null,prev='';
 const finish=closed=>{if(points.length>1)paths.push({points,closed});points=[]};
 const read=()=>{const n=Number(tokens[i++]);if(!Number.isFinite(n))throw Error('Invalid SVG path parameter');return n};
 const point=rel=>{const x=read(),z=read();return {x:x+(rel?p.x:0),z:z+(rel?p.z:0)}};
 const push=q=>{if(!points.length||dist(points.at(-1),q)>1e-9)points.push(q);if(points.length>10000)throw Error('Path sample limit exceeded')};
 function cubic(a,b,c,d,depth=0){const flat=dist(a,b)+dist(b,c)+dist(c,d)-dist(a,d);if(depth>=16||flat<=error){push(d);return}const ab=mid(a,b),bc=mid(b,c),cd=mid(c,d),abc=mid(ab,bc),bcd=mid(bc,cd),m=mid(abc,bcd);cubic(a,ab,abc,m,depth+1);cubic(m,bcd,cd,d,depth+1)}
 while(i<tokens.length){if(/^[a-zA-Z]$/.test(tokens[i]))cmd=tokens[i++];if(!cmd)throw Error('Missing path command');const k=cmd.toUpperCase(),rel=cmd!==k;let q;
 if(k==='M'){finish(false);p=point(rel);start=p;push(p);cmd=rel?'l':'L'}
 else if(k==='Z'){finish(true);p=start;cmd=''}
 else if(k==='L'){p=point(rel);push(p)}
 else if(k==='H'){p={x:read()+(rel?p.x:0),z:p.z};push(p)}
 else if(k==='V'){p={x:p.x,z:read()+(rel?p.z:0)};push(p)}
 else if(k==='C'||k==='S'){const b=k==='C'?point(rel):['C','S'].includes(prev)&&last?{x:2*p.x-last.x,z:2*p.z-last.z}:p,c=point(rel);q=point(rel);cubic(p,b,c,q);p=q;last=c}
 else if(k==='Q'||k==='T'){const b=k==='Q'?point(rel):['Q','T'].includes(prev)&&last?{x:2*p.x-last.x,z:2*p.z-last.z}:p;q=point(rel);cubic(p,{x:p.x+(b.x-p.x)*2/3,z:p.z+(b.z-p.z)*2/3},{x:q.x+(b.x-q.x)*2/3,z:q.z+(b.z-q.z)*2/3},q);p=q;last=b}
 else throw Error('Unsupported SVG path command '+cmd+'; convert arcs to Bezier paths');
 prev=k;if(!['C','S','Q','T'].includes(k))last=null;
 }finish(false);return paths;
}
export function inspectRoadPaths(paths,strokeWidth,{worldWidth=36,tolerance=.1,layoutScale=1,center=false}={}){
 if(!Number.isFinite(layoutScale)||layoutScale<=0)throw Error('Invalid layout scale');
 const scaled=scaleRoadPaths(paths,strokeWidth,worldWidth*layoutScale);if(center&&scaled.length){const pts=scaled.flatMap(p=>p.points),cx=(Math.min(...pts.map(p=>p.x))+Math.max(...pts.map(p=>p.x)))/2,cz=(Math.min(...pts.map(p=>p.z))+Math.max(...pts.map(p=>p.z)))/2;for(const p of scaled)for(const q of p.points){q.x-=cx;q.z-=cz}}const samples=scaled.reduce((n,p)=>n+p.points.length,0);if(samples>5000)throw Error('Map exceeds 5000 sampled points');
 const graph=buildRoadGraph(scaled,{width:worldWidth,tolerance});const seen=new Set(),components=[];
 for(const n of graph.nodes){if(seen.has(n.id))continue;const stack=[n.id],ids=[];seen.add(n.id);while(stack.length){const id=stack.pop();ids.push(id);for(const e of graph.nodes[id].edges){const q=graph.edges[e],next=q.a===id?q.b:q.a;if(!seen.has(next)){seen.add(next);stack.push(next)}}}components.push(ids)}
 const warnings=[];if(components.length!==1)warnings.push('Road network has '+components.length+' disconnected components');
 const deadEnds=graph.nodes.filter(n=>n.edges.length===1),junctions=graph.nodes.filter(n=>n.edges.length>2);
 return {graph,paths:scaled,components,deadEnds,junctions,warnings,length:graph.edges.reduce((n,e)=>n+e.length,0)};
}
// Browser-only adapter. Never insert uploaded markup into the live document.
export function importRoadSVG(svgText,options={}){
 if(typeof DOMParser==='undefined')throw Error('SVG import requires browser DOMParser');
 if(svgText.length>2000000)throw Error('SVG exceeds size limit');
 const doc=new DOMParser().parseFromString(svgText,'image/svg+xml'),root=doc.documentElement;if(root.localName!=='svg'||doc.querySelector('parsererror'))throw Error('Invalid SVG');
 const paths=[];let width=null;
 const matrix=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
 function transform(s){let m=[1,0,0,1,0,0];for(const x of (s||'').matchAll(/(\w+)\s*\(([^)]*)\)/g)){const a=(x[2].match(num)||[]).map(Number);let b;if(x[1]==='matrix'&&a.length===6)b=a;else if(x[1]==='translate')b=[1,0,0,1,a[0],a[1]||0];else if(x[1]==='scale')b=[a[0],0,0,a[1]??a[0],0,0];else if(x[1]==='rotate'){const c=Math.cos(a[0]*Math.PI/180),s=Math.sin(a[0]*Math.PI/180),u=a[1]||0,v=a[2]||0;b=[c,s,-s,c,u-c*u+s*v,v-s*u-c*v]}else throw Error('Unsupported transform '+x[1]);m=matrix(m,b)}return m}
 const classes=new Map();for(const s of root.querySelectorAll('style'))for(const m of s.textContent.matchAll(/\.([\w-]+)\s*\{([^}]+)\}/g))classes.set(m[1],m[2]);
 const style=s=>Object.fromEntries((s||'').split(';').map(x=>x.split(':').map(x=>x.trim())).filter(x=>x.length===2));
 function walk(el,m,props){if(['defs','style','metadata','title','desc','clipPath','mask','symbol'].includes(el.localName))return;const next={...props};for(const k of ['stroke','stroke-width','fill','display','visibility'])if(el.hasAttribute(k))next[k]=el.getAttribute(k);for(const c of (el.getAttribute('class')||'').split(/\s+/))Object.assign(next,style(classes.get(c)));Object.assign(next,style(el.getAttribute('style')));if(next.display==='none'||next.visibility==='hidden')return;const M=matrix(m,transform(el.getAttribute('transform')));
 if(['path','line','rect'].includes(el.localName)&&next.stroke&&next.stroke!=='none'){if(next.fill&&next.fill!=='none')throw Error('Road paths must have no fill');const w=Number((next['stroke-width']||'1').replace(/px$/,'')),sx=Math.hypot(M[0],M[1]),sy=Math.hypot(M[2],M[3]);if(Math.abs(sx-sy)>1e-6||Math.abs(M[0]*M[2]+M[1]*M[3])>1e-6)throw Error('Nonuniform road transform');const effective=w*sx;if(!Number.isFinite(effective)||effective<=0)throw Error('Invalid stroke width');if(width!==null&&Math.abs(width-effective)>1e-4)throw Error('Inconsistent road stroke widths');width=effective;
 let d=el.getAttribute('d')||'';
 if(el.localName==='line'){const v=k=>Number(el.getAttribute(k)||0);d='M'+v('x1')+' '+v('y1')+' L'+v('x2')+' '+v('y2')}
 if(el.localName==='rect'){const v=k=>Number(el.getAttribute(k)||0),x=v('x'),y=v('y'),w=v('width'),h=v('height'),rx=Math.min(w/2,el.hasAttribute('rx')?v('rx'):v('ry')),ry=Math.min(h/2,el.hasAttribute('ry')?v('ry'):v('rx')),k=.5522847498307936;if(!(w>0&&h>0&&rx>=0&&ry>=0))throw Error('Invalid SVG rectangle');d=rx&&ry?`M${x+rx} ${y} H${x+w-rx} C${x+w-rx+k*rx} ${y} ${x+w} ${y+ry-k*ry} ${x+w} ${y+ry} V${y+h-ry} C${x+w} ${y+h-ry+k*ry} ${x+w-rx+k*rx} ${y+h} ${x+w-rx} ${y+h} H${x+rx} C${x+rx-k*rx} ${y+h} ${x} ${y+h-ry+k*ry} ${x} ${y+h-ry} V${y+ry} C${x} ${y+ry-k*ry} ${x+rx-k*rx} ${y} ${x+rx} ${y} Z`:`M${x} ${y} H${x+w} V${y+h} H${x} Z`}
 for(const p of samplePath(d,{error:.08/Math.max(sx,1e-6)}))paths.push({...p,id:el.id||'road-'+paths.length,points:p.points.map(q=>({x:M[0]*q.x+M[2]*q.z+M[4],z:M[1]*q.x+M[3]*q.z+M[5]}))})}
 for(const child of el.children)walk(child,M,next)}
 walk(root,[1,0,0,1,0,0],{fill:'black'});if(!paths.length)throw Error('No stroked road paths found');return {...inspectRoadPaths(paths,width,options),strokeWidth:width};
}
