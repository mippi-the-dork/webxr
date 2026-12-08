import {isBonusWave,CAMPAIGN_ORDER_COUNT} from './bonus-orders.mjs';
import {BONUS_COUNTS} from './bonus-census-data.mjs?v=20261208-38';
import {PASS_CAP,MASTERY_CAP,sharedCountLabel} from './shared-analysis.mjs?v=20261208-36';
export function bonusSolutionCounts(game){
 if(!game||game.customLevel||game.testOrder||!isBonusWave(game.wave))return null;
 const row=BONUS_COUNTS[game.wave-CAMPAIGN_ORDER_COUNT];
 return row?{passing:row[0],mastery:row[1],passingDone:!!row[2],masteryDone:!!row[3]}:null;
}
export function bonusCountLabel(counts,key){return sharedCountLabel(counts[key],key==='passing'?PASS_CAP:MASTERY_CAP,counts[key+'Done']);}
