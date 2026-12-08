// Copy the actual authored definitions, never the player's campaign saves or proofs.
import {LEVEL_DEFS} from './campaign.mjs';
import {BONUS_ORDERS} from './bonus-orders.mjs';
import {TYPES,UNLOCK_LEVEL,customOrderBudget} from './sim.mjs?v=20261208-25';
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

// Single-order starters preserve authored mechanics, budget and geometry, not solutions.
export const MECHANIC_STARTERS=Object.freeze([
 {level:0,order:0,label:'Basic timing'},{level:0,order:3,label:'Slow cones'},
 {level:1,order:1,label:'Cherry protection'},{level:2,order:0,label:'Stand conflicts'},
 {level:4,order:0,label:'Unscooper'},{level:5,order:0,label:'Fixed stands'},
 {level:6,order:0,label:'Upgraded patterns'},{level:7,order:0,label:'Logs'},
 {level:8,order:0,label:'Birds'},{level:9,order:0,label:'Multiple paths'}
]);
export function mechanicTemplate(index){const entry=MECHANIC_STARTERS[index];if(!entry)throw RangeError('Unknown mechanic starter');const p=campaignTemplate(entry.level);p.money=customOrderBudget(p,entry.order);p.orders=[p.orders[entry.order]];p.name=('Practice park · '+entry.label).slice(0,48);return validateLevel(p);}
