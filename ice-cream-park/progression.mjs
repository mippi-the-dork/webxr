import {isBonusWave,bonusLevelIndex,bonusOrderIndex,CAMPAIGN_ORDER_COUNT} from './bonus-orders.mjs';
import {goldMastery} from './mastery-benchmarks.mjs?v=20261208-25';
import {WAVES,fresh,freshBonus,layoutSnapshot,restoreLayout,mastery,boardFor,placementCost,TYPES,PATTERNS} from './sim.mjs?v=20261208-25';
export const SAVE_KEY='ice-cream-park-v3';
export function loadProgress(storage){try{const data=JSON.parse(storage.getItem(SAVE_KEY));if(data?.version===3&&Number.isInteger(data.unlocked)&&data.unlocked>=0&&data.unlocked<WAVES.length&&data.records&&typeof data.records==='object'&&!Array.isArray(data.records))return data;}catch{}return {version:3,unlocked:0,records:{},checkpoint:null};}
export function saveProgress(storage,p){try{storage.setItem(SAVE_KEY,JSON.stringify(p));return true;}catch{return false;}}
export const bonusUnlocked=p=>!!p.records?.[CAMPAIGN_ORDER_COUNT-1];
export const canSelectOrder=(p,wave)=>isBonusWave(wave)?bonusUnlocked(p):Number.isInteger(wave)&&wave>=0&&wave<WAVES.length&&wave<=p.unlocked;
export function checkpoint(p,g){if(g.testOrder||g.customLevel||!canSelectOrder(p,g.wave))return;p.checkpoint={wave:g.wave,layout:layoutSnapshot(g),pulse:g.pulse,beatTime:g.beatTime,score:g.score,replaying:!!g.replaying,phase:['complete','won'].includes(g.phase)?g.phase:'plan',correct:g.correct,failed:g.failed,results:g.results,earnedMastery:{...mastery(g),gold:goldMastery(g)}};}
function validCheckpoint(c,g){
 const s=c.layout,b=boardFor(g);
 if(!s||!Array.isArray(s.machines)||s.machines.length!==g.machines.length||!Number.isFinite(s.credits)||s.credits<0||!Number.isInteger(s.serial)||s.serial<0||!Number.isInteger(c.pulse)||c.pulse<0)return false;
 if(s.routeChoice!==undefined&&(!Number.isInteger(s.routeChoice)||s.routeChoice<0||s.routeChoice>=b.routes.length))return false;
 const ids=new Set();
 for(const m of s.machines){if(m===null)continue;if(!m||!Object.hasOwn(TYPES,m.type)||!Object.hasOwn(PATTERNS,m.pattern||'area')||![1,2].includes(m.level)||!Number.isFinite(m.finish)||!Number.isInteger(m.uid)||ids.has(m.uid))return false;ids.add(m.uid);}
 if(['complete','won'].includes(c.phase)&&(!Array.isArray(c.results)||!Number.isInteger(c.correct)||!Number.isInteger(c.failed)||c.correct<0||c.failed<0||c.results.length!==c.correct+c.failed||c.results.some(r=>!r||!Array.isArray(r.stack)||!Array.isArray(r.expected)||!Array.isArray(r.history))))return false;
 return true;
}
export function resume(p){const c=p.checkpoint;if(!c||!canSelectOrder(p,c.wave))return fresh();try{const g=isBonusWave(c.wave)?freshBonus(bonusLevelIndex(c.wave),bonusOrderIndex(c.wave)):fresh(Math.floor(c.wave/5));g.wave=c.wave;if(!validCheckpoint(c,g))return fresh();g.pulse=c.pulse||0;g.beatTime=Number.isFinite(c.beatTime)&&c.beatTime>=0&&c.beatTime<1?c.beatTime:0;restoreLayout(g,c.layout);const board=boardFor(g);let refunded=0;for(let id=0;id<g.machines.length;id++){const m=g.machines[id];if(m&&!m.fixed&&board.tiles[id]?.kind!=='empty'){const cost=placementCost(m.type,m.pattern);if(Number.isFinite(cost)){g.credits+=cost;refunded+=cost;}g.machines[id]=null;}}g.layoutRefund=refunded;g.score=c.score||0;g.replaying=c.replaying===true;if(['complete','won'].includes(c.phase)){Object.assign(g,{phase:c.phase,correct:c.correct,failed:c.failed,results:c.results,earnedMastery:c.earnedMastery});}return g;}catch{return fresh();}}
export function record(p,g){if(g.customLevel||g.testOrder||!['complete','won'].includes(g.phase)||isBonusWave(g.wave)&&!bonusUnlocked(p))return;const m=mastery(g),old=p.records[g.wave]||{};p.records[g.wave]={perfect:!!(old.perfect||m.perfect),efficient:!!(old.efficient||m.efficient),compact:!!(old.compact||m.compact),steady:!!(old.steady||m.steady),gold:!!(old.gold||goldMastery(g))};if(!isBonusWave(g.wave))p.unlocked=Math.max(p.unlocked,Math.min(WAVES.length-1,g.wave+1));}
