// Bounded MessagePack v2 target validation, before allocating vendor GPU/worker
// resources. The pinned compiler uses maps, arrays, numbers, strings and bins;
// extension types, duplicate keys and arbitrary object keys are not needed.
export function validateImageTarget(buffer,{details=false}={}){
 const b=buffer instanceof Uint8Array?buffer:new Uint8Array(buffer);
 const d=new DataView(b.buffer,b.byteOffset,b.byteLength),utf8=new TextDecoder('utf-8',{fatal:true});
 const fail=()=>{throw Error('Invalid or unsupported compiled image target.');};
 let at=0,nodes=0;
 const take=n=>{if(!Number.isSafeInteger(n)||n<0||n>b.length-at)fail();const p=at;at+=n;return p;};
 const num=(n,method)=>d[method](take(n));
 const str=n=>{if(n>128)fail();return utf8.decode(b.subarray(at,take(n)+n));};
 function read(depth=0){
  if(depth>48||++nodes>1500000)fail();const tag=num(1,'getUint8');
  let n,kind;
  if(tag<128)return tag;if(tag>=224)return tag-256;
  if((tag&224)===160)return str(tag&31);
  if((tag&240)===144){kind='array';n=tag&15;}
  else if((tag&240)===128){kind='map';n=tag&15;}
  else switch(tag){
   case 192:return null;case 194:return false;case 195:return true;
   case 196:case 197:case 198:n=num(1<<(tag-196),['getUint8','getUint16','getUint32'][tag-196]);return b.subarray(at,take(n)+n);
   case 202:return num(4,'getFloat32');case 203:return num(8,'getFloat64');
   case 204:return num(1,'getUint8');case 205:return num(2,'getUint16');case 206:return num(4,'getUint32');
   case 208:return num(1,'getInt8');case 209:return num(2,'getInt16');case 210:return num(4,'getInt32');
   case 217:case 218:case 219:return str(num(1<<(tag-217),['getUint8','getUint16','getUint32'][tag-217]));
   case 220:case 221:kind='array';n=num(tag===220?2:4,tag===220?'getUint16':'getUint32');break;
   case 222:case 223:kind='map';n=num(tag===222?2:4,tag===222?'getUint16':'getUint32');break;
   default:fail();
  }
  if(n>(kind==='map'?16:20000)||n*(kind==='map'?2:1)>b.length-at)fail();
  if(kind==='array'){const a=[];for(let i=0;i<n;i++)a.push(read(depth+1));return a;}
  const o=Object.create(null);
  for(let i=0;i<n;i++){const k=read(depth+1);if(typeof k!=='string'||['__proto__','prototype','constructor'].includes(k)||Object.hasOwn(o,k))fail();o[k]=read(depth+1);}
  return o;
 }
 const integer=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
 const number=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max;
 const object=(o,keys)=>o&&Object.getPrototypeOf(o)===null&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
 const array=(a,min,max)=>Array.isArray(a)&&a.length>=min&&a.length<=max;
 const dims=o=>integer(o.width,1,8192)&&integer(o.height,1,8192)&&o.width*o.height<=24000000;
 const point=(p,w,h)=>number(p.x,0,w)&&number(p.y,0,h);
 function cluster(node,count,depth=0){
  if(depth>32||!node||typeof node.leaf!=='boolean')fail();
  const index=v=>integer(typeof v==='string'&&/^\d+$/.test(v)?Number(v):v,0,count-1);
  if(node.centerPointIndex!==null&&!index(node.centerPointIndex))fail();
  if(node.leaf){if(!object(node,['centerPointIndex','leaf','pointIndexes'])||!array(node.pointIndexes,0,count)||!node.pointIndexes.every(index))fail();}
  else{if(!object(node,['centerPointIndex','leaf','children'])||!array(node.children,1,64))fail();for(const child of node.children)cluster(child,count,depth+1);}
 }
 try{
  if(!b.length||b.length>16*1024*1024)fail();const root=read();if(at!==b.length||!object(root,['v','dataList'])||root.v!==2||!array(root.dataList,1,32))fail();
  for(const target of root.dataList){
   if(!object(target,['targetImage','trackingData','matchingData'])||!object(target.targetImage,['width','height'])||!dims(target.targetImage)||!array(target.trackingData,1,16)||!array(target.matchingData,1,32))fail();
   for(const t of target.trackingData){
    if(!object(t,['data','scale','width','height','points'])||!dims(t)||!number(t.scale,0.000001,100)||!(t.data instanceof Uint8Array)||t.data.length!==t.width*t.height||!array(t.points,0,20000))fail();
    for(const p of t.points)if(!object(p,['x','y'])||!point(p,t.width,t.height))fail();
   }
   for(const m of target.matchingData){
    if(!object(m,['maximaPoints','minimaPoints','maximaPointsCluster','minimaPointsCluster','width','height','scale'])||!dims(m)||!number(m.scale,0.000001,100))fail();
    for(const key of ['maxima','minima']){
     const points=m[key+'Points'],tree=m[key+'PointsCluster'];
     if(!array(points,0,20000)||!object(tree,['rootNode']))fail();
     for(const p of points)if(!object(p,['maxima','x','y','scale','angle','descriptors'])||p.maxima!==(key==='maxima')||!point(p,m.width,m.height)||!number(p.scale,0.000001,100)||!number(p.angle,-100,100)||!array(p.descriptors,21,21)||!p.descriptors.every(v=>integer(v,0,4294967295)))fail();
     cluster(tree.rootNode,points.length);
    }
   }
  }
  const report={targets:root.dataList.length};
  if(details){
   const spread=(points,w,h)=>{
    const bins=new Array(16).fill(0);
    for(const p of points){const x=Math.min(3,Math.floor(4*p.x/w)),y=Math.min(3,Math.floor(4*p.y/h));bins[y*4+x]++;}
    return {points:points.length,occupiedCells:bins.filter(n=>n>0).length,maxCellFraction:points.length?Math.max(...bins)/points.length:null,bins};
   };
   report.details=root.dataList.map((t,index)=>{
    const m=t.matchingData.reduce((a,b)=>a.scale>=b.scale?a:b),tr=t.trackingData.reduce((a,b)=>a.scale>=b.scale?a:b);
    return {index,width:t.targetImage.width,height:t.targetImage.height,matchingLevels:t.matchingData.length,trackingLevels:t.trackingData.length,
     matching:spread([...m.maximaPoints,...m.minimaPoints],m.width,m.height),tracking:spread(tr.points,tr.width,tr.height)};
   });
  }
  return report;
 }catch{fail();}
}
