import {challenges} from './stage-challenges.mjs';
import {weaponGates,weaponAvailable,weaponRequirement} from './weapon-unlocks.mjs';
import {gateProgress} from './vehicle-unlocks.mjs';
import {weapons} from './weapon-data.mjs';
import {attachTooltip} from './tooltips.mjs';
import {iconSquare} from './hud.mjs';
import {vehicles,isUnlocked,isEligible,progress,requirement,garage,garageGate,garageRequirement,cost} from './profile.mjs';
import {stages,modes,available} from './stages.mjs';
import {recipes,recipeName,recipeDescription} from './recipes.mjs';
import {journalRecipeView,journalWeaponView} from './journal.mjs';
import {icon} from './hud.mjs';
export const categories=[['all','All'],['vehicle','Vehicles'],['stage','Stages'],['mode','Rules'],['weapon','Weapons'],['evolution','Evolutions'],['challenge','Challenges'],['garage','Garage']];
export const statuses=[['all','All statuses'],['ready','Ready to buy'],['locked','Incomplete'],['complete','Completed']];
const number=n=>Math.floor(n).toLocaleString('en-US');
function time(n){return Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')}
function valueText(metric,n){return metric.endsWith(':best')||metric==='best'?time(n):number(n)}
export function unlockRows(p){const rows=[];for(const v of vehicles){if(!v.metric)continue;const owned=isUnlocked(p,v),eligible=isEligible(p,v),n=progress(p,v),state=owned?'complete':eligible?'ready':'locked';rows.push({id:v.id,category:'vehicle',name:v.name,requirement:requirement(v),state,status:owned?'Owned':eligible?'Available to purchase':'Locked',fraction:owned||eligible?1:Math.min(1,n/v.target),progress:owned||eligible?'Achievement complete':valueText(v.metric,n)+' / '+valueText(v.metric,v.target),price:v.price,affordable:p.scrap>=v.price,recent:eligible&&!owned&&p.lastUnlocks?.includes(v.name)})}for(const [category,list] of [['stage',stages],['mode',modes]])for(const item of list){if(!item.unlock)continue;const complete=available(p,item),isStageGate=typeof item.unlock==='string',prereqName=isStageGate?(stages.find(s=>s.id===item.unlock)?.name||item.unlock):null;rows.push({id:item.id,category,name:item.name,requirement:isStageGate?'Win 1 run on '+prereqName:'Survive '+item.unlock/60+' minutes in one run',state:complete?'complete':'locked',status:complete?'Unlocked':'Locked',fraction:isStageGate?Number(complete):Math.min(1,p.best/item.unlock),progress:complete?'Achievement complete':isStageGate?'0 / 1 win':time(p.best)+' / '+time(item.unlock)})}for(const w of weapons){const g=weaponGates[w.id];if(!g)continue;const view=journalWeaponView(p,w),complete=weaponAvailable(p,w.id),n=gateProgress(p,g.metric);rows.push({id:w.id,category:'weapon',name:view.name,icon:view.icon,desc:view.desc,requirement:weaponRequirement(w.id,id=>vehicles.find(v=>v.id===id)?.name||id,id=>stages.find(s=>s.id===id)?.name||id),state:complete?'complete':'locked',status:complete?'Unlocked':'Locked',fraction:complete?1:Math.min(1,n/g.target),progress:complete?'Available in upgrade pool':valueText(g.metric,n)+' / '+valueText(g.metric,g.target),recent:complete&&p.lastWeaponUnlocks?.includes(w.name)})}for(const g of garage){if(!g.slot)continue;const owned=(p.ranks[g.id]||0)>=g.max;const gate=garageGate(p,g);const eligible=owned||(gate?gate.met:false);const n=p.ranks[g.id]||0;const state=owned?'complete':eligible?'ready':'locked';const value=gate?gate.value:0;const target=gate?gate.target:0;rows.push({id:g.id,category:'garage',name:g.name,requirement:garageRequirement(p,g),state,status:owned?'Owned':eligible?'Available to purchase':'Locked',fraction:owned?1:(target?Math.min(1,value/target):0),progress:eligible?'Achievement Complete':gate?valueText(g.metric,value)+' / '+valueText(g.metric,target):'',price:g.price,affordable:p.scrap>=cost(g,n),recent:eligible&&!owned})}for(const recipe of recipes){const view=journalRecipeView(p,recipe),complete=!!view.unlocked,requirement=complete?recipeDescription(recipe):recipe.ingredients.map((i,k)=>view.ingredients[k].name+' R'+i.rank).join(' + ');rows.push({id:recipe.result,category:'evolution',name:view.result.name,icon:view.result.icon,desc:view.result.desc,ingredients:view.ingredients,requirement,state:complete?'complete':'locked',status:complete?'Unlocked':'Locked',fraction:Number(complete),progress:complete?'Available in later runs':'Max out any one ingredient in a run to unlock at settlement'})}for(const c of challenges){const complete=p.challenges?.includes(c.id),hidden=c.secret&&!complete;rows.push({id:c.id,category:'challenge',name:hidden?'Secret challenge':c.name,requirement:(hidden?c.hint:c.desc)+' · '+c.reward+' Scrap',state:complete?'complete':'locked',status:complete?'Completed':'Incomplete',fraction:Number(!!complete),progress:complete?'Reward claimed':stages.find(s=>s.id===c.stage).name+' · Single run'})}return rows}
export function filterRows(rows,category='all',status='all',query=''){const q=query.trim().toLowerCase(),order={ready:0,locked:1,complete:2};return rows.filter(r=>(category==='all'||r.category===category)&&(status==='all'||r.state===status)&&(!q||(r.name+' '+r.requirement).toLowerCase().includes(q))).sort((a,b)=>order[a.state]-order[b.state]||Number(!!b.recent)-Number(!!a.recent)||b.fraction-a.fraction||a.name.localeCompare(b.name))}
export function boardSummary(rows){return {total:rows.length,complete:rows.filter(r=>r.state==='complete').length,ready:rows.filter(r=>r.state==='ready').length,locked:rows.filter(r=>r.state==='locked').length}}
export function renderUnlockBoard(root,p,state,onBuy){root.className='unlock-board';const rows=unlockRows(p),totals=boardSummary(rows),heading=document.createElement('div');heading.className='unlock-summary';let statusSelect=null;for(const [label,n,targetStatus] of [['Completed',totals.complete+'/'+totals.total,'complete'],['Ready to buy',totals.ready,'ready'],['Incomplete',totals.locked,'locked']]){const el=document.createElement('button');el.type='button';el.className='unlock-summary-btn';el.setAttribute('aria-pressed',String(state.status===targetStatus));const strong=document.createElement('strong'),small=document.createElement('small');strong.textContent=n;small.textContent=label;el.append(strong,small);el.onclick=()=>{state.status=state.status===targetStatus?'all':targetStatus;if(statusSelect)statusSelect.value=state.status;for(const btn of heading.children)btn.setAttribute('aria-pressed',String(btn.dataset.status===state.status));populate()};el.dataset.status=targetStatus;heading.append(el)}const filters=document.createElement('div');filters.className='unlock-filters';function select(label,items,key){const el=document.createElement('select');el.setAttribute('aria-label',label);for(const [id,name] of items){const o=document.createElement('option');o.value=id;o.textContent=name;el.append(o)}el.value=state[key];el.onchange=()=>{state[key]=el.value;for(const btn of heading.children)btn.setAttribute('aria-pressed',String(btn.dataset.status===state.status));populate()};return el}statusSelect=select('Unlock status',statuses,'status');const search=document.createElement('input');search.type='search';search.placeholder='Find an unlock…';search.setAttribute('aria-label','Search unlocks');search.value=state.query;search.oninput=()=>{state.query=search.value;populate()};filters.append(select('Unlock category',categories,'category'),statusSelect,search);const list=document.createElement('div');list.className='unlock-list';function populate(){list.replaceChildren();const visible=filterRows(rows,state.category,state.status,state.query);if(!visible.length){const p=document.createElement('p');p.className='unlock-empty';p.textContent='No matching unlocks.';list.append(p);return}for(const row of visible){
  const card=document.createElement('article');
  card.className='unlock-card '+row.state;
  const tag=document.createElement('small');
  tag.className='unlock-kind';
  tag.textContent=categories.find(c=>c[0]===row.category)[1]+' \u00b7 '+row.status+(row.recent?' \u00b7 NEW':'');
  const name=document.createElement('h3');
  name.textContent=row.name;
  const req=document.createElement('p');
  req.textContent=row.requirement;
  const desc=row.desc?document.createElement('p'):null;
  if(desc){desc.className='unlock-desc';desc.textContent=row.desc}
  const head=document.createElement('div');
  head.className='unlock-card-head';
  const itemIcon = iconSquare(row.category==='weapon'?row.icon||row.id:row.id);
  head.append(itemIcon,name);
  card.append(tag,head);
  if(desc)card.append(desc);
  if(row.category!=='evolution')card.append(req);
  if(row.state!=='complete'){
   const meter=document.createElement('div');
   meter.className='unlock-meter';
   meter.setAttribute('role','progressbar');
   meter.setAttribute('aria-label',row.name+' progress');
   meter.setAttribute('aria-valuemin','0');
   meter.setAttribute('aria-valuemax','100');
   meter.setAttribute('aria-valuenow',String(Math.round(row.fraction*100)));
   const fill=document.createElement('i');
   fill.style.width=row.fraction*100+'%';
   meter.append(fill);
   const detail=document.createElement('small');
   detail.textContent=row.progress;
   attachTooltip(meter, {
     title: row.name + ' Progress',
     sections: [
       { text: row.progress },
       { label: 'Completion', text: Math.round(row.fraction * 100) + '%' },
     ],
   }, { touch: true });
   attachTooltip(detail, {
     title: row.name + ' Progress',
     sections: [
       { text: row.progress },
       { label: 'Completion', text: Math.round(row.fraction * 100) + '%' },
     ],
   }, { touch: true });
   card.append(meter,detail);
  }
  if(row.state==='ready'&&row.category!=='vehicle'&&row.category!=='garage'){
   const b=document.createElement('button');
   b.textContent='Buy \u00b7 '+number(row.price)+' Scrap';
   b.disabled=!row.affordable;
   b.onclick=()=>onBuy(row.id);
   card.append(b);
   if(!row.affordable){
    const need=document.createElement('small');
    need.textContent='Need '+number(row.price-p.scrap)+' more Scrap';
    card.append(need);
   }
  }else if(row.state==='ready'&&(row.category==='vehicle'||row.category==='garage')){
   const status=document.createElement('small');
   status.textContent='Buy in Garage';
   status.style.color='#c7ab86';
   card.append(status);
  }
  list.append(card)}}root.append(heading,filters,list);populate()}
