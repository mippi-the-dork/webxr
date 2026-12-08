// Authored campaign calibration. Rule complexity is the baseline; only a
// documented, proven design constraint can adjust a built-in order's rating.
// Community/workshop orders continue using the shared rule-based estimate.
import {LEVEL_DEFS} from './campaign.mjs?v=20261208-audit1';
import {bonusLevelIndex,bonusOrder,isBonusWave} from './bonus-orders.mjs';
import {orderComplexity} from './park-design.mjs?v=20261208-learning1';
import {difficultyTier} from './difficulty.mjs?v=20261208-25';
const calibration=Object.freeze({
 30:{delta:2,reason:'A fixed layout requires a different pattern'},
 31:{delta:2,reason:'A fixed layout requires a different pattern'},
 33:{delta:2,reason:'A fixed layout requires a different pattern'},
 34:{delta:2,reason:'A fixed layout requires a different pattern'},
 // First log lesson has a one-stand reference and 136 full-mastery layouts;
 // don't overstate the challenge just because two existing mechanics coexist.
 35:{delta:-1,reason:'Focused log introduction'}
});
export function campaignDifficulty(wave){
 const bonus=isBonusWave(wave),def=LEVEL_DEFS[bonus?bonusLevelIndex(wave):Math.floor(wave/5)];
 const base=bonus?orderComplexity({...def,orders:[bonusOrder(wave)]},0):orderComplexity(def,wave%5);
 const c=calibration[wave];if(!c)return base;
 const score=Math.max(0,base.score+c.delta);
 return {score,...difficultyTier(score),reasons:[...base.reasons,c.reason]};
}
