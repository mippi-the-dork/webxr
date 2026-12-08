import {sanitizeAnalysis,summaryForDraft} from './shared-analysis.mjs?v=20261208-36';
// Custom parks use the same simulation and a bounded, replayable proof.
import {validateLevel,encodeLevel,decodeLevel} from './level-codec.mjs?v=20261208-25';
import {customOrderBudget,resetsCustomLayout,TYPES,PATTERNS,fresh,build,start,step,mastery,orderFor,boardFor} from './sim.mjs?v=20261208-25';
export const DRAFTS_KEY='ice-cream-park-creations-v1', ACCESS_KEY='ice-cream-park-creative-access';
export const canCreate=p=>!!p?.records?.[49];
export const newPark=()=>({name:'My Sundae Park',width:8,height:6,money:6,path:[[-3,-2], [2,-2],[2,1]],obstacles:[],props:[],fixtures:[],logs:[],birds:[],machines:Object.keys(TYPES),upgrades:true,orders:[{recipe:['mango'],count:2,pace:1,gap:4,required:2,par:3,cartPar:2}]});
export const coords=p=>p.join(',');
export function expandPath(path){const out=[];for(const p of path){if(!out.length){out.push([...p]);continue;}let [x,z]=out.at(-1);const [a,b]=p;if((x===a)===(z===b))throw Error('Draw a continuous path with no diagonal steps.');while(x!==a||z!==b){x+=Math.sign(a-x);z+=Math.sign(b-z);out.push([x,z]);}}return out;}
export function compactPath(path){if(path.length<3)return path.map(p=>[...p]);return path.filter((p,i)=>i===0||i===path.length-1||(p[0]-path[i-1][0]!==path[i+1][0]-p[0]||p[1]-path[i-1][1]!==path[i+1][1]-p[1])).map(p=>[...p]);}
export function loadLibrary(storage){try{const a=JSON.parse(storage?.getItem(DRAFTS_KEY));return Array.isArray(a)?a.slice(0,24).filter(x=>typeof x?.id==='string'&&x.park&&typeof x.park==='object'):[];}catch{return [];}}
export function storeLibrary(storage,a){try{storage.setItem(DRAFTS_KEY,JSON.stringify(a.slice(0,24)));return true;}catch{return false;}}
export function proofLayout(g){return {lane:g.routeChoice||0,carts:g.machines.flatMap((m,id)=>m&&!m.fixed?[[id,m.type,m.pattern||'area']]:[])};}
export function loadStaticLayout(level,index,layout){
 if(!Number.isInteger(index)||index<0||index>=level.orders.length||!layout||!Array.isArray(layout.carts)||layout.carts.length>160||![0,1].includes(layout.lane)||layout.lane>=1+(level.extraPaths?.length||0))return null;
 const g=fresh(0,level);g.wave=index;g.credits=customOrderBudget(level,index);g.routeChoice=layout.lane;
 for(const c of layout.carts){if(!Array.isArray(c)||c.length!==3||!Number.isInteger(c[0])||c[0]<0||c[0]>=g.machines.length||!Object.hasOwn(TYPES,c[1])||!Object.hasOwn(PATTERNS,c[2])||!build(g,...c))return null;}
 return g;
}
export function replayOrder(level,index,layout){
 const g=loadStaticLayout(level,index,layout);if(!g||!start(g))return null;
 // Max path=100, slow speed .5, 12 cones with gap<=16 and phase waits <=3.
 for(let i=0;i<500&&g.phase==='run';i++)step(g,1);
 if(!['complete','won'].includes(g.phase))return null;
 return {correct:g.correct,total:orderFor(g).count,mastery:mastery(g),cost:g.peakCost,carts:g.peakCarts};
}
export function validateProof(level,proof){
 if(!Array.isArray(proof)||proof.length!==level.orders.length)return null;
 const results=Array.from({length:level.orders.length},(_,i)=>replayOrder(level,i,proof[i]));if(results.some(r=>!r))return null;
 return {results,perfect:results.every(r=>r.mastery.perfect)};
}
// Reuse only layouts already demonstrated on the old draft. Replay against the
// new rules and budget; changed board dimensions must not shift cart positions.
export function refreshDraftProof(draft){
 let level,code;try{level=validateLevel(draft.park);code=encodeLevel(level);}catch{return {valid:false,kept:0,previous:0};}
 if(draft.proofCode===code)return {valid:true,kept:draft.proof?.filter(Boolean).length||0,previous:draft.proof?.filter(Boolean).length||0};
 let old=null;try{old=decodeLevel(draft.proofCode);}catch{}
 const previous=Array.isArray(draft.proof)?draft.proof.filter(Boolean).length:0,candidates=[];
 if(old&&Array.isArray(draft.proof)){
  const oldBoard=boardFor(fresh(0,old)),newBoard=boardFor(fresh(0,level)),newTiles=new Map(newBoard.tiles.map(t=>[coords([t.x,t.z]),t.id]));
  for(let i=0;i<old.orders.length;i++){
   const layout=draft.proof[i];if(!replayOrder(old,i,layout))continue;
   const carts=layout.carts.map(([id,type,pattern])=>{const t=oldBoard.tiles[id];return [newTiles.get(coords([t.x,t.z])),type,pattern];});
   if(carts.some(c=>c[0]===undefined))continue;
   candidates.push({i,layout:{lane:layout.lane,carts}});
  }
 }
 draft.proof=level.orders.map((_,i)=>{
  const ranked=[...candidates].sort((a,b)=>Number(b.i===i)-Number(a.i===i));
  let passing=null;for(const {layout} of ranked){const r=replayOrder(level,i,layout);if(!r)continue;if(r.mastery.perfect)return layout;passing??=layout;}return passing;
 });
 draft.proofCode=code;
 return {valid:true,kept:draft.proof.filter(Boolean).length,previous};
}
const pack=v=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(v)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
function unpack(v){if(typeof v!=='string'||v.length>18000||!/^[A-Za-z0-9_-]+$/.test(v))throw Error('Invalid verification data.');return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(v.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));}
export function sharedFragment(level,proof=null,analysis=null){const code=encodeLevel(level);analysis=sanitizeAnalysis(analysis,level.orders.length);return '#level='+code+(proof&&validateProof(level,proof)?'&proof='+pack(proof):'')+(analysis?'&analysis='+pack(analysis):'');}
export function readShared(fragment){const p=new URLSearchParams(fragment.replace(/^#/,'')),level=decodeLevel(p.get('level'));let verification=null,analysis=null;try{if(p.has('proof'))verification=validateProof(level,unpack(p.get('proof')));}catch{}try{if(p.has('analysis'))analysis=sanitizeAnalysis(unpack(p.get('analysis')),level.orders.length);}catch{}return {level,verification,analysis};}
export function recordTest(storage,id,code,index,layout){
 const all=loadLibrary(storage),draft=all.find(d=>d.id===id);if(!draft)return false;
 let level;try{level=validateLevel(draft.park);if(encodeLevel(level)!==code)return false;}catch{return false;}
 const result=replayOrder(level,index,layout);if(!result)return false;
 if(draft.proofCode!==code)refreshDraftProof(draft);
 if(draft.manualCode!==code){draft.manualCode=code;draft.manualOrders=[];}draft.manualOrders[index]=true;
 const previous=draft.proof[index]&&replayOrder(level,index,draft.proof[index]);if(!previous||!previous.mastery.perfect||result.mastery.perfect)draft.proof[index]=layout;return storeLibrary(storage,all);
}
export function resultText(level,results){const wins=results.length,perfect=results.filter(r=>r.mastery.perfect).length,medals=results.reduce((n,r)=>n+Object.values(r.mastery).filter(Boolean).length,0);return '🍦 Ice Cream Park · '+level.name+(level.creator?' by '+level.creator:'')+'\nOrders '+wins+'/'+level.orders.length+' · Perfect '+perfect+'/'+level.orders.length+' · Mastery '+medals+'/'+(level.orders.length*4);}

// All requirements apply to each order on the current authored revision.
export function verificationRequirements(level,draft){
 const code=encodeLevel(level),counts=summaryForDraft(draft,code,level.orders.length);
 return level.orders.map((_,i)=>{
  const r=draft.analysisResults?.[i],row=counts?.[i];
  const passing=!!(row?.[0]>0&&replayOrder(level,i,r?.examples?.passing?.layout||r?.examples?.mastery?.layout));
  const mastery=!!(row?.[1]>0&&replayOrder(level,i,r?.examples?.mastery?.layout)?.mastery.perfect);
  const manual=!!(draft.manualCode===code&&draft.manualOrders?.[i]&&draft.proofCode===code&&replayOrder(level,i,draft.proof?.[i]));
  return {passing,mastery,manual,ready:passing&&mastery&&manual};
 });
}
