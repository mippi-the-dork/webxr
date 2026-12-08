// Authoring helpers use the existing v1 share schema. A single input variant
// repeats for every cone, so uniform incoming stacks need no format migration.
import {coneSpec,phaseAfter} from './sim.mjs?v=20261208-25';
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

// The author sees reusable types; the existing share format still carries
// a flat spawn sequence of resolved specs. Identical types are grouped by
// behavior, not an arbitrary authoring ID, so old parks import losslessly.
const keyOf=spec=>JSON.stringify(spec);
export function coneTypes(order){
 const types=[],sequence=[],keys=new Map();
 for(let i=0;i<order.count;i++){
  const spec=creatorSpec(order,i),key=keyOf(spec);let type=keys.get(key);
  if(type===undefined){type=types.length;keys.set(key,type);types.push({spec,slots:[]});}
  types[type].slots.push(i);sequence.push(type);
 }
 return {types,sequence};
}
export function setTypeSpec(order,slot,patch){
 const {types,sequence}=coneTypes(order),target=sequence[slot];
 if(target===undefined)return order;
 order.inputs=sequence.map((type,i)=>type===target?{...creatorSpec(order,i),...structuredClone(patch)}:creatorSpec(order,i));
 return order;
}
export function assignConeType(order,slot,type){
 const {types}=coneTypes(order);
 if(!types[type]||slot<0||slot>=order.count)return order;
 return setIndividualSpec(order,slot,structuredClone(types[type].spec));
}
export function moveConeSlot(order,slot,to){
 if(!Number.isInteger(slot)||!Number.isInteger(to)||slot<0||to<0||slot>=order.count||to>=order.count||slot===to)return order;
 const inputs=Array.from({length:order.count},(_,i)=>creatorSpec(order,i));
 inputs.splice(to,0,inputs.splice(slot,1)[0]);order.inputs=inputs;return order;
}
// Timing is relative to the first entrance, independent of planning time.
export function entranceSchedule(order){
 let pulse=phaseAfter(0,creatorSpec(order).phase),first=pulse;const timeline=[];
 for(let i=0;i<order.count;i++){const spec=creatorSpec(order,i);if(i) pulse=phaseAfter(pulse+order.gap-1,spec.phase);timeline.push({pulse,offset:pulse-first,phase:spec.phase});}
 return timeline;
}

export function repeatConePattern(order,length){
 if(!Number.isInteger(length)||length<1||length>=order.count)return order;
 const first=Array.from({length},(_,i)=>creatorSpec(order,i));
 order.inputs=Array.from({length:order.count},(_,i)=>structuredClone(first[i%length]));return order;
}
