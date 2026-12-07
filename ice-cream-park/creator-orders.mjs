// Authoring helpers use the existing v1 share schema. A single input variant
// repeats for every cone, so uniform incoming stacks need no format migration.
import {coneSpec} from './sim.mjs?v=20261207-4';
export const creatorSpec=(order,index=0)=>coneSpec(order,index,'choice');
export function usesIndividualCones(order){
 if(order.count<=1)return false;
 if((order.inputs?.length||0)>1)return true;
 const first=JSON.stringify(creatorSpec(order));
 return Array.from({length:order.count},(_,i)=>creatorSpec(order,i)).some(s=>JSON.stringify(s)!==first);
}
export function setUniformSpec(order,patch={}){
 const s={...creatorSpec(order),...patch};
 order.recipe=[...s.recipe];order.pace=s.pace;
 if(s.phase!==1||order.phase!==undefined)order.phase=s.phase;
 delete order.pre;delete order.mixed;
 if(s.stack.length||s.route!==0)order.inputs=[{stack:[...s.stack],route:s.route}];
 else delete order.inputs;
 return order;
}
export function enableIndividualCones(order){
 order.inputs=Array.from({length:order.count},(_,i)=>creatorSpec(order,i));
 return order;
}
export function setIndividualSpec(order,index,patch){
 const specs=Array.from({length:order.count},(_,i)=>creatorSpec(order,i));
 specs[index]={...specs[index],...patch};order.inputs=specs;return order;
}
