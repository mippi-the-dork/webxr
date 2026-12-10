import {practice,unit,alive,occupant,unitName,unitActions,actionSpec,targets,reason,previewAction,act,undoMove,orient,beginEnemy,enemyAction,validState,checkpoint,HEX_SAVE_KEY,reachable,CLASSES,copy} from './hex-combat.mjs';
import {hexToWorld} from './hex.mjs';
import {forecast,actionOverlay,combatCues} from './hex-presentation.mjs';
import {ENCOUNTERS,encounterState,objectiveInfo} from './hex-encounters.mjs?v=hex-12';
import {EXPEDITION_KEY,newExpedition,validExpedition,expeditionCheckpoint,settleBattle,rewardOptions,chooseReward,routeOptions,enterNode,expeditionLength,JOBS} from './hex-expedition.mjs?v=hex-12';
import {MODIFIERS} from './hex-combat.mjs';
import {LESSONS,lessonState} from './hex-training.mjs?v=hex-10';
import {tokenArt} from './art.mjs';
import {createAudio,createMusic,soundPlan,SOUND_KEY,MUSIC_KEY} from './audio.mjs';
const $=id=>document.getElementById(id),NS='http://www.w3.org/2000/svg';
const preference=(key,fallback)=>{try{return (localStorage.getItem(key)??fallback)==='on';}catch{return fallback==='on';}};
const audio=createAudio({enabled:preference(SOUND_KEY,'on')}),music=createMusic({enabled:preference(MUSIC_KEY,'off')});
const unlock=()=>{void audio.unlock();void music.unlock();};document.addEventListener('pointerdown',unlock);document.addEventListener('keydown',unlock);document.addEventListener('visibilitychange',()=>{if(document.hidden){audio.suspend();music.suspend();}});
const apMemory=new Map();const portraitFiles={"geomancer":"portrait-geomancer.svg","ranger":"portrait-ranger.svg","vanguard":"portrait-vanguard.svg","bulwark":"portrait-bulwark.svg","marksman":"portrait-marksman.svg"};
let s=practice(),selected='v',mode=null,pending=null,detail='',busy=false,view3d=null,epoch=0,threats=false,feedbackSerial=0;
try{const saved=JSON.parse(localStorage.getItem(HEX_SAVE_KEY));if(validState(saved)){s=saved;s.undo=null;while(s.phase==='enemy'&&!s.outcome)enemyAction(s);}}catch{}
let savedPractice=copy(s),lesson=null,practiceEncounter=null,expedition=null,inExpedition=false;
try{const r=JSON.parse(localStorage.getItem(EXPEDITION_KEY));if(validExpedition(r)){expedition=r;while(r.battle.phase==='enemy'&&!r.battle.outcome)enemyAction(r.battle);settleBattle(r);}}catch{}
function persistExpedition(){if(!expedition)return;try{localStorage.setItem(EXPEDITION_KEY,JSON.stringify(expeditionCheckpoint(expedition)));}catch{}}
const save=()=>{if(inExpedition){expedition.battle=s;settleBattle(expedition);persistExpedition();return;}if(lesson||practiceEncounter)return;savedPractice=copy(s);try{localStorage.setItem(HEX_SAVE_KEY,JSON.stringify(checkpoint(s)));}catch{}};
const element=(name,attrs={},text)=>{const e=document.createElementNS(NS,name);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(text!==undefined)e.textContent=text;return e;};
const center=i=>hexToWorld(s.coordinates[i],35);
const heights=['#c38d74','#8bb9aa','#66a997','#a5c9ad','#fff1e6'];
const fill=t=>t.wall?'#536b6b':t.surface==='mud'?'#bd9473':t.surface==='water'?'#237e91':heights[t.h+2];
const validTargets=()=>mode&&!busy?new Set(targets(s,selected,mode)):new Set();
function select(id){if(busy||s.outcome)return;selected=id;mode=null;pending=null;detail='';audio.play([{id:'select',at:0}]);render();}
function pick(i){if(busy||s.outcome)return;const u=occupant(s,i);if(!mode){if(u?.team==='player')select(u.id);else{detail=(u?unitName(u)+' · '+u.hp+' HP · ':'')+'Elevation '+s.tiles[i].h;render();}return;}
 const p=previewAction(s,selected,mode,i);if(!p.ok){pending=null;detail=p.error;render();return;}pending=i;detail=p.summary||'Confirm '+actionSpec(s,selected,mode).name;render();}
const flatCamera={x:0,y:0,zoom:1,base:null};
function applyFlatCamera(){const b=flatCamera.base;if(!b)return;const w=b[2]/flatCamera.zoom,h=b[3]/flatCamera.zoom;$('board').setAttribute('viewBox',[b[0]+(b[2]-w)/2+flatCamera.x,b[1]+(b[3]-h)/2+flatCamera.y,w,h].join(' '));}
function resetFlatCamera(){flatCamera.x=flatCamera.y=0;flatCamera.zoom=1;applyFlatCamera();}
function renderBoard(valid,overlay,threat,targetKind,cues=null,before=null){
 const svg=$('board');svg.replaceChildren();const points=s.coordinates.map((_,i)=>center(i));
 const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);flatCamera.base=[Math.min(...xs)-44,Math.min(...ys)-44,Math.max(...xs)-Math.min(...xs)+88,Math.max(...ys)-Math.min(...ys)+88];applyFlatCamera();
 for(let i=0;i<s.tiles.length;i++){const [x,y]=points[i],t=s.tiles[i],u=occupant(s,i);
 const g=element('g',{class:'tile',transform:'translate('+x+' '+y+')','data-tile':i,'data-valid':valid.has(i),'data-pending':pending===i,'data-selected':u?.id===selected,'data-kind':targetKind,'data-threat':!!threat?.damage.some(d=>d.pos===i),tabindex:0,role:'button','aria-label':'Hex '+s.coordinates[i].join(', ')+' elevation '+t.h+(u?' '+unitName(u)+' '+u.hp+' HP':'')});
 const polygon=Array.from({length:6},(_,j)=>{const a=(60*j-30)*Math.PI/180;return (34*Math.cos(a))+','+(34*Math.sin(a));}).join(' ');
 g.append(element('polygon',{points:polygon,fill:fill(t)}));if(s.objective?.zone.includes(i))g.append(element('polygon',{class:'objective-hex',points:polygon,fill:'none',stroke:'#f6d78b','stroke-width':3}));g.append(element('text',{y:u?-18:4},t.h>0?'+'+t.h:t.h));
 if(u){const moving=cues?.moves.find(m=>m.id===u.id),group=element('g',{class:'unit-token','data-unit':u.id});const c='#'+tokenArt(u).color.toString(16).padStart(6,'0');group.append(element('circle',{r:17,cy:4,fill:c,stroke:'#fff1e6','stroke-width':2}));const angle=u.face*Math.PI/3;group.append(element('line',{x1:Math.cos(angle)*13,y1:4+Math.sin(angle)*13,x2:Math.cos(angle)*25,y2:4+Math.sin(angle)*25,stroke:c,'stroke-width':5,'stroke-linecap':'round'}));const portrait=portraitFiles[u.kind];if(portrait)group.append(element('image',{class:'flat-portrait',href:'./'+portrait,x:-13,y:-12,width:26,height:26}));else group.append(element('text',{class:'unit-label',y:5},tokenArt(u).letter));group.append(element('rect',{class:'flat-hp-bg',x:-15,y:16,width:30,height:10,rx:4,fill:u.team==='enemy'?'#813e3e':'#174f53'}));group.append(element('text',{class:'unit-hp',y:23},u.hp+'/'+CLASSES[u.kind].hp));g.append(group);if(moving&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const offsets=moving.path.map(i=>{const [px,py]=points[i];return {transform:'translate('+(px-x)+'px,'+(py-y)+'px)'};});group.animate(offsets,{duration:Math.min(500,140*moving.path.length),easing:'ease-out'});}}
 g.addEventListener('click',()=>pick(i));g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(i);}});svg.append(g);}
 if(overlay?.path.length>1)svg.append(element('polyline',{class:'route',points:overlay.path.map(i=>points[i].join(',')).join(' ')}));
 for(const t of overlay?.terrain??[]){const [x,y]=points[t.pos];svg.append(element('text',{class:'terrain-preview',x,y:y-26},t.from+' → '+t.to));}
 for(const hit of cues?.hits??[]){const [x,y]=points[hit.pos];const n=element('text',{class:'hex-hit-float',x,y:y-25},'−'+hit.amount+' HP');svg.append(n);n.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-16px)'}],{duration:matchMedia('(prefers-reduced-motion: reduce)').matches?800:1050,fill:'forwards'});}
 for(const d of threat?.damage??[]){const [x,y]=points[d.pos];svg.append(element('text',{class:'threat-label',x,y:y+29},'−'+d.amount+' HP'));}
}
function button(label,sub,fn,pressed,disabled=false){const b=document.createElement('button');b.textContent=label;if(sub){const small=document.createElement('small');small.textContent=sub;b.append(small);}b.disabled=disabled;if(pressed!==undefined)b.setAttribute('aria-pressed',String(pressed));b.onclick=fn;return b;}
function render(cues=null,before=null){const u=unit(s,selected);if(!u?.hp){selected=alive(s).find(v=>v.team==='player')?.id??selected;mode=null;pending=null;}const hero=unit(s,selected),locked=busy||!!s.outcome||s.phase!=='player';const valid=validTargets(),overlay=actionOverlay(s,selected,mode,pending),threat=threats&&!locked?forecast(s):null,targetKind=mode?actionSpec(s,selected,mode)?.target:'tile';renderBoard(valid,overlay,threat,targetKind,cues,before);if($('stage').dataset.view==='3d')view3d?.draw(s,valid,pending,selected,overlay,threat,targetKind,cues,before);
 $('threats').setAttribute('aria-pressed',String(threats));$('threats').disabled=locked;$('threat-summary').textContent=threat?threat.damage.length?'If you end now: '+threat.damage.map(d=>d.name+' −'+d.amount+' HP').join(' · '):'If you end now: no predicted squad damage.':'';$('damage-breakdown').replaceChildren(...(overlay?.details??[]).map(d=>{const p=document.createElement('p');p.textContent=d.name+': '+d.amount+' HP · '+d.breakdown.map(b=>b.label+' '+(b.amount>0?'+':'')+b.amount).join(', ');return p;}));
 const infoObjective=objectiveInfo(s);$('encounter-name').textContent=lesson?.name??(inExpedition?'Expedition '+(expedition.stage+1)+'/'+expeditionLength(expedition)+' · '+ENCOUNTERS[expedition.node].name:ENCOUNTERS[s.encounter]?.name??'Ridge Practice');$('objective-goal').textContent=infoObjective.goal;$('objective-progress').hidden=!lesson&&!infoObjective.progress;$('objective-progress').textContent=lesson?.brief??infoObjective.progress;$('retry').textContent=inExpedition?'View expedition':lesson&&s.outcome==='victory'?'Next lesson':'Play again';$('tactical-brief').hidden=!ENCOUNTERS[s.encounter];$('restart').disabled=inExpedition;
 $('round').textContent=s.outcome?(s.outcome==='victory'?'Victory!':'Squad defeated'):'Round '+s.round+' · '+(s.phase==='player'?'Your phase':'Enemy phase');
 $('squad').replaceChildren(...s.units.filter(v=>v.team==='player').map(v=>{
 const b=document.createElement('button');b.dataset.unit=v.id;b.classList.toggle('active',v.id===selected);b.setAttribute('aria-pressed',String(v.id===selected));b.disabled=locked||!v.hp;
 const label=unitName(v);b.setAttribute('aria-label',label+', '+v.hp+' of '+CLASSES[v.kind].hp+' HP, '+v.ap+' action points');b.title=label;
 const portrait=document.createElement('img');portrait.className='squad-icon squad-portrait';portrait.alt='';portrait.src='./'+portraitFiles[v.kind];
 const name=document.createElement('span');name.className='unit-name';name.textContent=label;
 const hp=document.createElement('span');hp.className='unit-hp';hp.textContent=v.hp+'/'+CLASSES[v.kind].hp+' HP';
 const track=document.createElement('span');track.className='health-track';track.setAttribute('aria-hidden','true');const fill=document.createElement('i');fill.className='health-fill';fill.style.width=(100*v.hp/CLASSES[v.kind].hp)+'%';fill.dataset.health=v.hp===0?'empty':v.hp/CLASSES[v.kind].hp<=.33?'critical':v.hp/CLASSES[v.kind].hp<=.66?'wounded':'healthy';track.append(fill);
 const ap=document.createElement('span');ap.className='ap';ap.setAttribute('aria-hidden','true');const prior=apMemory.get(v.id)??v.ap;for(let i=0;i<2;i++){const pip=document.createElement('i');pip.className='ap-pip'+(i<v.ap?' filled':'')+(i<v.ap&&i>=prior?' refill':i>=v.ap&&i<prior?' spent':'');ap.append(pip);}apMemory.set(v.id,v.ap);
 const heading=document.createElement('span');heading.className='hex-squad-heading';heading.append(name,hp);b.append(portrait,heading,track,ap);b.onclick=()=>select(v.id);return b;
 }));
 const info=$('selected-info');info.replaceChildren();if(hero?.hp){const name=document.createElement('strong'),role=document.createElement('span'),ap=document.createElement('span');name.textContent=unitName(hero);role.textContent=({vanguard:'Frontline defender',ranger:'Ranged precision',geomancer:'Terrain control'})[hero.kind];ap.className='selected-ap';ap.textContent=hero.ap+' AP';info.append(name,role,ap);}else info.textContent='No squad members remain.';
 $('ability-insight').hidden=true;
 $('actions').replaceChildren(...(hero?.hp?unitActions(s,hero.id):[]).map(a=>{const spec=actionSpec(s,hero.id,a),b=document.createElement('button');b.dataset.action=a;b.dataset.target=spec.target;const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('class','action-icon');icon.setAttribute('aria-hidden','true');const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',({pebble:'M3 18Q7 2 19 7m-4-3 4 3-4 3M3 18l4 3 4-3-4-4z',move:'M3 12h17m-6-6 6 6-6 6M4 5v14',strike:'M17 3h4v4L10 18l-4-4zM4 12l8 8M7 17l-4 4',shove:'M3 8h8m-8 8h8m2-12 8 8-8 8',shoot:'M6 3c15 0 15 18 0 18l7-9zM3 12h18m-4-4 4 4-4 4',reposition:'M3 17h6V7h12m-5-5 5 5-5 5',raise:'M3 21h18M7 16v-5h10v5M12 3v6m-4-2 4-4 4 4',lower:'M3 21h18M7 16v-5h10v5M12 2v7M8 5l4 4 4-4',rally:'M3 12h18m-6-6 6 6-6 6M6 4v5m-2-2h4',bulwark:'M12 2l8 4v8l-8 8-8-8V6zM8 12h8',leap:'M3 19Q12 0 21 19M16 15l5 4v-6',bog:'M3 9q4-5 9 0t9 0M3 15q4-5 9 0t9 0',excavate:'M3 5h18M12 5v15m-5-5 5 5 5-5',rune:'M12 2l8 5v10l-8 5-8-5V7zM12 7v10M7 12h10',cleave:'M3 5l18 14M3 19L21 5M3 5v6M21 5v6',snipe:'M12 2v5m0 10v5M2 12h5m10 0h5M12 7a5 5 0 1 0 0 10a5 5 0 1 0 0-10',terraform:'M12 2l9 5v10l-9 5-9-5V7zM12 7v10M7 12h10',guard:'M12 2l9 4v7c0 5-9 9-9 9s-9-4-9-9V6zM7 12h10'})[a]??'M12 3l9 9-9 9-9-9z');path.setAttribute('fill','none');path.setAttribute('stroke','currentColor');path.setAttribute('stroke-width','1.7');path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');icon.append(path);const label=document.createElement('span');label.textContent=spec.name;const cost=document.createElement('small');cost.className='ability-cost';cost.textContent=spec.cost+' AP';b.append(icon,label,cost);const legal=targets(s,hero.id,a),unavailable=locked?'Wait for your turn.':hero.ap<spec.cost?'Not enough action points.':!legal.length?'No valid targets from this position.':'';b.dataset.unavailable=String(!!unavailable);b.setAttribute('aria-disabled',String(!!unavailable));b.disabled=locked;b.classList.toggle('active',mode===a);b.setAttribute('aria-pressed',String(mode===a));b.title=spec.description+(unavailable?' · '+unavailable:'');b.onclick=()=>{if(locked)return;if(unavailable){$('ability-insight').textContent=spec.name+' · '+unavailable;$('ability-insight').hidden=false;return;}mode=mode===a?null:a;pending=null;detail=mode?spec.description+' · '+legal.length+' valid targets':'';render();};return b;}));
 $('details').textContent=s.outcome?s.resultReason:detail||(mode?'Choose a highlighted hex.':'Select a hero and an action.');
 $('commit').disabled=locked||pending===null;$('cancel').disabled=locked||!mode;$('undo').disabled=locked||!s.undo;$('end').disabled=locked;$('left').disabled=$('right').disabled=locked||!hero?.hp;
 $('commit').hidden=pending===null;$('undo').hidden=!s.undo;$('cancel').hidden=!mode;$('threat-summary').hidden=!threat;$('damage-breakdown').hidden=!(overlay?.details?.length);
 $('end').textContent=locked?(s.outcome?'Battle ended':'Enemy turn'):'End turn';const apLeft=alive(s).filter(v=>v.team==='player').reduce((n,v)=>n+v.ap,0);$('end-ap').hidden=locked||!apLeft;$('end-ap').textContent=apLeft+' squad AP remaining';
 $('result').hidden=!s.outcome;$('result').dataset.outcome=s.outcome??'';$('result-title').textContent=s.outcome==='victory'?'Victory':'Defeat';$('result-detail').textContent=(s.resultReason??'')+' · Round '+s.round+' · '+s.stats.actions+' actions';$('result-stats').replaceChildren(...[['Rounds',s.round],['Survivors',alive(s).filter(v=>v.team==='player').length+'/'+s.units.filter(v=>v.team==='player').length],['Terrain changes',s.stats.terrain]].map(([label,value])=>{const d=document.createElement('div'),n=document.createElement('strong'),l=document.createElement('span');n.textContent=value;l.textContent=label;d.append(n,l);return d;}));
 $('log').replaceChildren(...s.events.slice(-12).reverse().map(e=>{const li=document.createElement('li');li.textContent=e.message;return li;}));
}
function feedback(before){
 const cues=combatCues(before,s);audio.play(soundPlan(cues,cues.events));
 const text=cues.hits.map(h=>unitName(unit(s,h.id))+' −'+h.amount+' HP').concat(cues.terrain.map(t=>'Elevation '+t.from+' → '+t.to)).join(' · ');
 const node=$('combat-feedback'),serial=++feedbackSerial;node.classList.remove('show');void node.offsetWidth;node.classList.add('show');node.textContent=text||cues.events.at(-1)?.message||'';node.hidden=!node.textContent;
 setTimeout(()=>{if(serial===feedbackSerial)node.hidden=true;},1100);
 return cues;
}
$('commit').onclick=()=>{if(busy||pending===null)return;const before=copy(s),result=act(s,selected,mode,pending);detail=result.ok?(s.events.at(-1)?.message??'Action complete'):result.error;pending=null;mode=null;save();const cues=result.ok?feedback(before):null;render(cues,before);};
$('cancel').onclick=()=>{mode=null;pending=null;detail='';render();};
$('undo').onclick=()=>{if(undoMove(s)){mode=null;pending=null;detail='Movement undone.';save();render();}};
for(const [id,d] of [['left',-1],['right',1]])$(id).onclick=()=>{const u=unit(s,selected);if(orient(s,selected,(u.face+d+6)%6)){mode=null;pending=null;detail='Facing rotated 60°.';save();render();}};
$('end').onclick=async()=>{if(!beginEnemy(s))return;const token=++epoch;busy=true;mode=null;pending=null;detail='Enemy phase';render();while(s.phase==='enemy'&&!s.outcome&&token===epoch){await new Promise(r=>setTimeout(r,matchMedia('(prefers-reduced-motion: reduce)').matches?180:460));if(token!==epoch)return;const before=copy(s);enemyAction(s);save();render(feedback(before),before);}if(token!==epoch)return;await new Promise(r=>setTimeout(r,matchMedia('(prefers-reduced-motion: reduce)').matches?0:450));if(token!==epoch)return;busy=false;detail='';save();render();};
$('threats').onclick=()=>{threats=!threats;render();};
$('recenter').onclick=()=>{$('stage').dataset.view==='3d'?view3d?.recenter():resetFlatCamera();};
$('restart').onclick=()=>{if(inExpedition)return;feedbackSerial++;$('combat-feedback').hidden=true;threats=false;epoch++;busy=false;s=lesson?lessonState(lesson.id):practiceEncounter?encounterState(practiceEncounter):practice();selected=alive(s).find(u=>u.team==='player')?.id??'v';mode=null;pending=null;detail='';save();render();};
function audioButtons(){for(const [id,player] of [['sound',audio],['music',music]]){const b=$(id);b.textContent=(id==='sound'?'Sound':'Music')+': '+(player.enabled?'on':'off');b.setAttribute('aria-pressed',String(player.enabled));}}
for(const [id,player,key] of [['sound',audio,SOUND_KEY],['music',music,MUSIC_KEY]])$(id).onclick=()=>{player.setEnabled(!player.enabled);try{localStorage.setItem(key,player.enabled?'on':'off');}catch{}if(player.enabled)void player.unlock();audioButtons();};
audioButtons();
const title=$('title-screen'),dialog=$('dialog');
function openDialog(name,build){$('dialog-title').textContent=name;$('dialog-content').replaceChildren();build($('dialog-content'));if(!dialog.open)dialog.showModal();}
function menuButton(c,label,fn,disabled=false){const b=document.createElement('button');b.textContent=label;b.disabled=disabled;b.onclick=fn;c.append(b);return b;}
function settings(){openDialog('Settings',c=>{menuButton(c,'Sound effects: '+(audio.enabled?'on':'off'),()=>{$('sound').click();settings();});menuButton(c,'Music: '+(music.enabled?'on':'off'),()=>{$('music').click();settings();});menuButton(c,'How to play',help);menuButton(c,'Back to game menu',gameMenu);});}
function help(){openDialog('How to play',c=>{const p=document.createElement('p');p.textContent='Select a hero, choose an ability, select a highlighted hex and confirm. Each hero has 2 AP per turn. Rotate 60° freely. Move climbs one level; Reposition climbs two. Drops of two or more levels cause damage and end movement. Raise and Lower reshape terrain from −2 to +2. Threats previews the next enemy turn.';c.append(p);menuButton(c,'Back',gameMenu);});}
function loadTraining(l){if(busy)return;inExpedition=false;practiceEncounter=null;lesson=l;s=lessonState(l.id);selected=alive(s).find(u=>u.team==='player').id;mode=null;pending=null;detail=l.brief;threats=false;dialog.close();render();}
function restorePractice(){if(busy)return;inExpedition=false;practiceEncounter=null;lesson=null;s=copy(savedPractice);selected=alive(s).find(u=>u.team==='player')?.id??'v';mode=null;pending=null;detail='';threats=false;dialog.close();render();}
function loadEncounter(id){if(busy)return;inExpedition=false;lesson=null;practiceEncounter=id;s=encounterState(id);selected=alive(s).find(u=>u.team==='player').id;mode=null;pending=null;detail='';threats=false;dialog.close();render();}
function activateExpedition(){if(busy||!expedition)return;inExpedition=true;lesson=null;practiceEncounter=null;s=expedition.battle;selected=alive(s).find(u=>u.team==='player')?.id??'v';mode=null;pending=null;detail='';threats=false;dialog.close();persistExpedition();render();}
function expeditionMenu(){if(busy)return;openDialog('Expedition'+(expedition?' · Act '+['I','II','III'][Math.floor(expedition.stage/4)]:''),c=>{const p=document.createElement('p');p.textContent=expedition?'Battle '+(expedition.stage+1)+' of '+expeditionLength(expedition)+' · '+expedition.status+' · '+Object.entries(expedition.hp).map(([id,h])=>id.toUpperCase()+' '+h+' HP').join(' · '):'Twelve hex battles across three acts. Health and upgrades carry between battles.';c.append(p);if(expedition){const map=document.createElement('div');map.className='hex-expedition-map';for(let i=0;i<expeditionLength(expedition);i++){const n=document.createElement('span');n.dataset.state=i<expedition.stage?'complete':i===expedition.stage?'current':'future';n.textContent=(i+1)+(i%4===3?' ★':'');n.title=expedition.history[i]?.node?ENCOUNTERS[expedition.history[i].node].name:'Battle '+(i+1);map.append(n);}c.append(map);}if(!expedition||['victory','defeat'].includes(expedition.status)){menuButton(c,'Begin new expedition',()=>{expedition=newExpedition(Date.now()>>>0);activateExpedition();});menuButton(c,'Choose starting Job Stone',()=>openDialog('Starting specialization',d=>{for(const id of JOBS)menuButton(d,MODIFIERS[id].name+' · '+MODIFIERS[id].description,()=>{expedition=newExpedition(Date.now()>>>0,id);activateExpedition();});menuButton(d,'Back',expeditionMenu);}));}if(expedition?.status==='battle')menuButton(c,'Resume expedition',activateExpedition);if(expedition?.status==='reward')for(const id of rewardOptions(expedition)){const label=id==='recover'?'Recover health':id==='skip'?'Skip reward':MODIFIERS[id].name+' · '+MODIFIERS[id].description;const b=menuButton(c,label,()=>{if(chooseReward(expedition,id)){persistExpedition();expeditionMenu();}});b.dataset.reward=id;if(MODIFIERS[id]){const m=MODIFIERS[id];b.dataset.rarity=m.rarity??'common';const sub=document.createElement('small');sub.textContent=(m.rarity??'common')+' · '+({v:'Vanguard',r:'Ranger',g:'Geomancer'}[m.unit])+(m.requires?' · Requires '+MODIFIERS[m.requires].name:'');b.append(sub);}}if(expedition?.status==='route')for(const id of routeOptions(expedition)){const b=menuButton(c,ENCOUNTERS[id].name+' · '+ENCOUNTERS[id].brief,()=>{if(enterNode(expedition,id))activateExpedition();});b.dataset.route=id;}if(expedition&&['victory','defeat'].includes(expedition.status)){const result=document.createElement('p');result.textContent=expedition.status==='victory'?(expeditionLength(expedition)===4?'Legacy Act I complete.':'Expedition complete. All three acts cleared.'):'Expedition lost.';c.append(result);}menuButton(c,'Return to saved encounter',restorePractice);});}
$('tactical-brief').onclick=()=>openDialog('Tactical brief',c=>{const p=document.createElement('p');p.textContent=ENCOUNTERS[s.encounter]?.brief??'';c.append(p);menuButton(c,'Return to battle',()=>dialog.close());});
function trainingMenu(){openDialog('Training grounds',c=>{const p=document.createElement('p');p.textContent='Three short practice battles. Your saved quick battle is not changed.';c.append(p);for(const l of LESSONS){const b=menuButton(c,l.name+' · '+l.brief,()=>loadTraining(l));b.dataset.lesson=l.id;b.className='mission-choice';}for(const id of Object.keys(ENCOUNTERS)){const b=menuButton(c,ENCOUNTERS[id].name+' · '+ENCOUNTERS[id].goal,()=>loadEncounter(id));b.dataset.encounter=id;}menuButton(c,'Return to saved encounter',restorePractice);});}
function gameMenu(){openDialog('Game menu',c=>{menuButton(c,'Return to battle',()=>dialog.close());menuButton(c,'Expedition',expeditionMenu);menuButton(c,'Training grounds',trainingMenu);if(lesson||practiceEncounter||inExpedition)menuButton(c,'Return to saved encounter',restorePractice);menuButton(c,'Journal · migration pending',()=>{},true);menuButton(c,'Settings',settings);if(!inExpedition)menuButton(c,'Restart encounter',()=>{dialog.close();$('restart').click();});menuButton(c,'Title screen',()=>{dialog.close();showTitle();});});}
function showTitle(){if(busy)return;document.body.classList.add('title-active');if(!title.open)title.showModal();}
let initialViewPending=true,entering=false;
async function leaveTitle(){if(entering)return;entering=true;const b=$('title-practice');b.disabled=true;const label=b.textContent;try{if(initialViewPending){initialViewPending=false;b.textContent='Loading battlefield…';await enable3D();}title.close();document.body.classList.remove('title-active');render();}finally{b.disabled=false;b.textContent=label;entering=false;}}
$('title-practice').onclick=async()=>{await leaveTitle();if(lesson||practiceEncounter||inExpedition)restorePractice();};$('title-training').onclick=async()=>{await leaveTitle();trainingMenu();};$('title-expedition').onclick=async()=>{await leaveTitle();expeditionMenu();};$('expedition').onclick=expeditionMenu;$('title-settings').onclick=settings;$('game-menu').onclick=gameMenu;$('help').onclick=help;$('close').onclick=()=>dialog.close();$('retry').onclick=()=>{if(inExpedition){expeditionMenu();return;}if(lesson&&s.outcome==='victory'){const next=LESSONS[LESSONS.indexOf(lesson)+1];if(next)loadTraining(next);else trainingMenu();}else $('restart').click();};
$('log-toggle').onclick=()=>openDialog('Combat log',c=>{for(const e of s.events.slice(-30).reverse()){const p=document.createElement('p');p.textContent=e.message;c.append(p);}if(!s.events.length)c.textContent='No combat events yet.';});
title.addEventListener('cancel',e=>{e.preventDefault();leaveTitle();});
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
 $('recenter').disabled=false;
 $('hint').textContent=is3d?'Drag: orbit · Right-drag or two fingers: pan · Scroll/pinch: zoom':'Drag: pan · Scroll/pinch: zoom';
}
async function enable3D(){
 const button=$('view-mode');if(button.disabled)return;
 button.disabled=true;button.textContent='Loading 3D…';
 try{
  if(!view3d){const {createView}=await import('./hex-view.mjs?v=hex-12');view3d=createView($('view'),pick);}
  setView('3d');render();
  if(Number($('view').dataset.renderTriangles??0)<=0)throw new Error('No rendered triangles');
 }catch(e){
  console.error('Tectonic Tactics 3D initialization failed',e);
  setView('2d');detail='3D unavailable. Continue in 2D. '+(e?.message??'Unknown renderer error');render();
 }finally{button.disabled=false;}
}
$('view-mode').onclick=()=>{
 if($('view-mode').disabled)return;
 if($('stage').dataset.view==='3d'){setView('2d');render();return;}
 void enable3D();
};
// Pointer capture begins only after a drag, so ordinary SVG tile clicks retain their target.
const flatBoard=$('board'),flatPointers=new Map();let flatGesture=null,flatSuppress=false;
const flatPoint=e=>({x:e.clientX,y:e.clientY});
const flatScale=()=>{const m=flatBoard.getScreenCTM();return m?Math.max(.001,Math.hypot(m.a,m.b)):1;};
const flatClamp=n=>Math.max(.65,Math.min(3,n));
function flatPair(){const [a,b]=flatPointers.values();return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};}
flatBoard.addEventListener('pointerdown',e=>{if(e.button!==0&&e.button!==2)return;flatSuppress=false;flatPointers.set(e.pointerId,flatPoint(e));if(flatPointers.size===1)flatGesture={...flatPoint(e),drag:false};else if(flatPointers.size===2){flatGesture={...flatPair(),drag:true};flatSuppress=true;for(const id of flatPointers.keys())flatBoard.setPointerCapture(id);}});
flatBoard.addEventListener('pointermove',e=>{if(!flatPointers.has(e.pointerId)||!flatGesture)return;flatPointers.set(e.pointerId,flatPoint(e));const p=flatPointers.size>=2?flatPair():flatPoint(e);const dx=p.x-flatGesture.x,dy=p.y-flatGesture.y;if(!flatGesture.drag&&Math.hypot(dx,dy)<5)return;if(!flatGesture.drag){flatGesture.drag=true;flatSuppress=true;flatBoard.setPointerCapture(e.pointerId);}const scale=flatScale();flatCamera.x-=dx/scale;flatCamera.y-=dy/scale;if(p.d&&flatGesture.d)flatCamera.zoom=flatClamp(flatCamera.zoom*p.d/flatGesture.d);flatGesture={...p,drag:true};applyFlatCamera();});
function flatEnd(e){flatPointers.delete(e.pointerId);if(flatPointers.size===1){const p=flatPointers.values().next().value;flatGesture={...p,drag:true};}else if(!flatPointers.size)flatGesture=null;}
flatBoard.addEventListener('pointerup',flatEnd);flatBoard.addEventListener('pointercancel',flatEnd);flatBoard.addEventListener('pointerleave',e=>{if(!flatBoard.hasPointerCapture(e.pointerId))flatEnd(e);});flatBoard.addEventListener('click',e=>{if(flatSuppress){e.stopImmediatePropagation();flatSuppress=false;}},true);flatBoard.addEventListener('contextmenu',e=>e.preventDefault());
flatBoard.addEventListener('wheel',e=>{e.preventDefault();flatCamera.zoom=flatClamp(flatCamera.zoom*Math.exp(-e.deltaY*.001));applyFlatCamera();},{passive:false});
setView('2d');render();showTitle();
