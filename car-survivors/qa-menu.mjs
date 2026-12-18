import {runDraft,applyRunDraft,profileDraft,applyProfileDraft,completeProfile,maxGarage,freshProfile} from './qa-state.mjs';
import {allWeapons,weapons} from './weapon-data.mjs';
import {equipment} from './stats.mjs';
import {garage,vehicles} from './profile.mjs';
import {stages} from './stages.mjs';
import {challenges} from './stage-challenges.mjs';
import {weaponGates} from './weapon-unlocks.mjs';
const el=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node};
function button(text,fn){const b=el('button','',text);b.type='button';b.onclick=fn;return b}
function field(parent,label,object,key,{min=0,max=1e9,step=1,onChange=()=>{}}={}){
 const l=el('label','qa-field'),input=el('input');input.type='number';input.min=min;input.max=max;input.step=step;input.required=true;input.value=object[key]??0;
 input.oninput=()=>{object[key]=input.valueAsNumber;onChange()};l.append(el('span','',label),input);parent.append(l);return input;
}
function check(parent,label,value,change){const l=el('label','qa-check'),i=el('input');i.type='checkbox';i.checked=value;i.onchange=()=>change(i.checked);l.append(i,el('span','',label));parent.append(l);return i}
function group(parent,name,open=false){const d=el('details','qa-group');d.open=open;d.append(el('summary','',name));const body=el('div','qa-fields');d.append(body);parent.append(d);return body}
function membership(o,key,id,on){const list=new Set(o[key]||[]);if(on)list.add(id);else list.delete(id);o[key]=[...list]}
function select(options,value,change,label){const s=el('select');s.setAttribute('aria-label',label);for(const [id,name] of options){const o=el('option','',name);o.value=id;s.append(o)}s.value=value;s.onchange=()=>change(s.value);return s}
function slots(parent,d,key,defs,count,overclock){
 const entries=Array.from({length:count},(_,i)=>({...d[key][i]}));
 function sync(){d[key]=entries.filter(q=>q.id).map(({id,rank})=>({id,rank}))}
 for(let i=0;i<count;i++){
  const q=entries[i],row=el('div','qa-slot'),rank=el('input');rank.type='number';rank.min=1;rank.step=1;rank.required=true;rank.setAttribute('aria-label',key+' slot '+(i+1)+' rank');
  function update(){rank.disabled=!q.id;rank.max=(defs.find(v=>v.id===q.id)?.max||1)+(overclock?5:0);rank.value=q.rank||1}
  const pick=select([['','Empty'],...defs.map(v=>[v.id,v.name])],q.id||'',id=>{q.id=id;q.rank=1;update();sync()},key+' slot '+(i+1));
  rank.oninput=()=>{q.rank=rank.valueAsNumber;sync()};update();row.append(pick,rank);parent.append(row);
 }
}
export function createQAMenu(){
 const dialog=el('dialog','qa-dialog');dialog.setAttribute('aria-label','QA cheat menu');document.body.append(dialog);
 let onClose=null;
 dialog.addEventListener('close',()=>{const fn=onClose;onClose=null;fn?.()});
 function open(name,d,render,apply,close){
  if(dialog.open)return;onClose=close;
  const form=el('form','qa-form'),heading=el('h2','',name),copy=el('p','qa-intro','Changes apply to ordinary game state. No alternate difficulty or reward rules are enabled.');
  const body=el('div','qa-body'),error=el('p','qa-error');error.setAttribute('role','alert');
  const actions=el('div','qa-actions'),confirm=el('button','primary','Apply changes');confirm.type='submit';
  actions.append(button('Cancel',()=>dialog.close()),confirm);form.append(heading,copy,body,error,actions);dialog.replaceChildren(form);
  function redraw(){body.replaceChildren();render(body,d,redraw)}
  redraw();
  form.onsubmit=e=>{e.preventDefault();try{if(!form.reportValidity())return;apply(d);dialog.close()}catch(err){error.textContent=err.message||String(err)}};
  dialog.showModal();
 }
 function run(s,close){
  const d=runDraft(s);
  open('Run cheat menu',d,(body,d)=>{
   const time=group(body,'Run progression',true);
   field(time,'Elapsed level seconds',d,'time',{max:s.rules.endless?86400:s.rules.duration,step:'any'});field(time,'Player level',d,'level',{min:1,max:10000});field(time,'Banked XP',d,'xp',{max:1e8,step:'any'});
   const note=el('p','qa-note','Time edits retain current enemies and pickups, skip crossed scheduled encounters and do not replay processed encounters in this lap. Set the clock just before a boss milestone to test its spawn.');time.append(note);
   const resources=group(body,'Resources',true);
   field(resources,'Current health',d,'hp',{min:0,step:'any'});field(resources,'Current Nitro',d,'nitro',{step:'any'});field(resources,'Run Scrap',d,'scrap');field(resources,'Wrecks',d,'kills');
   for(const k of ['reroll','skip','banish'])field(resources,k[0].toUpperCase()+k.slice(1),d.tokens,k,{max:9999});
   slots(group(body,'Weapons',true),d,'weapons',allWeapons,s.rules.slots,true);slots(group(body,'Equipment',true),d,'equipment',equipment,s.rules.equipmentSlots||4,false);
   body.append(el('p','qa-note','Select any weapon or evolution directly. Overclock ranks require level 25. Unchanged weapons retain their active timers.'));
  },d=>applyRunDraft(s,d),close);
 }
 function meta(p,commit,close){
  let d=profileDraft(p);
  open('Progression cheat menu',d,(body,d,redraw)=>{
   const quick=group(body,'Presets',true);
   quick.append(button('Unlock all content and vehicles',()=>{completeProfile(d);redraw()}),button('Max garage',()=>{maxGarage(d);redraw()}),button('Add 100,000 Scrap',()=>{d.scrap+=100000;redraw()}),button('Reset profile draft',()=>{if(globalThis.confirm('Reset Wreckoning profile progression? Changes are saved only when Apply is pressed.')){for(const key of Object.keys(d))delete d[key];Object.assign(d,freshProfile());redraw()}}));
   const progression=group(body,'Overall progression',true);
   for(const [k,label] of [['scrap','Scrap'],['runs','Runs'],['wins','Wins'],['best','Best survival (seconds)'],['kills','Lifetime wrecks'],['earned','Lifetime Scrap earned']])field(progression,label,d,k);
   const achievements=group(body,'Achievement counters');
   for(const [k,label] of [['rams','Successful rams'],['ramKills','Ram kills'],['pickups','Pickups'],['props','Props destroyed'],['maxLevel','Highest level']])field(achievements,label,d.achievements,k);
   const stage=group(body,'Stage records');
   for(const v of stages){const r=d.stageRecords[v.id]||{best:0,wins:0},onChange=()=>d.stageRecords[v.id]=r;field(stage,v.name+' best (s)',r,'best',{onChange});field(stage,v.name+' wins',r,'wins',{onChange})}
   const garageGroup=group(body,'Garage upgrades');
   for(const g of garage){field(garageGroup,g.name,d.ranks,g.id,{max:g.max});if(!g.slot)check(garageGroup,g.name+' enabled',!d.disabled.includes(g.id),on=>membership(d,'disabled',g.id,!on))}
   const owned=group(body,'Vehicles');
   for(const v of vehicles.filter(v=>v.metric)){
    const l=el('label','qa-field');l.append(el('span','',v.name),select([['locked','Locked'],['eligible','Eligible'],['owned','Owned']],d.owned.includes(v.id)?'owned':d.unlocked.includes(v.id)?'eligible':'locked',value=>{membership(d,'unlocked',v.id,value!=='locked');membership(d,'owned',v.id,value==='owned')},v.name+' ownership'));owned.append(l);
   }
   const records=group(body,'Vehicle records');
   for(const v of vehicles){const r=d.vehicleRecords[v.id]||{best:0,level:0,wins:0},onChange=()=>d.vehicleRecords[v.id]=r;const row=el('details','qa-group');row.append(el('summary','',v.name));const fields=el('div','qa-fields');for(const [k,label] of [['best','Best (s)'],['level','Highest level'],['wins','Wins']])field(fields,label,r,k,{onChange});row.append(fields);records.append(row)}
   const weaponsGroup=group(body,'Weapon unlocks');
   for(const v of weapons.filter(v=>weaponGates[v.id]))check(weaponsGroup,v.name,d.weaponUnlocks.includes(v.id),on=>membership(d,'weaponUnlocks',v.id,on));
   const discoveries=group(body,'Weapon and evolution discoveries');
   for(const v of allWeapons)check(discoveries,v.name,(v.advanced?d.advanced:d.discovered).includes(v.id),on=>{membership(d,'discovered',v.id,on);if(v.advanced)membership(d,'advanced',v.id,on)});
   const objectives=group(body,'Completed challenges');for(const c of challenges)check(objectives,c.name,d.challenges.includes(c.id),on=>membership(d,'challenges',c.id,on));
   body.append(el('p','qa-note','Normal unlock gates are recalculated on apply. Items whose achievement requirements still pass will remain eligible. Edits affect future runs, not an already active build.'));
  },d=>commit(applyProfileDraft(d)),close);
 }
 return {dialog,run,meta};
}
