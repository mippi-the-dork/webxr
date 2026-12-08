// Developer-only presets write an ordinary campaign save, with no cheat marker.
import {CAMPAIGN_ORDER_COUNT,BONUS_ORDER_COUNT,bonusOrder} from './bonus-orders.mjs';
import {WAVES,fresh,need,orderFor,mastery} from './sim.mjs?v=20261208-25';
import {checkpoint,saveProgress} from './progression.mjs?v=20261208-25';
import {CONTROLS_KEY,loadControlGuide} from './controls-guide.mjs?v=20261208-onboarding1';
import {lessonsThrough,markModifiers} from './modifier-guide.mjs?v=20261208-brief1';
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
export function presetDetails(id){
 if(!isDebugProgressPreset(id))throw RangeError('Unknown debug progression preset');
 const count=id==='fresh'||id==='unlocked'?0:id==='halfway'?25:['bonus','all-mastery','everything'].includes(id)?CAMPAIGN_ORDER_COUNT+BONUS_ORDER_COUNT:CAMPAIGN_ORDER_COUNT;
 return {count,wave:count>=CAMPAIGN_ORDER_COUNT?count-1:count,master:['campaign-mastery','all-mastery','everything'].includes(id),gold:id==='campaign-gold'||id==='everything'};
}
export function makeDebugProgress(id,completedGame=null){
 const {count,wave,master,gold}=presetDetails(id),last=CAMPAIGN_ORDER_COUNT-1;
 const records={};
 for(let i=0;i<count;i++){const w=WAVES[i]||bonusOrder(i);records[i]={perfect:master||gold||need(w)===w.count,efficient:master,compact:master,steady:master,gold};}
 const progress={version:3,unlocked:id==='unlocked'?last:Math.min(last,count),records,checkpoint:null};
 // A finished checkpoint must come from the live simulation, not invented cone histories.
 const completed=count>=CAMPAIGN_ORDER_COUNT;
 const game=completed?structuredClone(completedGame):fresh(Math.floor(wave/5));
 if(!game||completed&&(game.phase!=='won'||game.wave!==wave||game.results.length!==orderFor(game).count||game.correct<need(orderFor(game))||fullMastery(mastery(game))!==master))throw Error('Preset requires a matching completed reference run');
 game.wave=wave;
 if(completed){
  game.earnedMastery={...mastery(game),gold};
  records[wave]={...game.earnedMastery};
  game.events=[];game.undo=null;
 }else game.credits+=wave%5;
 // Campaign score reflects previous accepted cones; bonus orders are independent runs.
 if(wave<=last)game.score=Object.keys(records).reduce((score,key)=>{
  const i=Number(key),w=WAVES[i];return score+(i===wave&&completed?game.correct:records[i].perfect?w.count:need(w));
 },0);
 checkpoint(progress,game);
 return {progress,game};
}

// Only the existing save schema and existing onboarding keys are written.
export function saveProgressPreset(storage,id,prepared){
 const {count}=presetDetails(id),seen=loadControlGuide(storage);
 if(!saveProgress(storage,prepared.progress))return false;
 markModifiers(storage,[],count?lessonsThrough(Math.min(WAVES.length-1,count-1)):[]);
 try{storage.setItem(CONTROLS_KEY,JSON.stringify({standard:count>0,ar:id==='fresh'?false:seen.ar}));}catch{}
 return true;
}
