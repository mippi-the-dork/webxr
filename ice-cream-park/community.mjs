// Local community passport. Share fragments are data, not a hosted leaderboard.
import {encodeLevel,decodeLevel,validateLevel} from './level-codec.mjs?v=20261208-25';
import {readShared,sharedFragment,proofLayout} from './creative-core.mjs?v=20261208-39';
import {customOrderBudget,resetsCustomLayout,TYPES,PATTERNS,fresh,build,boardFor,expeditePlanning} from './sim.mjs?v=20261208-25';
export const PARK_RUNS_KEY='ice-cream-park-runs-v1';
export const PASSPORT_KEY='ice-cream-park-passport-v1',MAX_PARKS=24;
const medals=['perfect','efficient','compact','steady'];
export function remixPark(level){
 const source=validateLevel(level),draft=structuredClone(source);
 draft.remixOf=source.remixOf??{name:source.name,...(source.creator?{creator:source.creator}:{})};
 draft.name=source.name.slice(0,42)+' Remix';delete draft.creator;
 return validateLevel(draft);
}
export function creditText(level){return level.remixOf?'Remix of '+level.remixOf.name+(level.remixOf.creator?' by '+level.remixOf.creator:''):'';}
function normalizedOrders(level,results,count){
 if(!Array.isArray(results)||results.length!==count)return null;
 const orders=[];for(let i=0;i<results.length;i++){const r=results[i],w=level.orders[i];if(!r||!w||r.total!==w.count||!Number.isInteger(r.correct)||r.correct<(w.required??w.count)||r.correct>w.count||!r.mastery)return null;
 const mastery=Object.fromEntries(medals.map(k=>[k,k==='perfect'?r.correct===r.total:r.mastery[k]===true]));if(mastery.perfect&&r.mastery.gold===true)mastery.gold=true;orders.push({correct:r.correct,total:r.total,mastery});}
 return orders;
}
export function runSummary(level,results,attempts){
 const orders=normalizedOrders(level,results,level.orders.length);
 if(!orders||!Number.isSafeInteger(attempts)||attempts<orders.length)return null;
 return {orders,perfect:orders.filter(r=>r.mastery.perfect).length,correct:orders.reduce((n,r)=>n+r.correct,0),total:orders.reduce((n,r)=>n+r.total,0),medals:orders.reduce((n,r)=>n+medals.filter(k=>r.mastery[k]).length,0),attempts};
}
export function compareRuns(a,b){if(!b)return 1;if(!a)return -1;return a.perfect-b.perfect||a.correct-b.correct||a.medals-b.medals||a.orders.filter(r=>r.mastery.gold).length-b.orders.filter(r=>r.mastery.gold).length||b.attempts-a.attempts;}
export function loadPassport(storage){try{const a=JSON.parse(storage?.getItem(PASSPORT_KEY));if(!Array.isArray(a))return [];return a.slice(0,MAX_PARKS).flatMap(e=>{
 if(typeof e?.code!=='string'||typeof e.fragment!=='string'||e.fragment.length>31000||!(e.fragment==='#level='+e.code||e.fragment.startsWith('#level='+e.code+'&')))return [];
 try{const level=decodeLevel(e.code);const best=e.best?runSummary(level,e.best.orders,e.best.attempts):null;const park=readShared(e.fragment),fragment=canonicalFragment(park,e.fragment);return [{code:e.code,fragment,name:level.name,creator:level.creator||'',remixOf:level.remixOf,verification:park.verification?.perfect?'perfect':park.verification?'verified':'draft',best,visits:Number.isSafeInteger(e.visits)&&e.visits>0?e.visits:1,completions:Number.isSafeInteger(e.completions)&&e.completions>=0?e.completions:0}];}catch{return [];}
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
export function canonicalFragment(park,fragment){const p=new URLSearchParams(fragment.slice(1)),proof=p.get('proof');const base=sharedFragment(park.level),withAnalysis=sharedFragment(park.level,null,park.analysis);return base+(park.verification&&proof?'&proof='+proof:'')+withAnalysis.slice(base.length);}
export function parseParkLink(raw){const text=String(raw).trim(),i=text.indexOf('#level=');if(i>=0){const fragment=text.slice(i);const park=readShared(fragment);return {park,fragment:canonicalFragment(park,fragment)};}const park={level:decodeLevel(text),verification:null};return {park,fragment:sharedFragment(park.level)};}
export function parkURL(base,fragment,view=null){const url=new URL('./',base);url.hash=fragment;if(view==='2d')url.searchParams.set('view','2d');return url.href;}
export function remixURL(base,fragment){const url=new URL('./creative.html',base);url.searchParams.set('remix','1');url.hash=new URLSearchParams(fragment.slice(1)).get('level')?'level='+new URLSearchParams(fragment.slice(1)).get('level'):'';return url.href;}
export function shareResultText(level,s){return '🍦 Scoop Loop · '+level.name+(level.creator?' by '+level.creator:'')+'\n'+s.orders.length+'/'+level.orders.length+' orders served · '+s.correct+'/'+s.total+' cones accepted · '+s.perfect+' perfect orders · '+s.medals+'/'+(level.orders.length*4)+' bonuses · '+s.attempts+' attempts';}

// Interrupted community runs are separate from the campaign and creator
// drafts. Save a static, rebuildable layout rather than transient cone/FX state.
function storedRuns(storage){
 try{const data=JSON.parse(storage?.getItem(PARK_RUNS_KEY));return Array.isArray(data)?data.slice(0,MAX_PARKS).filter(r=>typeof r?.code==='string'&&r.code.length<=31000):[];}catch{return [];}
}
function writeRuns(storage,runs){try{storage.setItem(PARK_RUNS_KEY,JSON.stringify(runs.slice(0,MAX_PARKS)));return true;}catch{return false;}}
export function discardParkRun(storage,level){
 const code=encodeLevel(level),runs=storedRuns(storage);
 if(!runs.some(r=>r.code===code))return true;
 return writeRuns(storage,runs.filter(r=>r.code!==code));
}
export function saveParkRun(storage,g,results){
 if(!g.customLevel||g.testOrder)return false;
 const level=g.customLevel;
 // A finished park has already been recorded in the passport.
 if(g.phase==='won')return discardParkRun(storage,level);
 const wave=g.wave+(g.phase==='complete'?1:0),orders=normalizedOrders(level,results,wave);
 if(!orders||wave<0||wave>=level.orders.length||!Number.isSafeInteger(g.attempts)||g.attempts<wave)return false;
 const layout=proofLayout(g);if(g.phase==='complete'){layout.lane=0;if(resetsCustomLayout(level,wave))layout.carts=[];}
 const code=encodeLevel(level),runs=storedRuns(storage);
 // Merely visiting a park isn't an unfinished run.
 if(!wave&&!g.attempts&&!layout.carts.length&&!layout.lane)return discardParkRun(storage,level);
 const replaying=!!g.replaying&&g.phase!=='complete';const checkpoint={code,wave,orders,attempts:g.attempts,layout,replaying};
 return writeRuns(storage,[checkpoint,...runs.filter(r=>r.code!==code)]);
}
export function resumeParkRun(storage,level){
 try{
  const code=encodeLevel(level),saved=storedRuns(storage).find(r=>r.code===code);
  if(!saved)return null;
  const {wave,attempts,layout}=saved;
  if(!Number.isInteger(wave)||wave<0||wave>=level.orders.length||!Number.isSafeInteger(attempts)||attempts<wave||!layout||!Array.isArray(layout.carts)||layout.carts.length>160)return null;
  const orders=normalizedOrders(level,saved.orders,wave);if(!orders)return null;
  const game=fresh(0,level);game.wave=wave;game.replaying=saved.replaying===true;game.credits=customOrderBudget(level,wave)+(game.replaying?1:0);
  if(!Number.isInteger(layout.lane)||layout.lane<0||layout.lane>=boardFor(game).routes.length)return null;
  game.routeChoice=layout.lane;
  // Build through actual placement and cost rules. Never trust saved money,
  // locked machines, occupied cells, fixture flags or construction state.
  for(const cart of layout.carts){
   if(!Array.isArray(cart)||cart.length!==3||!Number.isInteger(cart[0])||typeof cart[1]!=='string'||typeof cart[2]!=='string'||!Object.hasOwn(TYPES,cart[1])||!Object.hasOwn(PATTERNS,cart[2])||!build(game,...cart))return null;
  }
  game.attempts=attempts;game.score=orders.reduce((n,r)=>n+r.correct,0);
  expeditePlanning(game);
  return {game,results:orders};
 }catch{return null;}
}
export function parkRunStatus(storage,code){
 try{if(!storedRuns(storage).some(r=>r.code===code))return null;const level=decodeLevel(code),saved=resumeParkRun(storage,level);return saved?{order:saved.game.wave+1,total:level.orders.length,attempts:saved.game.attempts}:null;}catch{return null;}
}
