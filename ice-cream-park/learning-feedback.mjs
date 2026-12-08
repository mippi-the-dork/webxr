// Diagnosis only examines completed cone results, never a future layout.
import {TYPES,flavorOf,isDirty} from './sim.mjs?v=20261208-25';
const name=k=>TYPES[flavorOf(k)]?.name||flavorOf(k);
const tally=a=>{const counts=new Map();for(const k of a)counts.set(k,(counts.get(k)||0)+1);return counts;};
const difference=(a,b)=>{const left=tally(b);return a.filter(k=>{const n=left.get(k)||0;if(n){left.set(k,n-1);return false;}return true;});};
export function diagnoseCone(result){
 if(result.ok)return {kind:'accepted',title:'Recipe matched',detail:'Every scoop was correct.',causes:[]};
 const {stack=[],expected=[],history=[]}=result,missing=difference(expected,stack.map(flavorOf)),extra=difference(stack.map(flavorOf),expected),dirty=stack.filter(isDirty);
 let kind,title,detail;
 if(dirty.length){kind='spoiled';title='Spoiled scoop';detail='The '+dirty.map(name).join(', ')+' must be removed before delivery.';}
 else if(!missing.length&&!extra.length){kind='sequence';title='Wrong scoop order';detail='The flavors match, but the bottom-to-top sequence is different.';}
 else if(missing.length&&extra.length){kind='wrong';title='Wrong flavor';detail='Still needed: '+missing.map(name).join(', ')+'. Not ordered: '+extra.map(name).join(', ')+'.';}
 else if(missing.length){kind='missing';title='Missing scoop';detail='Still needed: '+missing.map(name).join(', ')+'.';}
 else {kind='extra';title='Extra scoop';detail='Not ordered: '+extra.map(name).join(', ')+'.';}
 const causes=[],labels={clash:'Stand conflict',capped:'Cherry blocked an action',bird:'Bird spoiled a scoop',log:'Log removed a scoop',empty:'Nothing to add or remove'};
 for(const [reason,label] of Object.entries(labels)){
  const indices=history.flatMap((h,i)=>h.reason===reason&&(!['bird','log'].includes(reason)||h.changed)?[i]:[]);
  if(indices.length)causes.push({reason,label,indices});
 }
 // Repeated triggers are observations rather than a claim that they caused rejection.
 const changed=history.flatMap((h,i)=>h.changed&&h.uid!==undefined&&h.type!=='reclaim'?[i]:[]);
 const repeated=changed.filter(i=>changed.some(j=>j!==i&&history[j].uid===history[i].uid));
 if(repeated.length)causes.push({reason:'repeat',label:'Stand added more than once',indices:repeated});
 return {kind,title,detail,missing,extra,causes};
}
export function orderDiagnosis(results){const counts={};for(const r of results)if(!r.ok){const d=diagnoseCone(r);counts[d.kind]=(counts[d.kind]||0)+1;}return counts;}
export function traceLocations(history,indices){const ids=new Set();for(const i of indices){const h=history[i];if(!h)continue;for(const id of [h.tile,h.slot])if(Number.isInteger(id)&&id>=0)ids.add(id);}return [...ids];}
export const DIAGNOSIS_LABELS={missing:'Missing scoops',extra:'Extra scoops',wrong:'Wrong flavors',sequence:'Wrong scoop order',spoiled:'Spoiled scoops'};

export function traceActionLabel(h){
 if(h.reason==='log')return h.changed?'Top scoop knocked off':'Log crossed · cone empty';
 if(h.reason==='bird')return h.changed?'Top scoop spoiled':h.before?.length?'Already spoiled · no change':'Bird drop · cone empty';
 if(h.reason==='clash')return 'Clash: all cancel';
 if(h.reason==='capped')return 'Blocked by Cherry';
 if(h.reason==='empty')return h.type==='reclaim'?'No scoop to remove':h.type==='cherry'?'Cherry needs a scoop':'Nothing to process';
 return h.type==='reclaim'?'Removed':'Added';
}
