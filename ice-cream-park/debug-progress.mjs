// Synthetic progress is for inspecting UI and unlocks, never for earning or saving medals.
import {CAMPAIGN_ORDER_COUNT,BONUS_ORDER_COUNT,bonusOrder,bonusLevelIndex,bonusOrderIndex} from './bonus-orders.mjs';
import {WAVES,fresh,freshBonus,need,orderFor,coneSpec} from './sim.mjs?v=20261208-25';
import {checkpoint} from './progression.mjs?v=20261208-25';
import {levelGold} from './mastery-benchmarks.mjs?v=20261208-25';
export const DEBUG_PROGRESS_PRESETS=Object.freeze([
 {id:'fresh',label:'Fresh campaign',detail:'No completed orders or unlocks.'},
 {id:'halfway',label:'Halfway through campaign',detail:'25 orders passed; Level 6 ready.'},
 {id:'unlocked',label:'All campaign orders unlocked',detail:'All 50 selectable; no orders completed.'},
 {id:'campaign',label:'Campaign completed',detail:'50 orders passed; bonus orders and Build a Park unlocked.'},
 {id:'campaign-mastery',label:'Campaign full mastery',detail:'All four mastery medals on every campaign order; no Gold.'},
 {id:'campaign-gold',label:'All campaign Gold stars',detail:'Every campaign order has Gold; all 10 parks show a Gold star.'},
 {id:'bonus',label:'All bonus orders completed',detail:'50 campaign and 30 bonus orders passed; no Gold.'},
 {id:'all-mastery',label:'Full mastery: campaign + bonus',detail:'All four mastery medals on all 80 orders; no Gold.'},
 {id:'everything',label:'Everything completed',detail:'All 80 orders, all mastery medals and all Gold medals.'}
]);
const validIds=new Set(DEBUG_PROGRESS_PRESETS.map(p=>p.id));
export const isDebugProgressPreset=id=>validIds.has(id);
export const fullMastery=r=>!!(r?.perfect&&r.efficient&&r.compact&&r.steady);
export function debugProgressSummary(p){
 const r=p.records||{},campaign=Array.from({length:CAMPAIGN_ORDER_COUNT},(_,i)=>r[i]),bonus=Array.from({length:BONUS_ORDER_COUNT},(_,i)=>r[CAMPAIGN_ORDER_COUNT+i]);
 const summarize=list=>({passed:list.filter(Boolean).length,mastery:list.filter(fullMastery).length,gold:list.filter(x=>x?.gold===true).length});
 return {campaign:summarize(campaign),bonus:summarize(bonus),goldParks:Array.from({length:CAMPAIGN_ORDER_COUNT/5},(_,i)=>levelGold(r,i)).filter(Boolean).length};
}
export function makeDebugProgress(id){
 if(!isDebugProgressPreset(id))throw RangeError('Unknown debug progression preset');
 const last=CAMPAIGN_ORDER_COUNT-1,total=CAMPAIGN_ORDER_COUNT+BONUS_ORDER_COUNT;
 const count=id==='fresh'||id==='unlocked'?0:id==='halfway'?25:['bonus','all-mastery','everything'].includes(id)?total:CAMPAIGN_ORDER_COUNT;
 const master=['campaign-mastery','all-mastery','everything'].includes(id),gold=id==='campaign-gold'||id==='everything';
 const records={};
 for(let i=0;i<count;i++){const w=WAVES[i]||bonusOrder(i);records[i]={perfect:master||gold||need(w)===w.count,efficient:master,compact:master,steady:master,gold};}
 const progress={version:3,unlocked:id==='unlocked'?last:Math.min(last,count),records,checkpoint:null};
 // Start on the next available order or show a synthetic final-order result.
 const wave=count>=CAMPAIGN_ORDER_COUNT?count-1:count;
 const game=wave>last?freshBonus(bonusLevelIndex(wave),bonusOrderIndex(wave)):fresh(Math.floor(wave/5));
 game.wave=wave;if(wave<=last)game.credits+=wave%5;
 if(count>=CAMPAIGN_ORDER_COUNT){
  const w=orderFor(game),r=records[wave],correct=r.perfect?w.count:need(w);
  game.phase='won';game.correct=correct;game.failed=w.count-correct;game.spawned=w.count;game.earnedMastery={...r};game.attempts=1;
  game.results=Array.from({length:w.count},(_,i)=>{const s=coneSpec(w,i,game.routeChoice);return {id:i,ok:i<correct,route:s.route,input:s.stack,expected:s.recipe,stack:i<correct?[...s.recipe]:[],history:[]};});
 }
 checkpoint(progress,game);
 return {progress,game};
}
