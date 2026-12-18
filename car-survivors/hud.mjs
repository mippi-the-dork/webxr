import {radiationNotice} from './radiation-zone.mjs';
import {weaponFeedback,shieldSlotFeedback} from './weapon-feedback.mjs';
import {attachTooltip} from './tooltips.mjs';
import {upgradeIdentity,recipeProgress,ingredientPresentation} from './item-presentation.mjs';
import {shieldLabel} from './shield-art.mjs';
import {inventorySignature} from './render-performance.mjs';
import {itemDescription,itemContext,upgradePreview,hudHelp,evolutionPreview,weaponUpgradePreview} from './item-help.mjs';
import {gaugeFraction,createOdometer} from './dashboard.mjs';
import {allWeapons,rankDescription,weaponStats} from './weapon-data.mjs';
import {milestoneGrowth} from './xp.mjs';
import {equipment} from './stats.mjs';
import {stageById} from './stages.mjs';
const icons={lock:"M6 11h12v9H6z M8 11V8a4 4 0 0 1 8 0v3 M12 14v3","rail":"M3 8h15M3 16h15M6 12h16M18 8l4 4-4 4","rear":"M4 7h9v10H4z M13 10h7 M13 14h7 M20 7l3 3-3 3","boost-arc":"M3 19V8l5-5 M21 19V8l-5-5 M13 3l-5 10h6l-3 8","harpoon":"M4 19l13-13 M13 4h7v7 M4 15v4h4 M9 20l-5-5","oil":"M12 2c3 6 8 10 8 14a8 6 0 0 1-16 0c0-4 5-8 8-14z M7 17l4 2","broadside":"M9 4h6v16H9z M9 8H2l4-4 M2 8l4 4 M15 16h7l-4-4 M22 16l-4 4","seeker":"M3 20Q3 8 15 9 M12 4l9-2-2 9-7-7 M9 15l5 5","repulsor":"M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M12 2v4 M12 18v4 M2 12h4 M18 12h4 M4 4l3 3 M17 17l3 3","distance":"M2 18h20 M4 13h8l8-5-8-5H4z M8 3v10 M12 5v6","charge":"M4 6h16v14H4z M9 3h6v3 M13 8l-4 6h5l-2 4","sentry":"M4 20h16 M8 20l4-6 4 6 M5 6h10v8H5z M15 8h7v4h-7","revenge":"M4 5l8 7-8 7 M20 5l-8 7 8 7 M12 2v5 M12 17v5","chain":"M3 6h5v5H3z M16 13h5v5h-5z M8 8l6 1-3 5 5 2","mark":"M12 2v4 M12 18v4 M2 12h4 M18 12h4 M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12 M10 9l4 6 M14 9l-4 6","vortex":"M12 12c4-5 9 1 5 6-5 6-16 1-15-7 1-7 10-11 17-6 M12 12l-3-2","radial":"M12 2v7 M12 15v7 M2 12h7 M15 12h7 M5 5l4 4 M15 15l4 4 M5 19l4-4 M15 9l4-4","idle-regulator":"M3 12h4l2-7 4 14 3-7h5","starter-motor":"M4 6h13v12H4z M17 9h5v6h-5 M8 10l4 2-4 2","odometer":"M3 5h18v14H3z M7 9h2v6H7z M13 9h4v6h-4z","capacitor-bank":"M3 5h18v14H3z M8 8v8 M11 8v8 M15 8v8 M18 8v8","sentry-battery":"M5 5h14v16H5z M9 2h6v3 M8 13h8 M12 9v8","revenge-coil":"M3 6q5 0 5 6t5 6 5-6 3-6 M3 18q5 0 5-6t5-6 5 6 3 6","arc-conductor":"M3 4h5v5H3z M16 15h5v5h-5z M8 6l7 4-5 4 6 3","demolition-fuse":"M6 10h12v11H6z M12 10V5l4-3 M17 2l4 2 M19 7l3 2","magnetic-core":"M12 3l8 5v8l-8 5-8-5V8z M12 7v10 M7 12h10 M9 9l6 6 M15 9l-6 6","flare-rack":"M3 6h18v12H3z M7 8v8 M12 8v8 M17 8v8","nitro-recycler":"M6 6a8 8 0 0 1 13 5 M19 5v6h-6 M18 18a8 8 0 0 1-13-5 M5 19v-6h6",transmission:'M4 4v16 M12 4v16 M20 4v8 M4 12h16',brakes:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18 M12 7v6 M12 16v1',steering:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20 M2 10h20 M12 10v12',tires:'M6 3h12v18H6z M9 3v18 M15 3v18', 'nitro-tank':'M8 6h8v15H8z M10 3h4v3 M8 12h8','nitro-valve':'M4 8h16v8H4z M12 3v5 M8 3h8','nitro-pump':'M4 4h12v16H4z M16 7h4v10h-4','boost-injector':'M13 2L5 13h7l-1 9 8-12h-7z','ram-bumper':'M3 8h18v8H3z M7 8v8 M17 8v8','impact-cage':'M4 4h16v16H4z M4 4l16 16 M20 4L4 20',gun:'M3 10h13l5 3-5 3H3z M7 16v5h4v-5',rocket:'M4 17l12-12 5-1-1 5L8 21z M4 12v5 M12 20h5',pulse:'M12 2v5 M12 17v5 M2 12h5 M17 12h5 M7 7a7 7 0 1 0 10 10',scatter:'M3 12h7 M10 12l11-8 M10 12h11 M10 12l11 8',mine:'M4 16h16l-3-7H7z M12 9V4 M8 4h8',drone:'M4 4l16 16 M20 4L4 20 M8 8h8v8H8z',saw:'M12 2l3 4 5 1-1 5 3 4-5 2-2 4-4-3-5 1-1-5-3-3 4-4 1-5z',ricochet:'M3 18l6-12 6 12 6-12 M17 6h4v4',tesla:'M13 2L5 13h7l-1 9 8-12h-7z',cleaver:'M4 20L17 3l4 4-11 13z',mortar:'M3 20h18 M7 17L16 3l5 3-9 14',fuel:'M12 2c1 7 8 8 8 14a8 8 0 0 1-16 0c0-4 4-6 8-14z',cryo:'M12 2v20 M3 7l18 10 M3 17L21 7',shield:'M12 2l9 4v6c0 5-5 9-9 10-4-1-9-5-9-10V6z',damage:'M4 20L20 4 M13 4h7v7',armor:'M4 4h16v13l-8 5-8-5z',health:'M12 21L3 12a5 5 0 0 1 9-6 5 5 0 0 1 9 6z',regen:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',rate:'M12 3a9 9 0 1 0 9 9 M12 6v6l5 2',area:'M4 9V4h5 M15 4h5v5 M20 15v5h-5 M9 20H4v-5',velocity:'M2 8h15l-4-4 M17 8l-4 4 M4 16h16l-4-4 M20 16l-4 4',duration:'M5 3h14 M5 21h14 M7 3v5l5 4-5 4v5 M17 3v5l-5 4 5 4v5',amount:'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z',speed:'M3 18a9 9 0 1 1 18 0 M12 15l5-7',magnet:'M4 4v10a8 8 0 0 0 16 0V4h-5v10a3 3 0 0 1-6 0V4z',luck:'M12 12c-12-10 0-15 0-4 0-11 12-6 0 4 12 10 0 15 0 4 0 11-12 6 0-4z',growth:'M4 20V14h4v6 M10 20V9h4v11 M16 20V4h4v16',greed:'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18 M12 6v12 M8 9h7 M9 15h7',threat:'M12 3l10 18H2z M12 9v5 M12 17v1',revival:'M3 12a9 9 0 1 0 3-7 M3 3v9h9',omni:'M12 2l10 10-10 10L2 12z M12 7v10 M7 12h10',guard:'M12 2l9 4v6c0 5-5 9-9 10-4-1-9-5-9-10V6z M8 12l3 3 5-6',density:'M3 4h5v5H3z M10 4h5v5h-5z M17 4h4v5h-4z M3 14h5v5H3z M10 14h5v5h-5z M17 14h4v5h-4z',repair:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z'};
export function iconPath(id){return icons[allWeapons.find(w=>w.id===id)?.behavior||id]||'M4 4h16v16H4z'}
export function icon(id){const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');const p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d',iconPath(id));p.setAttribute('fill','none');p.setAttribute('stroke','currentColor');p.setAttribute('stroke-width','1.7');p.setAttribute('stroke-linejoin','round');p.setAttribute('stroke-linecap','round');svg.append(p);return svg}
export function clock(t){t=Math.max(0,Math.floor(t));return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')}
export function fraction(n,d){return d>0?Math.max(0,Math.min(1,n/d)):0}
export function inventory(s){return {weapons:Array.from({length:s.rules.slots},(_,i)=>s.weapons[i]||null),passives:Array.from({length:s.rules.equipmentSlots||4},(_,i)=>equipment.filter(e=>s.ranks[e.id]>0).map(e=>({id:e.id,rank:s.ranks[e.id]}))[i]||null)}}
function slot(item,s){const el=document.createElement('div');el.className='equipment-slot';if(!item){el.classList.add('empty');el.textContent='+';el.setAttribute('aria-label','Empty slot');return el}const d=allWeapons.find(w=>w.id===item.id)||equipment.find(e=>e.id===item.id);el.classList.toggle('evolved',!!d?.advanced);el.classList.toggle('overclock',!!d&&item.rank>d.max);el.append(icon(item.id));const rank=document.createElement('span');rank.textContent=d?.advanced?'★'+(item.rank>d.max?'+'+(item.rank-d.max):item.rank):item.rank>d?.max?'+'+(item.rank-d.max):item.rank;el.append(rank);el.tabIndex=0;el.setAttribute('aria-label',(d?.name||item.id)+' · Rank '+item.rank);attachTooltip(el,{title:(d?.name||item.id)+' · Rank '+item.rank,sections:[{text:itemDescription(item.id)},{label:'Build context',text:itemContext(item.id,s)}]},{touch:true});return el}
export function makeHUD(){const get=id=>document.getElementById(id),nodes=Object.fromEntries(['hud-time','hud-stage','hud-wave','hud-level','hud-hp','hud-xp','hud-hp-fill','hud-xp-fill','hud-kills','hud-scrap','hud-status','hud-weapons','hud-passives','hud-progress','hud-progress-fill','hud-nitro','hud-nitro-fill'].map(id=>[id,get(id)]));for(const [id,description] of Object.entries(hudHelp)){const el=get(id);if(!el)continue;if(el.tagName!=='BUTTON')el.tabIndex=0;attachTooltip(el,{title:description.split(':')[0],sections:[{text:description}]},{touch:el.tagName!=='BUTTON'})}let previous='',lastRun=null;const wrecks=createOdometer(nodes['hud-kills']),scrap=createOdometer(nodes['hud-scrap']);const gauge=(id,n,d)=>{const v=gaugeFraction(n,d),el=nodes['hud-'+id+'-fill'];el.style.strokeDasharray=v*100+' 100';document.getElementById('dial-'+id).classList.toggle('low',v<=.25)};const text=(id,v)=>{if(nodes[id].textContent!==String(v))nodes[id].textContent=v};return {update(s){text('hud-time',clock(s.time));text('hud-stage',stageById(s.rules.stage).name);text('hud-wave',!s.started?'READY · LEAVE START CIRCLE':'WAVE '+s.wave+(s.waveName?' · '+s.waveName:''));text('hud-level','LV '+s.level);text('hud-hp',Math.ceil(s.p.hp)+' / '+Math.round(s.stats.hp));text('hud-xp',Math.floor(s.xp)+' / '+s.nextXP);gauge('hp',s.p.hp,s.stats.hp);gauge('xp',s.xp,s.nextXP);nodes['hud-progress-fill'].style.width=fraction(s.rules.endless?s.time%s.rules.duration:s.time,s.rules.duration)*100+'%';const reset=lastRun!==s;wrecks.update(s.kills,reset);scrap.update(s.scrap,reset);lastRun=s;text('hud-nitro',Math.ceil(s.nitro)+' / '+Math.round(s.stats.nitroCapacity));gauge('nitro',s.nitro,s.stats.nitroCapacity);document.getElementById('dial-nitro').classList.toggle('jammed',s.jamTimer>0);document.getElementById('dial-nitro').classList.toggle('boosting',s.boosting);document.getElementById('nitro-button').classList.toggle('boosting',s.boosting);document.getElementById('nitro-button').classList.toggle('jammed',s.jamTimer>0);text('hud-status',[s.engine==='off'?'ENGINE OFF · WEAPONS OFFLINE':s.engine==='cranking'?'ENGINE CRANKING '+Math.max(0,s.crank||0).toFixed(1)+'s':s.started&&s.slowTime>1?'ENGINE SHUTDOWN IN '+Math.max(0,s.stats.shutdownDelay-s.slowTime).toFixed(1)+'s':'',radiationNotice(s),s.hazardNotice||'',s.jamTimer>0?'NITRO DISABLED':'',milestoneGrowth(s.level)?'Milestone +50% XP':'',shieldLabel(s),s.feverTimer>0?'Scrap Rush '+Math.ceil(s.feverTimer)+'s':'',s.pickupNoticeTimer>0?s.pickupNotice:''].filter(Boolean).join(' · '));const key=inventorySignature(s);if(reset||key!==previous){previous=key;const inv=inventory(s);nodes['hud-weapons'].replaceChildren(...inv.weapons.map(item=>slot(item,s)));nodes['hud-passives'].replaceChildren(...inv.passives.map(item=>slot(item,s)))}for(let i=0;i<s.weapons.length;i++){const el=nodes['hud-weapons'].children[i];if(!el)continue;const w=s.weapons[i],shield=w.id==='shield'||w.id==='aegis';let f=weaponFeedback(w,s.time);if(shield){const v=weaponStats(w.id,w.rank,s.stats);f=shieldSlotFeedback(s,v.count,v.interval);el.dataset.shieldState=f.kind;el.classList.toggle('shield-empty',f.count===0);let pip=el.querySelector('.shield-pips');if(!pip){pip=document.createElement('div');pip.className='shield-pips';el.append(pip)}const key=f.count+'/'+f.max;if(pip.dataset.key!==key){pip.dataset.key=key;pip.replaceChildren(...Array.from({length:f.max},(_,j)=>{const p=document.createElement('i');p.className=j<f.count?'filled':'';return p}))}el.setAttribute('aria-label',(allWeapons.find(d=>d.id===w.id)?.name||w.id)+' · Rank '+w.rank+' · Shield '+key)}el.style.setProperty('--recovery',String(f.recovery));el.style.setProperty('--activation',String(f.flash));el.classList.toggle('offline',s.engine!=='running')}}}}
function element(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el}
function itemRows(u,s){
 const rows=u.weapon?weaponUpgradePreview(u.id,s).map(r=>({label:(r.component?r.component+' · ':'')+r.label,value:(r.before===null?'':r.before+' → ')+r.after})):[];
 for(const entry of upgradePreview(u.id,s)){const split=entry.indexOf(': ');rows.push({label:entry.slice(0,split),value:entry.slice(split+2)})}
 return rows
}
function comparison(rows){const list=element('span','weapon-comparison');for(const r of rows){const row=element('span','weapon-comparison-row');row.append(element('span','comparison-label',r.label),element('span','comparison-value',r.value));list.append(row)}return list}
function recipeTiles(paths){
 const list=element('div','tooltip-recipes');
 for(const path of paths){
  const block=element('div','tooltip-recipe'+(path.ready?' ready':''));
  const heading=element('div','recipe-heading'),art=element('span','ingredient-icon result-icon');art.append(icon(path.id));
  const title=element('div','recipe-title');title.append(element('b','',path.name),element('small','',recipeProgress(path)));heading.append(art,title);block.append(heading);
  const ingredients=element('div','recipe-ingredients');
  for(const k of path.ingredients){
   const p=ingredientPresentation(k),row=element('div','recipe-ingredient '+p.state+(p.owned?' is-owned':' is-missing'));
   const art=element('span','ingredient-icon');art.append(icon(k.id),element('span','ingredient-marker',p.marker));
   const detail=element('div','ingredient-detail');detail.append(element('span','ingredient-name',k.name),element('small','ingredient-status',p.status));
   const ranks=element('span','ingredient-rank',p.rank);ranks.setAttribute('aria-label','Rank '+p.rank);
   row.append(art,detail,ranks);ingredients.append(row)
  }
  block.append(ingredients);list.append(block)
 }
 return list
}
function upgradeDetails(u,rank,s){
 const rows=itemRows(u,s),paths=evolutionPreview(u.id,s,{all:true});
 return {title:u.name,sections:[
  {label:'Mechanics',text:itemDescription(u.id)},
  {label:'Rank effect',text:u.weapon&&rank>1?rankDescription(u.id,rank):''},
  {label:'Stats',render:rows.length?()=>comparison(rows):null},
  {label:'Build context',text:itemContext(u.id,s,{includeRecipes:false})},
  {label:'Evolution recipes',render:paths.length?()=>recipeTiles(paths):null}
 ]}
}
export function upgradeCard(u,rank,s){
 const b=element('button','upgrade-card '+(u.weapon?'weapon':'passive')+' state-'+upgradeIdentity(u,rank).kind);b.type='button';
 const identity=upgradeIdentity(u,rank),head=element('span','upgrade-card-head'),art=element('span','upgrade-icon');art.append(icon(u.id));
 if(identity.rank){const badge=element('span','upgrade-rank-badge',String(rank));badge.setAttribute('aria-label','Resulting rank '+rank);art.append(badge)}
 const heading=element('span','upgrade-heading'),tag=element('small','upgrade-classification',(u.id==='repair'?'':u.weapon?'WEAPON · ':'EQUIPMENT · ')+identity.label.toUpperCase());
 heading.append(tag,element('strong','upgrade-name',u.name));head.append(art,heading);
 const copy=element('span','upgrade-copy'),desc=element('span','upgrade-description',u.desc||itemDescription(u.id));copy.append(desc);
 const rows=itemRows(u,s),visible=rows.slice(0,4);if(visible.length)copy.append(comparison(visible));
 if(rows.length>visible.length)copy.append(element('small','upgrade-extra-stats','+'+(rows.length-visible.length)+' more stats in details'));
 const paths=evolutionPreview(u.id,s);
 if(paths.length){
  const path=paths[0],summary=element('span','upgrade-recipe-summary'+(path.ready?' ready':'')),result=element('span','ingredient-icon');result.append(icon(path.id));
  const text=element('span','recipe-summary-copy');text.append(element('strong','',path.name),element('small','',recipeProgress(path)+(paths.length>1?' · +'+(paths.length-1)+' more':'')));summary.append(result,text);copy.append(summary)
 }
 b.append(head,copy);attachTooltip(b,upgradeDetails(u,rank,s));return b
}
export function upgradeInfoButton(u,rank,s){
 const b=element('button','upgrade-info','ⓘ');b.type='button';b.setAttribute('aria-label','Details for '+u.name);attachTooltip(b,upgradeDetails(u,rank,s),{explicit:true});return b
}
