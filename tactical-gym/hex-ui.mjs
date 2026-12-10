import {practice,unit,alive,occupant,unitName,unitActions,actionSpec,targets,reason,previewAction,act,undoMove,orient,beginEnemy,enemyAction,validState,checkpoint,HEX_SAVE_KEY,reachable,CLASSES,copy} from './hex-combat.mjs';
import {hexToWorld} from './hex.mjs';
import {forecast,actionOverlay,combatCues} from './hex-presentation.mjs';
import {tokenArt} from './art.mjs';
import {createAudio,createMusic,soundPlan,SOUND_KEY,MUSIC_KEY} from './audio.mjs';
const $=id=>document.getElementById(id),NS='http://www.w3.org/2000/svg';
const preference=(key,fallback)=>{try{return (localStorage.getItem(key)??fallback)==='on';}catch{return fallback==='on';}};
const audio=createAudio({enabled:preference(SOUND_KEY,'on')}),music=createMusic({enabled:preference(MUSIC_KEY,'off')});
const unlock=()=>{void audio.unlock();void music.unlock();};document.addEventListener('pointerdown',unlock);document.addEventListener('keydown',unlock);document.addEventListener('visibilitychange',()=>{if(document.hidden){audio.suspend();music.suspend();}});
let s=practice(),selected='v',mode=null,pending=null,detail='',busy=false,view3d=null,epoch=0,threats=false,feedbackSerial=0;
try{const saved=JSON.parse(localStorage.getItem(HEX_SAVE_KEY));if(validState(saved)){s=saved;s.undo=null;while(s.phase==='enemy'&&!s.outcome)enemyAction(s);}}catch{}
const save=()=>{try{localStorage.setItem(HEX_SAVE_KEY,JSON.stringify(checkpoint(s)));}catch{}};
const element=(name,attrs={},text)=>{const e=document.createElementNS(NS,name);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(text!==undefined)e.textContent=text;return e;};
const center=i=>hexToWorld(s.coordinates[i],35);
const heights=['#c38d74','#8bb9aa','#66a997','#a5c9ad','#fff1e6'];
const fill=t=>t.wall?'#536b6b':t.surface==='mud'?'#bd9473':t.surface==='water'?'#237e91':heights[t.h+2];
const validTargets=()=>mode&&!busy?new Set(targets(s,selected,mode)):new Set();
function select(id){if(busy||s.outcome)return;selected=id;mode=null;pending=null;detail='';audio.play([{id:'select',at:0}]);render();}
function pick(i){if(busy||s.outcome)return;const u=occupant(s,i);if(!mode){if(u?.team==='player')select(u.id);else{detail=(u?unitName(u)+' · '+u.hp+' HP · ':'')+'Elevation '+s.tiles[i].h;render();}return;}
 const p=previewAction(s,selected,mode,i);if(!p.ok){pending=null;detail=p.error;render();return;}pending=i;detail=p.summary||'Confirm '+actionSpec(s,selected,mode).name;render();}
function renderBoard(valid,overlay,threat,targetKind,cues=null,before=null){
 const svg=$('board');svg.replaceChildren();const points=s.coordinates.map((_,i)=>center(i));
 const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);svg.setAttribute('viewBox',[Math.min(...xs)-44,Math.min(...ys)-44,Math.max(...xs)-Math.min(...xs)+88,Math.max(...ys)-Math.min(...ys)+88].join(' '));
 for(let i=0;i<s.tiles.length;i++){const [x,y]=points[i],t=s.tiles[i],u=occupant(s,i);
 const g=element('g',{class:'tile',transform:'translate('+x+' '+y+')','data-tile':i,'data-valid':valid.has(i),'data-pending':pending===i,'data-selected':u?.id===selected,'data-kind':targetKind,'data-threat':!!threat?.damage.some(d=>d.pos===i),tabindex:0,role:'button','aria-label':'Hex '+s.coordinates[i].join(', ')+' elevation '+t.h+(u?' '+unitName(u)+' '+u.hp+' HP':'')});
 const polygon=Array.from({length:6},(_,j)=>{const a=(60*j-30)*Math.PI/180;return (34*Math.cos(a))+','+(34*Math.sin(a));}).join(' ');
 g.append(element('polygon',{points:polygon,fill:fill(t)}));g.append(element('text',{y:u?-18:4},t.h>0?'+'+t.h:t.h));
 if(u){const moving=cues?.moves.find(m=>m.id===u.id),group=element('g',{class:'unit-token','data-unit':u.id});const c='#'+tokenArt(u).color.toString(16).padStart(6,'0');group.append(element('circle',{r:17,cy:4,fill:c,stroke:'#fff1e6','stroke-width':2}));const angle=u.face*Math.PI/3;group.append(element('line',{x1:Math.cos(angle)*13,y1:4+Math.sin(angle)*13,x2:Math.cos(angle)*25,y2:4+Math.sin(angle)*25,stroke:c,'stroke-width':5,'stroke-linecap':'round'}));group.append(element('text',{class:'unit-label',y:5},tokenArt(u).letter));group.append(element('text',{class:'unit-hp',y:15},u.hp+' HP'));g.append(group);if(moving&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const offsets=moving.path.map(i=>{const [px,py]=points[i];return {transform:'translate('+(px-x)+'px,'+(py-y)+'px)'};});group.animate(offsets,{duration:Math.min(500,140*moving.path.length),easing:'ease-out'});}}
 g.addEventListener('click',()=>pick(i));g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(i);}});svg.append(g);}
 if(overlay?.path.length>1)svg.append(element('polyline',{class:'route',points:overlay.path.map(i=>points[i].join(',')).join(' ')}));
 for(const t of overlay?.terrain??[]){const [x,y]=points[t.pos];svg.append(element('text',{class:'terrain-preview',x,y:y-26},t.from+' → '+t.to));}
 for(const d of threat?.damage??[]){const [x,y]=points[d.pos];svg.append(element('text',{class:'threat-label',x,y:y+29},'−'+d.amount+' HP'));}
}
function button(label,sub,fn,pressed,disabled=false){const b=document.createElement('button');b.textContent=label;if(sub){const small=document.createElement('small');small.textContent=sub;b.append(small);}b.disabled=disabled;if(pressed!==undefined)b.setAttribute('aria-pressed',String(pressed));b.onclick=fn;return b;}
function render(cues=null,before=null){const u=unit(s,selected);if(!u?.hp){selected=alive(s).find(v=>v.team==='player')?.id??selected;mode=null;pending=null;}const hero=unit(s,selected),locked=busy||!!s.outcome||s.phase!=='player';const valid=validTargets(),overlay=actionOverlay(s,selected,mode,pending),threat=threats&&!locked?forecast(s):null,targetKind=mode?actionSpec(s,selected,mode)?.target:'tile';renderBoard(valid,overlay,threat,targetKind,cues,before);if($('stage').dataset.view==='3d')view3d?.draw(s,valid,pending,selected,overlay,threat,targetKind,cues,before);
 $('threats').setAttribute('aria-pressed',String(threats));$('threats').disabled=locked;$('threat-summary').textContent=threat?threat.damage.length?'If you end now: '+threat.damage.map(d=>d.name+' −'+d.amount+' HP').join(' · '):'If you end now: no predicted squad damage.':'';$('damage-breakdown').replaceChildren(...(overlay?.details??[]).map(d=>{const p=document.createElement('p');p.textContent=d.name+': '+d.amount+' HP · '+d.breakdown.map(b=>b.label+' '+(b.amount>0?'+':'')+b.amount).join(', ');return p;}));
 $('round').textContent=s.outcome?(s.outcome==='victory'?'Victory!':'Squad defeated'):'Round '+s.round+' · '+(s.phase==='player'?'Your phase':'Enemy phase');
 $('squad').replaceChildren(...s.units.filter(v=>v.team==='player').map(v=>{
 const b=button(unitName(v),v.hp+'/'+CLASSES[v.kind].hp+' HP · '+v.ap+' AP',()=>select(v.id),selected===v.id,locked||!v.hp);const hp=document.createElement('span');hp.className='hp-track';const bar=document.createElement('i');bar.style.width=100*v.hp/CLASSES[v.kind].hp+'%';bar.dataset.severity=v.hp<=CLASSES[v.kind].hp/3?'critical':v.hp<=CLASSES[v.kind].hp*2/3?'wounded':'healthy';hp.append(bar);b.append(hp);return b;
 }));
 $('actions').replaceChildren(...(hero?.hp?unitActions(s,hero.id):[]).map(a=>{const spec=actionSpec(s,hero.id,a);return button(spec.name,spec.cost+' AP',()=>{mode=mode===a?null:a;pending=null;detail=mode?spec.description:'';render();},mode===a,locked||hero.ap<spec.cost);}));
 $('details').textContent=s.outcome?s.resultReason:detail||(mode?'Choose a highlighted hex.':'Select a hero and an action.');
 $('commit').disabled=locked||pending===null;$('cancel').disabled=locked||!mode;$('undo').disabled=locked||!s.undo;$('end').disabled=locked;$('left').disabled=$('right').disabled=locked||!hero?.hp;
 $('log').replaceChildren(...s.events.slice(-12).reverse().map(e=>{const li=document.createElement('li');li.textContent=e.message;return li;}));
}
function feedback(before){
 const cues=combatCues(before,s);audio.play(soundPlan(cues,cues.events));
 const text=cues.hits.map(h=>unitName(unit(s,h.id))+' −'+h.amount+' HP').concat(cues.terrain.map(t=>'Elevation '+t.from+' → '+t.to)).join(' · ');
 const node=$('combat-feedback'),serial=++feedbackSerial;node.textContent=text||cues.events.at(-1)?.message||'';node.hidden=!node.textContent;
 setTimeout(()=>{if(serial===feedbackSerial)node.hidden=true;},1100);
 return cues;
}
$('commit').onclick=()=>{if(busy||pending===null)return;const before=copy(s),result=act(s,selected,mode,pending);detail=result.ok?(s.events.at(-1)?.message??'Action complete'):result.error;pending=null;mode=null;save();const cues=result.ok?feedback(before):null;render(cues,before);};
$('cancel').onclick=()=>{mode=null;pending=null;detail='';render();};
$('undo').onclick=()=>{if(undoMove(s)){mode=null;pending=null;detail='Movement undone.';save();render();}};
for(const [id,d] of [['left',-1],['right',1]])$(id).onclick=()=>{const u=unit(s,selected);if(orient(s,selected,(u.face+d+6)%6)){mode=null;pending=null;detail='Facing rotated 60°.';save();render();}};
$('end').onclick=async()=>{if(!beginEnemy(s))return;const token=++epoch;busy=true;mode=null;pending=null;detail='Enemy phase';render();while(s.phase==='enemy'&&!s.outcome&&token===epoch){await new Promise(r=>setTimeout(r,180));if(token!==epoch)return;const before=copy(s);enemyAction(s);render(feedback(before),before);}if(token!==epoch)return;busy=false;detail='';save();render();};
$('threats').onclick=()=>{threats=!threats;render();};
$('recenter').onclick=()=>view3d?.recenter();
$('restart').onclick=()=>{feedbackSerial++;$('combat-feedback').hidden=true;threats=false;epoch++;busy=false;s=practice();selected='v';mode=null;pending=null;detail='';save();render();};
function audioButtons(){for(const [id,player] of [['sound',audio],['music',music]]){const b=$(id);b.textContent=(id==='sound'?'Sound':'Music')+': '+(player.enabled?'on':'off');b.setAttribute('aria-pressed',String(player.enabled));}}
for(const [id,player,key] of [['sound',audio,SOUND_KEY],['music',music,MUSIC_KEY]])$(id).onclick=()=>{player.setEnabled(!player.enabled);try{localStorage.setItem(key,player.enabled?'on':'off');}catch{}if(player.enabled)void player.unlock();audioButtons();};
audioButtons();
function setView(mode){
 const is3d=mode==='3d',stage=$('stage');
 stage.dataset.view=mode;
 // SVG elements do not implement HTMLElement.hidden reliably.
 $('board').toggleAttribute('hidden',is3d);
 $('view').toggleAttribute('hidden',!is3d);
 $('board').setAttribute('aria-hidden',String(is3d));
 $('view').setAttribute('aria-hidden',String(!is3d));
 $('view-mode').textContent=is3d?'2D view':'3D view';
 $('view-mode').setAttribute('aria-pressed',String(is3d));
 $('recenter').disabled=!is3d;
}
$('view-mode').onclick=async()=>{
 const button=$('view-mode');if(button.disabled)return;
 if($('stage').dataset.view==='3d'){setView('2d');render();return;}
 button.disabled=true;button.textContent='Loading 3D…';
 try{
  if(!view3d){const {createView}=await import('./hex-view.mjs?v=hex-4');view3d=createView($('view'),pick);}
  setView('3d');render();
  if(Number($('view').dataset.renderTriangles??0)<=0)throw new Error('No rendered triangles');
 }catch(e){
  console.error('Tectonic Tactics 3D initialization failed',e);
  setView('2d');detail='3D unavailable. Continue in 2D. '+(e?.message??'Unknown renderer error');render();
 }finally{button.disabled=false;}
};
setView('2d');render();
