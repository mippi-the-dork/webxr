// Versioned custom park data; campaign saves remain independent.
// Only data is serialized. A versioned, bounded URL fragment can be validated
// before a custom board is instantiated. No eval, remote fetching, or HTML.
import {TYPES,patternOptions,createBoard} from './sim.mjs?v=20261208-25';
export const LEVEL_CODE_VERSION=1, MAX_LEVEL_CODE=12000;
const fail=message=>{throw new Error('Invalid custom level: '+message);};
const object=(value,label)=>{if(!value||typeof value!=='object'||Array.isArray(value))fail(label);return value;};
const int=(value,min,max,label)=>{if(!Number.isInteger(value)||value<min||value>max)fail(label);return value;};
const list=(value,min,max,label)=>{if(!Array.isArray(value)||value.length<min||value.length>max)fail(label);return value;};
const string=(value,max,label)=>{if(typeof value!=='string'||!value.trim()||value.length>max||/[<>\u0000-\u001f]/.test(value))fail(label);return value.trim();};
const safeKeys=(v,keys,label)=>{for(const k of Object.keys(v))if(!keys.includes(k))fail(label+' field '+k);};
const scoop=(value,label)=>{if(!Object.hasOwn(TYPES,value)||value==='reclaim')fail(label);return value;};
const stack=(value,min,label)=>list(value,min,6,label).map((s,i)=>scoop(s,label+' '+i));
const pace=value=>{if(![.5,1,2].includes(value))fail('cone speed');return value;};
const optional=(src,dst,key,fn)=>{if(src[key]!==undefined)dst[key]=fn(src[key]);};
const unique=(a,label,key=x=>JSON.stringify(x))=>{if(new Set(a.map(key)).size!==a.length)fail('duplicate '+label);return a;};
export function validateLevel(raw){
 const d=object(raw,'level');safeKeys(d,['name','creator','remixOf','width','height','money','path','extraPaths','obstacles','props','fixtures','lots','bare','logs','birds','orders','machines','upgrades','gateStyle'],'level');
 const width=int(d.width,6,16,'width'),height=int(d.height,5,10,'height'),money=int(d.money,1,24,'budget');
 const minX=-Math.floor(width/2),minZ=-Math.floor(height/2),maxX=minX+width-1,maxZ=minZ+height-1;
 const point=p=>{list(p,2,2,'tile coordinate');return [int(p[0],minX,maxX,'x coordinate'),int(p[1],minZ,maxZ,'z coordinate')];};
 const routeTiles=new Set(),routeLengths=[],routes=[d.path,...list(d.extraPaths??[],0,1,'extra routes')].map(p=>{
  const route=list(p,2,80,'route points').map(point);let length=0;
  const register=(x,z)=>{const key=x+','+z;if(routeTiles.has(key))fail('crossing or repeated route tile');routeTiles.add(key);};
  register(...route[0]);
  for(let i=1;i<route.length;i++){const [x,z]=route[i-1],[a,b]=route[i],dx=a-x,dz=b-z;if((dx===0)===(dz===0))fail('route must turn on cardinal, non-zero segments');const n=Math.abs(dx)+Math.abs(dz);for(let j=1;j<=n;j++)register(x+Math.sign(dx)*j,z+Math.sign(dz)*j);length+=n;}
  if(length<4||length>100)fail('route length');routeLengths.push(length);return route;
 });
 const key=p=>p.join(','),approaches=new Set(routes.map(r=>{const [x,z]=r[0],[a,b]=r[1];return key([x-Math.sign(a-x),z-Math.sign(b-z)]);}));
 if(approaches.size!==routes.length||[...approaches].some(p=>routeTiles.has(p)))fail('entrance approach overlaps a route');
 const available=(p,label)=>{if(routeTiles.has(key(p))||approaches.has(key(p)))fail(label+' overlaps route or entrance approach');return p;};
 const out={name:string(d.name,48,'name'),width,height,money,path:routes[0],obstacles:unique(list(d.obstacles??[],0,160,'obstacles').map(p=>available(point(p),'obstacle')),'obstacles'),fixtures:[],orders:[]};
 if(routes.length>1)out.extraPaths=routes.slice(1);
 optional(d,out,'creator',v=>string(v,48,'creator'));
 optional(d,out,'remixOf',v=>{object(v,'remix credit');safeKeys(v,['name','creator'],'remix credit');const r={name:string(v.name,48,'original park')};optional(v,r,'creator',c=>string(c,48,'original creator'));return r;});
 optional(d,out,'machines',v=>unique(list(v,0,8,'available machines').map(k=>{if(!Object.hasOwn(TYPES,k))fail('machine type');return k;}),'machine'));
 optional(d,out,'gateStyle',v=>int(v,0,2,'gate style'));
 optional(d,out,'upgrades',v=>{if(typeof v!=='boolean')fail('upgrades');return v;});
 const obstacles=new Set(out.obstacles.map(key));
 optional(d,out,'props',v=>unique(list(v,0,160,'scenery').map(p=>{object(p,'scenery');safeKeys(p,['x','z','type'],'scenery');const [x,z]=point([p.x,p.z]);if(!obstacles.has(key([x,z]))||!['tree','statue','picnic','fountain','shrub','flowers','tallgrass'].includes(p.type))fail('scenery type or location');return {x,z,type:p.type};}),'scenery',p=>key([p.x,p.z])));
 const buildable=(p,label)=>{available(p,label);if(obstacles.has(key(p)))fail(label+' overlaps obstacle');return p;};
 if(d.lots!==undefined)out.lots=unique(list(d.lots,0,160,'buildable lots').map(p=>buildable(point(p),'lot')),'lots');
 const lots=out.lots?new Set(out.lots.map(key)):null;
 optional(d,out,'bare',v=>unique(list(v,0,160,'bare grass').map(p=>{const q=buildable(point(p),'bare grass');if(!lots||lots.has(key(q)))fail('bare grass must be restricted');return q;}),'bare grass'));
 out.fixtures=unique(list(d.fixtures??[],0,24,'fixtures').map(f=>{object(f,'fixture');safeKeys(f,['x','z','type','pattern'],'fixture');const [x,z]=buildable(point([f.x,f.z]),'fixture');if(lots&&!lots.has(key([x,z])))fail('fixture outside buildable lots');if(!Object.hasOwn(TYPES,f.type))fail('fixture type');const result={x,z,type:f.type};optional(f,result,'pattern',p=>{if(p!=='area'&&!patternOptions(f.type).includes(p))fail('fixture pattern');return p;});return result;}),'fixtures',f=>key([f.x,f.z]));
 const routeIndex=v=>int(v,0,routes.length-1,'route index'),entry=v=>int(v,1,4,'entry beat');
 if(d.logs!==undefined)out.logs=unique(list(d.logs,0,12,'logs').map(v=>{object(v,'log');safeKeys(v,['route','s'],'log');const route=routeIndex(v.route??0);return {route,s:int(v.s,1,routeLengths[route]-1,'log tile')};}),'logs');
 if(d.birds!==undefined)out.birds=list(d.birds,0,4,'birds').map(v=>{object(v,'bird');safeKeys(v,['route','phase','period','drops'],'bird');const route=routeIndex(v.route??0);return {route,phase:entry(v.phase),period:int(v.period??8,4,16,'bird period'),drops:unique(list(v.drops,1,12,'bird drops').map(s=>int(s,1,routeLengths[route]-1,'drop tile')),'drops')};});
 out.orders=list(d.orders,1,5,'orders').map(w=>{
  object(w,'order');safeKeys(w,['recipe','count','pace','gap','required','par','cartPar','inputs','pre','mixed','phase','idea','title','money','resetLayout'],'order');
  const count=int(w.count,1,12,'cone count'),order={recipe:stack(w.recipe,1,'recipe'),count,pace:pace(w.pace),gap:int(w.gap??4,1,16,'spawn gap'),required:int(w.required??count,1,count,'accepted quota'),par:int(w.par??money,0,64,'money par'),cartPar:int(w.cartPar??8,0,32,'cart par')};
  optional(w,order,'title',v=>string(v,48,'order name'));optional(w,order,'money',v=>int(v,0,24,'order budget'));optional(w,order,'resetLayout',v=>{if(typeof v!=='boolean')fail('layout reset');return v;});
  optional(w,order,'pre',v=>scoop(v,'preloaded scoop'));optional(w,order,'mixed',v=>{if(typeof v!=='boolean')fail('mixed flag');return v;});
  optional(w,order,'phase',entry);optional(w,order,'idea',v=>string(v,240,'hint'));
  optional(w,order,'inputs',items=>list(items,1,count,'input variants').map(v=>{object(v,'input');safeKeys(v,['stack','pace','recipe','route','phase'],'input');const r={};optional(v,r,'stack',a=>stack(a,0,'incoming stack'));optional(v,r,'pace',pace);optional(v,r,'recipe',a=>stack(a,1,'variant recipe'));optional(v,r,'route',a=>a==='choice'&&routes.length===2?a:routeIndex(a));optional(v,r,'phase',entry);return r;}));
  return order;
 });
 // Compile through the same geometry/coverage pipeline as authored levels.
 createBoard(out,0);
 return out;
}
const b64=bytes=>btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const from64=code=>Uint8Array.from(atob(code.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
// Byte-oriented LZW. Bound both decoded size and dictionary to prevent URL expansion abuse.
function compress(bytes){const dict=new Map();let code=256,word='',out=[];for(const b of bytes){const c=String.fromCharCode(b),next=word+c;if(next.length===1||dict.has(next)){word=next;continue;}const n=word.length===1?word.charCodeAt(0):dict.get(word);out.push(n>>8,n&255);if(code<65535)dict.set(next,code++);word=c;}if(word){const n=word.length===1?word.charCodeAt(0):dict.get(word);out.push(n>>8,n&255);}return Uint8Array.from(out);}
function decompress(bytes){if(bytes.length<2||bytes.length%2)fail('compressed data');const dict=Array.from({length:256},(_,i)=>String.fromCharCode(i));let word=dict[bytes[0]*256+bytes[1]],out=word;if(word===undefined)fail('compressed data');for(let i=2;i<bytes.length;i+=2){const n=bytes[i]*256+bytes[i+1],entry=dict[n]??(n===dict.length?word+word[0]:null);if(!entry)fail('compressed data');out+=entry;if(out.length>65536)fail('decoded data too large');if(dict.length<65535)dict.push(word+entry[0]);word=entry;}return Uint8Array.from(out,c=>c.charCodeAt(0));}
export function encodeLevel(level){
 const bytes=new TextEncoder().encode(JSON.stringify({v:LEVEL_CODE_VERSION,level:validateLevel(level)}));
 const raw=b64(bytes),zip='z1_'+b64(compress(bytes)),code=zip.length<raw.length?zip:raw;
 if(code.length>MAX_LEVEL_CODE)fail('share code too long');return code;
}
export function decodeLevel(code){
 if(typeof code!=='string'||!code.length||code.length>MAX_LEVEL_CODE||!/^[A-Za-z0-9_-]+$/.test(code))fail('share code');
 let packet;try{const bytes=code.startsWith('z1_')?decompress(from64(code.slice(3))):from64(code);packet=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));}catch{fail('unreadable share code');}
 object(packet,'packet');safeKeys(packet,['v','level'],'packet');if(packet.v!==LEVEL_CODE_VERSION)fail('unsupported version');return validateLevel(packet.level);
}
export const levelFragment=level=>'#level='+encodeLevel(level);
export function levelFromFragment(fragment){if(typeof fragment!=='string'||!fragment.startsWith('#level='))fail('share fragment');return decodeLevel(fragment.slice(7));}
