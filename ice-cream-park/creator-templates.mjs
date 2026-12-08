// Copy the actual authored definitions, never the player's campaign saves or proofs.
import {LEVEL_DEFS} from './campaign.mjs';
import {BONUS_ORDERS} from './bonus-orders.mjs';
import {TYPES,UNLOCK_LEVEL} from './sim.mjs?v=20261208-25';
import {validateLevel} from './level-codec.mjs?v=20261208-25';
const props=['tree','statue','picnic','fountain'];
export function campaignTemplate(level,bonus=null){
 if(!Number.isInteger(level)||level<0||level>=LEVEL_DEFS.length||bonus!==null&&(!Number.isInteger(bonus)||bonus<0||bonus>=3))throw RangeError('Unknown campaign template');
 const p=structuredClone(LEVEL_DEFS[level]);
 p.gateStyle=Math.min(2,Math.floor(level/4));
 p.props=p.obstacles.map(([x,z],i)=>({x,z,type:props[(level+i)%props.length]}));
 p.machines=Object.keys(TYPES).filter(t=>bonus!==null||UNLOCK_LEVEL[t]<=level+1);
 p.upgrades=bonus!==null||level>=6;
 if(bonus!==null){const w=structuredClone(BONUS_ORDERS[level*3+bonus]);p.money=w.money;p.name=(p.name+' · '+w.title).slice(0,48);p.orders=[w];}
 return validateLevel(p);
}
