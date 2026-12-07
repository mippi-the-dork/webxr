// Local community passport. Share fragments are data, not a hosted leaderboard.
import {encodeLevel,decodeLevel,validateLevel} from './level-codec.mjs?v=20261207-8';
import {readShared,sharedFragment} from './creative-core.mjs?v=20261207-8';
export const PASSPORT_KEY='ice-cream-park-passport-v1',MAX_PARKS=24;
const medals=['perfect','efficient','compact','steady'];
export function remixPark(level){
 const source=validateLevel(level),draft=structuredClone(source);
 draft.remixOf=source.remixOf??{name:source.name,...(source.creator?{creator:source.creator}:{})};
 draft.name=source.name.slice(0,42)+' Remix';delete draft.creator;
 return validateLevel(draft);
}
export function creditText(level){return level.remixOf?'Remix of '+level.remixOf.name+(level.remixOf.creator?' by '+level.remixOf.creator:''):'';}
export function runSummary(level,results,attempts){
 if(!Array.isArray(results)||results.length!==level.orders.length||!Number.isInteger(attempts)||attempts<results.length)return null;
 const orders=[];for(let i=0;i<level.orders.length;i++){const r=results[i],w=level.orders[i];if(!r||r.total!==w.count||!Number.isInteger(r.correct)||r.correct<(w.required??w.count)||r.correct>w.count||!r.mastery)return null;
 const mastery=Object.fromEntries(medals.map(k=>[k,k==='perfect'?r.correct===r.total:!!r.mastery[k]]));orders.push({correct:r.correct,total:r.total,mastery});}
 return {orders,perfect:orders.filter(r=>r.mastery.perfect).length,correct:orders.reduce((n,r)=>n+r.correct,0),total:orders.reduce((n,r)=>n+r.total,0),medals:orders.reduce((n,r)=>n+medals.filter(k=>r.mastery[k]).length,0),attempts};
}
export function compareRuns(a,b){if(!b)return 1;if(!a)return -1;return a.perfect-b.perfect||a.correct-b.correct||a.medals-b.medals||b.attempts-a.attempts;}
export function loadPassport(storage){try{const a=JSON.parse(storage?.getItem(PASSPORT_KEY));if(!Array.isArray(a))return [];return a.slice(0,MAX_PARKS).flatMap(e=>{
 if(typeof e?.code!=='string'||typeof e.fragment!=='string'||e.fragment.length>31000||!(e.fragment==='#level='+e.code||e.fragment.startsWith('#level='+e.code+'&proof=')))return [];
 try{const level=decodeLevel(e.code);const best=e.best?runSummary(level,e.best.orders,e.best.attempts):null;return [{code:e.code,fragment:e.fragment,name:level.name,creator:level.creator||'',remixOf:level.remixOf,verification:['perfect','verified'].includes(e.verification)?e.verification:'draft',best,visits:Number.isSafeInteger(e.visits)&&e.visits>0?e.visits:1,completions:Number.isSafeInteger(e.completions)&&e.completions>=0?e.completions:0}];}catch{return [];}
 });}catch{return [];}}
export function passportEntry(storage,level){const code=encodeLevel(level);return loadPassport(storage).find(e=>e.code===code)||null;}
function changePassport(storage,park,fragment,summary=null){
 const code=encodeLevel(park.level),all=loadPassport(storage),old=all.find(e=>e.code===code);
 fragment=canonicalFragment(park,fragment);
 const verification=park.verification?.perfect?'perfect':park.verification?'verified':'draft',rank={draft:0,verified:1,perfect:2};
 // Keep the stronger known link; proof and draft links share one record.
 const keep=old&&rank[old.verification]>rank[verification],best=!!summary&&compareRuns(summary,old?.best)>0;
 const entry={code,fragment:keep?old.fragment:fragment,verification:keep?old.verification:verification,best:best?summary:old?.best??null,visits:(old?.visits||0)+(summary?0:1),completions:(old?.completions||0)+(summary?1:0)};
 let saved=false;try{storage.setItem(PASSPORT_KEY,JSON.stringify([entry,...all.filter(e=>e.code!==code)].slice(0,MAX_PARKS)));saved=true;}catch{}
 return {saved,newBest:best,entry};
}
export function visitPark(storage,park,fragment){return changePassport(storage,park,fragment);}
export function finishPark(storage,park,fragment,results,attempts){const summary=runSummary(park.level,results,attempts);return summary?{...changePassport(storage,park,fragment,summary),summary}:null;}
export function canonicalFragment(park,fragment){const p=new URLSearchParams(fragment.slice(1)),proof=p.get('proof');return sharedFragment(park.level)+(park.verification&&proof?'&proof='+proof:'');}
export function parseParkLink(raw){const text=String(raw).trim(),i=text.indexOf('#level=');if(i>=0){const fragment=text.slice(i);const park=readShared(fragment);return {park,fragment:canonicalFragment(park,fragment)};}const park={level:decodeLevel(text),verification:null};return {park,fragment:sharedFragment(park.level)};}
export function parkURL(base,fragment,view=null){const url=new URL('./',base);url.hash=fragment;if(view==='2d')url.searchParams.set('view','2d');return url.href;}
export function remixURL(base,fragment){const url=new URL('./creative.html',base);url.searchParams.set('remix','1');url.hash=new URLSearchParams(fragment.slice(1)).get('level')?'level='+new URLSearchParams(fragment.slice(1)).get('level'):'';return url.href;}
export function shareResultText(level,s){return '🍦 '+level.name+(level.creator?' by '+level.creator:'')+'\n'+s.orders.length+'/'+level.orders.length+' orders served · '+s.correct+'/'+s.total+' cones accepted · '+s.perfect+' perfect orders · '+s.medals+'/'+(level.orders.length*4)+' bonuses · '+s.attempts+' attempts';}
