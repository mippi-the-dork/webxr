import * as T from 'three';
import {OrbitControls} from '../ice-cream-park/vendor/OrbitControls.js';
import {NativeProvider,nativeSupported,BrowserARView,ManagedProvider} from '../shared/ar/index.mjs';
import {SIZE,CLASSES,ACTIONS,coords,key,alive,occupant,unit,targets,reachable,clearLine,distance,reason,act,previewAction,undoMove,orient,beginEnemy,enemyAction,fresh,fixture,validSave,SAVE_KEY,MISSIONS,SKIRMISHES,objectiveStatus,MODIFIERS,actionSpec,unitActions,guardActive,BUILD_FIXTURES,unitName,unitDescription} from './sim.mjs';
import {EXPEDITION_KEY,ENCOUNTERS,newExpedition,CURRENT_CATALOG,validExpedition,checkpoint,settleBattle,rewardOptions,routeOptions,chooseReward,enterNode,expeditionLength,ROUTE_REWARDS,recoveryValue,rarityOf,equippedJob,bossNode,isBossStage,recoveryPreview} from './expedition.mjs';
import {PROFILE_KEY,UNLOCKS,freshProfile,validProfile,recordExpedition,startingJobs,profileStats} from './profile.mjs';
import {LAB_MAPS,LAB_BUILDS,labState,labConfig,labTitle,labSummary} from './lab.mjs';
import {forecastPhase,combatCues,combatMoment,LESSONS,lessonState,encounterGuidance,rewardContext} from './presentation.mjs';
import {createArt,terrainArt,tokenArt,CARDINALS} from './art.mjs';
import {createAudio,createMusic,soundPlan,SOUND_KEY,MUSIC_KEY} from './audio.mjs';
import {createRecorder,boardSummary,analyzeRecording} from './playtest.mjs';
import {createAccomplishments,encounterAccomplishments} from './mastery.mjs';
const accomplishments=createAccomplishments();
const recorder=createRecorder();
let recordedOutcomeBoard=null,attemptSerial=0;
function observe(type,data={},context={}){if(!recorder.active)return;recorder.record(type,{scenario,node:scenario==='expedition'?expedition?.node:s.encounter,round:s.round,attempt:attemptSerial,view:provider?'ar':flat?'2d':'3d',seed:scenario==='expedition'?expedition?.seed:null,stage:scenario==='expedition'?expedition?.stage:null,catalog:scenario==='expedition'?expedition?.catalog:null,...context},data);}
const $=id=>document.getElementById(id),stage=$('stage'),canvas=$('view'),dialog=$('dialog');
let s=fresh(),selected='v',mode=null,inspection=null,busy=false,scenario='main',provider=null,arView=null,latest=null,placed=false,starting=false,trackingLost=false,alignment=false,overview=false,epoch=0;
try{const raw=JSON.parse(localStorage.getItem(SAVE_KEY));if(validSave(raw)){s=raw;s.undo=null;while(s.phase==='enemy'&&!s.outcome)enemyAction(s);}}catch{}
let expedition=null,profile=freshProfile();
try{const p=JSON.parse(localStorage.getItem(PROFILE_KEY));if(validProfile(p))profile=p;}catch{}
function persistProfile(){try{localStorage.setItem(PROFILE_KEY,JSON.stringify(profile));}catch{}}
function syncProfile(){if(expedition){recordExpedition(profile,expedition);persistProfile();}}
try{const raw=JSON.parse(localStorage.getItem(EXPEDITION_KEY));if(validExpedition(raw)){expedition=raw;while(expedition.status==='battle'&&expedition.battle.phase==='enemy'&&!expedition.battle.outcome)enemyAction(expedition.battle);settleBattle(expedition);localStorage.setItem(EXPEDITION_KEY,JSON.stringify(checkpoint(expedition)));}}catch{}
function persistExpedition(){if(!expedition)return;syncProfile();try{localStorage.setItem(EXPEDITION_KEY,JSON.stringify(checkpoint(expedition)));if(scenario==='expedition')$('save-status').textContent='Expedition saved';}catch{if(scenario==='expedition')$('save-status').textContent='Expedition save unavailable';}}
function observeOutcome(){if(!recorder.active||!s.outcome||recordedOutcomeBoard===s)return;recordedOutcomeBoard=s;observe('outcome',{outcome:s.outcome,reason:s.resultReason??null,board:boardSummary(s)});}
function save(){if(scenario==='expedition'){if(settleBattle(expedition))observeOutcome();persistExpedition();return;}observeOutcome();if(scenario!=='main'){$('save-status').textContent=(LESSONS.some(l=>l.id===scenario)?'Training lesson':labConfig(scenario)?'Build Lab':Object.hasOwn(MISSIONS,scenario)?'Practice encounter':'Test scenario')+' · not saved';return;}try{localStorage.setItem(SAVE_KEY,JSON.stringify({...s,undo:null}));$('save-status').textContent='Saved locally';}catch{$('save-status').textContent='Save unavailable';}}
let renderer,flat=false,SurfaceProvider,ImageProvider,arPending=null;
try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});}catch(e){flat=true;}
if(renderer){renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setClearColor(0,0);renderer.xr.enabled=false;}
const scene=new T.Scene(),camera=new T.PerspectiveCamera(39,1,.01,100),anchor=new T.Group(),board=new T.Group(),raycaster=new T.Raycaster();
scene.add(anchor,new T.HemisphereLight(0xfff4df,0x55a6a2,1.65));anchor.add(board);
const sun=new T.DirectionalLight(0xffe4bc,2.3);sun.position.set(4,9,6);scene.add(sun);const fillLight=new T.DirectionalLight(0xc2ddec,.45);fillLight.position.set(-5,4,-6);scene.add(fillLight);
const control=new OrbitControls(camera,canvas);control.enableDamping=true;control.enablePan=true;control.screenSpacePanning=true;control.mouseButtons.RIGHT=T.MOUSE.PAN;control.minDistance=6;control.maxDistance=24;control.maxPolarAngle=Math.PI*.47;control.minPolarAngle=.05;
function recenter(){overview=false;camera.position.set(8,10,11);control.target.set(0,.3,0);control.update();$('overview').classList.remove('active');}
recenter();
const geom={tile:new T.BoxGeometry(.96,1,.96),disk:new T.CylinderGeometry(.29,.33,.08,16),body:new T.CylinderGeometry(.19,.24,.40,10),head:new T.SphereGeometry(.18,12,8),arrow:new T.ConeGeometry(.10,.24,3),wall:new T.BoxGeometry(.83,1.08,.83),base:new T.BoxGeometry(7.25,.2,7.25),ring:new T.RingGeometry(.33,.40,24).rotateX(-Math.PI/2),bar:new T.BoxGeometry(.60,.055,.055)};
const mats=new Map();function mat(color,roughness=.8){if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness}));return mats.get(color);}
function mesh(g,c,parent,x,y,z,sx=1,sy=1,sz=1){const m=new T.Mesh(g,mat(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m;}
const art=createArt(T,mesh);
let soundEnabled=true;try{soundEnabled=localStorage.getItem(SOUND_KEY)!=='off';}catch{}
const audio=createAudio({enabled:soundEnabled});let musicEnabled=false;try{musicEnabled=localStorage.getItem(MUSIC_KEY)==='on';}catch{}const music=createMusic({enabled:musicEnabled});
function syncSound(){const b=$('sound');b.title=audio.enabled?'Mute sound':'Enable sound';b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(audio.enabled));}
syncSound();
$('sound').onclick=()=>{audio.setEnabled(!audio.enabled);try{localStorage.setItem(SOUND_KEY,audio.enabled?'on':'off');}catch{}syncSound();if(audio.enabled)void audio.unlock().then(ok=>{if(ok)audio.play([{id:'select',at:0}]);});};
document.addEventListener('pointerdown',()=>{if(audio.enabled)void audio.unlock();if(music.enabled)void music.unlock();},{passive:true});document.addEventListener('keydown',()=>{if(audio.enabled)void audio.unlock();if(music.enabled)void music.unlock();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){audio.suspend();music.suspend();}});
const portraitArt={"vanguard":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><rect width=\"64\" height=\"64\" rx=\"7\" fill=\"#294962\"/><circle cx=\"32\" cy=\"30\" r=\"25\" fill=\"#ffffff\" opacity=\".07\"/><path d=\"M7 61 12 45 26 39 38 39 52 45 57 61\" fill=\"#427da8\" stroke=\"#152e42\" stroke-width=\"2\"/><path d=\"M12 46 25 43 22 55 9 56M52 46 39 43 42 55 55 56\" fill=\"#a9bac3\" stroke=\"#344a5b\" stroke-width=\"2\"/><path d=\"M18 29Q16 10 32 9Q48 10 46 29L42 42 32 47 22 42Z\" fill=\"#aebec7\" stroke=\"#324d61\" stroke-width=\"2\"/><path d=\"M32 10 32 43M20 26 44 26 42 33 22 33Z\" fill=\"#243c50\" stroke=\"#243c50\" stroke-width=\"2\"/><path d=\"M22 22 30 15 42 19M27 38l5 5 5-5\" fill=\"none\" stroke=\"#e6d1a1\" stroke-width=\"2\"/><path d=\"m32 49 5 7-5 6-5-6Z\" fill=\"#e9c580\"/></svg>","ranger":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><rect width=\"64\" height=\"64\" rx=\"7\" fill=\"#244b39\"/><circle cx=\"32\" cy=\"30\" r=\"25\" fill=\"#ffffff\" opacity=\".07\"/><path d=\"M6 63 13 45 26 38 42 40 54 49 59 63\" fill=\"#38745b\" stroke=\"#1a3b31\" stroke-width=\"2\"/><path d=\"M12 38 17 19 32 6 46 19 52 38 43 48 21 48Z\" fill=\"#568f69\" stroke=\"#243e30\" stroke-width=\"2\"/><path d=\"M22 26 32 16 43 26 42 39 32 45 23 39Z\" fill=\"#dbb38c\" stroke=\"#294638\" stroke-width=\"2\"/><path d=\"M22 26 32 16 43 26 38 21 27 24Z\" fill=\"#2b503a\"/><path d=\"M25 31h4m7 0h4M30 38h5\" stroke=\"#374139\" stroke-width=\"2\" stroke-linecap=\"round\"/><path d=\"M18 46 35 63M44 44 28 63\" stroke=\"#b9cc8e\" stroke-width=\"2\"/><path d=\"M53 12Q65 34 52 58M53 12 52 58\" fill=\"none\" stroke=\"#dbbf7e\" stroke-width=\"2\"/></svg>","geomancer":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><rect width=\"64\" height=\"64\" rx=\"7\" fill=\"#42345d\"/><circle cx=\"32\" cy=\"30\" r=\"25\" fill=\"#ffffff\" opacity=\".07\"/><path d=\"M7 63 13 46 27 39 40 39 53 48 58 63\" fill=\"#795a9a\" stroke=\"#3e3158\" stroke-width=\"2\"/><path d=\"M20 23 43 23 43 38 32 47 21 38Z\" fill=\"#d6ae89\" stroke=\"#543a54\" stroke-width=\"2\"/><path d=\"M11 25 28 6 34 3 39 19 51 27 32 29Z\" fill=\"#9573b6\" stroke=\"#49365f\" stroke-width=\"2\"/><path d=\"M22 39 32 35 42 39 40 49 32 57 24 49Z\" fill=\"#e0d8c5\" stroke=\"#938b80\" stroke-width=\"1.5\"/><path d=\"M24 32h4m8 0h4\" stroke=\"#483b46\" stroke-width=\"2\" stroke-linecap=\"round\"/><path d=\"M13 52 24 58m27-6-11 6\" stroke=\"#cbb1ed\" stroke-width=\"2\"/><path d=\"M53 17v46\" stroke=\"#b69b71\" stroke-width=\"3\"/><path d=\"m53 5 7 10-7 9-7-9Z\" fill=\"#d6b8ff\" stroke=\"#7655a7\" stroke-width=\"1.5\"/></svg>"};
function portraitFor(u){const source=portraitArt[u.kind];if(!source)return iconFor(u);const svg=new DOMParser().parseFromString(source,'image/svg+xml').documentElement;const node=document.importNode(svg,true);node.setAttribute('class','squad-icon squad-portrait');node.setAttribute('aria-hidden','true');return node;}
function iconFor(u){const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('class','class-icon');icon.setAttribute('aria-hidden','true');const use=document.createElementNS('http://www.w3.org/2000/svg','use');use.setAttribute('href','./icons.svg#'+tokenArt(u).icon);icon.append(use);return icon;}
const step=.72,top=i=>s.tiles[i].h*step+.18;
function pos(i){const [x,z]=coords(i);return [x-3,z-3];}
let picks=[],labels=[],unitMeshes=new Map(),tileMeshes=new Map(),tileDecor=new Map(),threatsOn=false,forecast=null,pendingTarget=null;
function rebuild(){
 clearEffects();unitMeshes.clear();tileMeshes.clear();tileDecor.clear();
 const legalFlat=new Set(mode&&selected?targets(s,selected,mode):[]),objective=objectiveStatus(s),zone=new Set(objective.zone),enemy=inspection===null?null:occupant(s,inspection),reach=new Set(!mode&&enemy?.team==='enemy'?s.tiles.flatMap((t,i)=>attackOrigins(s,enemy).some(p=>threatens(s,enemy,p,i))?[i]:[]):[]);
 if(flat){
  $('flat-board').replaceChildren(...s.tiles.map((t,i)=>{const b=document.createElement('button'),u=occupant(s,i),[x,z]=coords(i);b.dataset.tile=i;b.dataset.height=t.h;b.className='flat-tile '+t.surface+(t.wall?' wall':'')+(legalFlat.has(i)?' legal '+ACTIONS[mode].target:'')+(u?.id===selected?' selected':'')+(u&&guardActive(s,u.id)?' guarded':'');b.setAttribute('aria-label',`Tile ${x+1},${z+1}, height ${t.h}${u?', '+unitName(u)+', '+u.hp+' HP':''}`);if(legalFlat.has(i)){b.setAttribute('aria-label',b.getAttribute('aria-label')+', valid '+ACTIONS[mode].name+' target');}if(u&&guardActive(s,u.id))b.setAttribute('aria-label',b.getAttribute('aria-label')+', guarded');if(zone.has(i)){b.classList.add('objective-tile');b.setAttribute('aria-label',b.getAttribute('aria-label')+', objective tile');const mark=document.createElement('span');mark.className='objective-mark';mark.textContent='◆';mark.setAttribute('aria-hidden','true');b.append(mark);}if(u?.id&&u.id===objective.escort){b.classList.add('courier-tile');b.setAttribute('aria-label',b.getAttribute('aria-label')+', courier');}if(reach.has(i)){b.classList.add('enemy-reach');b.setAttribute('aria-label',b.getAttribute('aria-label')+', potential enemy reach');}b.title=b.getAttribute('aria-label');if(legalFlat.has(i)){const p=previewAction(s,selected,mode,i);b.title=p.summary;b.setAttribute('aria-label',b.getAttribute('aria-label')+', '+p.summary);if(ACTIONS[mode].target==='enemy'||ACTIONS[mode].target==='unit'){const n=document.createElement('span');n.className='impact-number';n.textContent='−'+p.targetDamage;n.setAttribute('aria-hidden','true');b.append(n);}}if(forecast?.damage.some(v=>v.pos===i)){b.classList.add('threatened');b.setAttribute('aria-label',b.getAttribute('aria-label')+', predicted incoming damage');}let touch=false;b.onpointerdown=e=>{touch=e.pointerType==='touch';};b.onpointerenter=e=>{if(e.pointerType!=='touch'&&mode)showPreview(i);};b.onpointerleave=clearPreview;b.onfocus=()=>{if(mode)showPreview(i);};b.onblur=clearPreview;b.disabled=!canPlay();const level=document.createElement('small');level.textContent='H'+t.h;b.append(level);if(u){const token=document.createElement('span');token.className='token '+u.team+(u.role?' '+u.role:'');token.dataset.kind=u.kind;token.append(iconFor(u),document.createTextNode(tokenArt(u).letter+' '+CARDINALS[u.face].arrow));b.append(token);const hp=document.createElement('span');hp.className='flat-hp';hp.textContent=u.hp+' HP';b.append(hp);}else if(t.wall){const w=document.createElement('span');w.className='wall-icon';w.textContent='▧';b.append(w);}b.onclick=e=>{hitTile(i,touch||e.pointerType==='touch');touch=false;};return b;}));
  for(const d of CARDINALS){const n=document.createElement('span');n.className='board-direction dir-'+d.label.toLowerCase();n.textContent=d.arrow+' '+d.label;n.setAttribute('aria-hidden','true');$('flat-board').append(n);}
  return;
 }
 board.clear();picks=[];labels=[];const legal=new Set(mode&&selected?targets(s,selected,mode):[]);
 mesh(geom.base,0x174f53,board,0,-.18,0,1.10,1.6,1.10);mesh(geom.base,0xfff1e6,board,0,-.025,0,1.09,.35,1.09);art.compass(board);
 s.tiles.forEach((t,i)=>{const [x,z]=pos(i),y=top(i),style=terrainArt(t.h,t.surface,x+z+6),color=style.side;
 const block=mesh(geom.tile,color,board,x,y/2,z,1,y,1);block.userData.tile=i;picks.push(block);tileMeshes.set(i,block);const decor=new T.Group();decor.position.set(x,y,z);board.add(decor);tileDecor.set(i,decor);art.ground(decor,style,t,i);if(reach.has(i))mesh(geom.tile,0xd58d51,board,x,y+.018,z,.88,.023,.88);
 if(zone.has(i)){for(const [dx,dz] of [[-.35,-.35],[.35,-.35],[-.35,.35],[.35,.35]]){const marker=mesh(geom.tile,0xffdc81,board,x+dx,y+.045,z+dz,.18,.07,.18);marker.userData.tile=i;picks.push(marker);}}
 if(t.wall){const wall=new T.Group();decor.add(wall);art.wall(wall);wall.traverse(o=>{if(o.isMesh){o.userData.tile=i;picks.push(o);}});}
 if(legal.has(i)||inspection===i){const h=mesh(geom.tile,legal.has(i)?(ACTIONS[mode].target==='tile'?0x80bfff:ACTIONS[mode].target==='terrain'?0xc7a1f2:ACTIONS[mode].target==='ally'?0x8ddaaf:0xf6ac76):0xeacf80,board,x,y+.015,z,.91,.028,.91);h.userData.tile=i;picks.push(h);}
 });
 for(const u of alive(s)){const [x,z]=pos(u.pos),y=top(u.pos),g=new T.Group();g.position.set(x,y,z);board.add(g);unitMeshes.set(u.id,g);
 const friendly=u.team==='player';art.shadow(g);
 mesh(geom.disk,friendly?0x416d9c:0xd95d59,g,0,.045,0);
 if(guardActive(s,u.id))mesh(geom.ring,0x94e7b0,g,0,.025,0,1.3,1,1.3);
 if(forecast&&forecast.damage.some(v=>v.id===u.id))mesh(geom.ring,0xf76b68,g,0,.04,0,1.4,1,1.4);
 if(u.id===selected){const ring=mesh(geom.ring,0xffad96,g,0,.012,0,1.12,1,1.12);g.userData.selectionRing=ring;}
 if(u.id===objective.escort)mesh(geom.ring,0xffdc81,g,0,.02,0,1.18,1,1.18);
 const turn=new T.Group();turn.rotation.y=-u.face*Math.PI/2;g.add(turn);g.userData.turn=turn;
 const arrow=mesh(geom.arrow,0xffe9a9,turn,0,.16,-.43,1.2,1.15,1.2);arrow.rotation.x=-Math.PI/2;
 const body=new T.Group();turn.add(body);g.userData.body=body;art.miniature(body,u);
 const label=new T.Group();label.position.set(0,1.15,0);g.add(label);mesh(geom.bar,0x27342c,label,0,0,0);mesh(geom.bar,friendly?0x96d99c:0xf08872,label,-.3*(1-u.hp/CLASSES[u.kind].hp),0,.035,u.hp/CLASSES[u.kind].hp,1,1);labels.push(label);
 g.traverse(o=>{if(o.isMesh&&!o.userData.decorative){o.userData.tile=u.pos;picks.push(o);}});
 }
}
// Effects are disposable presentation of an already committed simulation.
let effects=[],effectMeshes=[],effectNodes=[],effectAnimations=[];
function clearEffects(){for(const a of effectAnimations)a.cancel();effectAnimations=[];for(const n of effectNodes)n.remove();effectNodes=[];for(const m of effectMeshes)board.remove(m);effectMeshes=[];effects=[];}
const reducedMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function effectTween(duration,draw,delay=0){const start=performance.now()+delay;effects.push({start,duration,draw});if(!delay)draw(0);}
function tickEffects(){const now=performance.now();effects=effects.filter(e=>{if(now<e.start)return true;const t=Math.min(1,(now-e.start)/e.duration);e.draw(t);return t<1;});}
function animateCombat(cues,moment={tier:1,kind:'routine'}){
 const reduced=reducedMotion(),duration=reduced?0:300,impactDelay=reduced?0:cues.shot?230:cues.moves.some(m=>m.pushed)?260:110;
 if(flat){
  const tile=i=>document.querySelector('[data-tile="'+i+'"]');
  const actor=cues.gesture&&unit(s,cues.gesture.id);if(actor?.team==='enemy'){const mark=tile(actor.pos);if(mark){mark.classList.add('acting-enemy');setTimeout(()=>mark.classList.remove('acting-enemy'),450);}}
  const animate=(el,frames,ms=duration,delay=0)=>{if(el&&ms){const a=el.animate(frames,{duration:ms,delay,easing:'ease-out',fill:'backwards'});effectAnimations.push(a);}};
  for(const m of cues.moves){const from=tile(m.from)?.getBoundingClientRect(),to=tile(m.to)?.getBoundingClientRect();if(from&&to){let token=tile(m.to)?.querySelector('.token');if(m.fallen&&!reduced){token=document.createElement('span');token.className='token fallen-ghost '+m.team;token.textContent=tokenArt(m).letter;tile(m.to)?.append(token);effectNodes.push(token);setTimeout(()=>token.remove(),duration);}const route=m.path??[{pos:m.from},{pos:m.to}];const frames=route.map((p,i)=>{const r=tile(p.pos)?.getBoundingClientRect()??to;return {transform:'translate('+(r.left-to.left)+'px,'+(r.top-to.top)+'px) scale(1)',offset:i/Math.max(1,route.length-1)};});animate(token,frames,m.pushed?300:Math.min(420,110*Math.max(1,route.length-1)));}}
  for(const t of cues.terrain){const el=tile(t.pos);animate(el,[{filter:'brightness(1.65)'},{filter:'brightness(1)'}]);if(el&&!reduced){const n=document.createElement('span');n.className='terrain-pulse';n.append(uiIcon(t.to>t.from?'layers':'quake'));el.append(n);effectNodes.push(n);animate(n,[{opacity:0,transform:'translateY(6px) scale(.7)'},{opacity:1,transform:'translateY(-4px) scale(1)'},{opacity:0,transform:'translateY(-15px) scale(1.25)'}],450);setTimeout(()=>n.remove(),460);}}
  for(const hit of cues.hits){const t=tile(hit.pos);if(!t)continue;const n=document.createElement('span');n.className='damage-float'+(moment.tier>=3?' significant-impact':'');n.textContent='−'+hit.amount+(hit.fallen?' ×':'');n.setAttribute('aria-hidden','true');t.append(n);effectNodes.push(n);animate(n,[{transform:'translateY(6px)',opacity:0},{transform:'translateY(-12px)',opacity:1},{transform:'translateY(-19px)',opacity:0}],650,impactDelay);setTimeout(()=>n.remove(),700+impactDelay);animate(t,[{filter:'brightness(1.65)'},{filter:'brightness(1)'}],duration,impactDelay);}
  if(cues.shot&&!reduced){const a=tile(cues.shot.from)?.getBoundingClientRect(),b=tile(cues.shot.to)?.getBoundingClientRect(),area=$('flat-board').getBoundingClientRect();if(a&&b){const n=document.createElement('i');n.className='projectile';n.style.left=(a.left+a.width/2-area.left)+'px';n.style.top=(a.top+a.height/2-area.top)+'px';$('flat-board').append(n);effectNodes.push(n);animate(n,[{transform:'translate(0,0)'},{transform:'translate('+(b.left+b.width/2-a.left-a.width/2)+'px,'+(b.top+b.height/2-a.top-a.height/2)+'px)'}],240);setTimeout(()=>n.remove(),250);}}
  if(cues.strike){const a=tile(cues.strike.from),b=tile(cues.strike.to),r=a?.getBoundingClientRect(),t=b?.getBoundingClientRect();if(r&&t)animate(a.querySelector('.token'),[{transform:'translate(0,0)'},{transform:'translate('+(t.left-r.left)*.22+'px,'+(t.top-r.top)*.22+'px)'},{transform:'translate(0,0)'}],220);}
  return;
 }
 const ease=t=>1-(1-t)**3;
 const actor=cues.gesture&&unit(s,cues.gesture.id);if(actor?.team==='enemy'&&!reduced){const group=unitMeshes.get(actor.id);if(group){const ring=mesh(geom.ring,0xff826b,group,0,.07,0,1.45,1,1.45);effectMeshes.push(ring);effectTween(400,t=>{ring.scale.set(1.35+.35*Math.sin(Math.PI*t),1,1.35+.35*Math.sin(Math.PI*t));if(t===1)group.remove(ring);});}}
 if(!reduced)for(const m of cues.moves){let g=unitMeshes.get(m.id);if(!g&&m.fallen){g=new T.Group();const body=new T.Group();body.rotation.y=-m.face*Math.PI/2;g.add(body);art.miniature(body,m);board.add(g);effectMeshes.push(g);}if(!g)continue;const route=m.path??[{pos:m.from,height:m.fromHeight},{pos:m.to,height:m.toHeight}],count=Math.max(1,route.length-1),ms=m.pushed?300:Math.min(420,110*count);
 effectTween(ms,t=>{const index=Math.min(count-1,Math.floor(t*count)),p=route[index],q=route[index+1],k=t===1?1:t*count-index,[x,z]=pos(p.pos),[tx,tz]=pos(q.pos),sy=p.height*step+.18,ty=q.height*step+.18,fall=m.pushed&&ty<sy;
 g.position.set(x+(tx-x)*k,sy+(ty-sy)*(fall?k*k:k)+Math.sin(k*Math.PI)*(m.pushed?.12:.065),z+(tz-z)*k);
 if(m.pushed)g.rotation.z=Math.sin(t*Math.PI)*.18;
 if(t===1){g.rotation.z=0;if(m.fallen)board.remove(g);}});}
 if(!reduced)for(const t of cues.terrain){const [x,z]=pos(t.pos);for(let j=0;j<6;j++){const angle=j*Math.PI/3,chip=mesh(geom.tile,0xc3ab85,board,x,top(t.pos)+.05,z,.065,.065,.065);effectMeshes.push(chip);effectTween(380,k=>{chip.position.set(x+Math.cos(angle)*k*.6,top(t.pos)+Math.sin(k*Math.PI)*.26,z+Math.sin(angle)*k*.6);chip.scale.setScalar(.065*(1-k*.8));if(k===1)board.remove(chip);});}const block=tileMeshes.get(t.pos);if(!block)continue;const a=t.from*step+.18,b=t.to*step+.18;effectTween(300,k=>{const h=a+(b-a)*ease(k);block.scale.y=h;block.position.y=h/2;const decor=tileDecor.get(t.pos);if(decor)decor.position.y=h;});}
 if(!reduced&&cues.shot){const q=cues.shot,[x,z]=pos(q.from),[tx,tz]=pos(q.to),sy=q.sourceHeight*step+.65,ty=q.targetHeight*step+.65;const m=mesh(geom.head,0xffe5a2,board,x,sy,z,.42,.42,.42);effectMeshes.push(m);effectTween(230,t=>{m.position.set(x+(tx-x)*t,sy+(ty-sy)*t+.18*Math.sin(Math.PI*t),z+(tz-z)*t);if(t===1)board.remove(m);});}
 if(!reduced&&cues.gesture){const q=cues.gesture,g=unitMeshes.get(q.id),body=g?.userData.body;if(g&&body&&['strike','shove','shoot','raise','lower','guard','cleave','snipe','pebble','terraform','bulwark','rally','bog','excavate','rune'].includes(q.action)){
 const [x,z]=pos(q.from),[tx,tz]=pos(q.to),melee=['strike','shove','cleave','bulwark'].includes(q.action),spell=['raise','lower','terraform','bog','excavate','rune','rally'].includes(q.action);
 effectTween(280,t=>{const pulse=Math.sin(t*Math.PI),wind=Math.sin(t*Math.PI*2);
 body.rotation.x=(melee?.24:spell?-.16:.10)*wind;body.rotation.z=(q.action==='strike'?.20:.07)*pulse;
 body.scale.set(1+.04*pulse,1-.06*pulse,1+.04*pulse);
 if(melee){const k=t<.22?-.09*Math.sin(t/.22*Math.PI):.24*Math.sin((t-.22)/.78*Math.PI);g.position.x=x+(tx-x)*k;g.position.z=z+(tz-z)*k;}
 });
 if(spell){const [a,b]=pos(q.to),ring=mesh(geom.ring,0xc4a0ff,board,a,top(q.to)+.09,b,1,1,1);effectMeshes.push(ring);effectTween(360,t=>{ring.scale.setScalar(.5+t*1.8);if(t===1)board.remove(ring);});}
 }}
 if(!reduced)for(const u of cues.defeated??[]){if(cues.moves.some(m=>m.id===u.id&&m.fallen))continue;const [x,z]=pos(u.pos),g=new T.Group(),body=new T.Group();g.position.set(x,top(u.pos),z);body.rotation.y=-u.face*Math.PI/2;g.add(body);art.miniature(body,u);board.add(g);effectMeshes.push(g);effectTween(260,t=>{g.rotation.z=t*t*1.25;g.scale.setScalar(1-.7*t);if(t===1)board.remove(g);},impactDelay);}

 for(const hit of cues.hits){const [x,z]=pos(hit.pos),m=mesh(geom.ring,moment.tier>=3?0xffd47e:0xff826b,board,x,top(hit.pos)+.07,z,1.1,1,1.1);effectMeshes.push(m);m.visible=false;effectTween(420,t=>{m.visible=true;const scale=reduced?1.3:1.1+t*(moment.tier>=3?1.25:.8);m.scale.set(scale,1,scale);if(t===1)board.remove(m);},impactDelay);}
}
function setFlat(on){flat=on||!renderer;canvas.hidden=flat;$('flat-board').hidden=!flat;$('view-mode').textContent=flat?'3D':'2D';$('view-mode').disabled=!renderer||!!provider;$('overview').disabled=flat;$('recenter').disabled=flat;$('ar').disabled=!renderer;$('hint').textContent=flat?'Tap a tile or unit · H = elevation':'Left drag: orbit · Right drag: pan · Scroll/pinch: zoom';control.enabled=!flat;update();}
$('view-mode').onclick=()=>setFlat(!flat);
function canPlay(){return !$('title-screen').open&&!document.hidden&&!busy&&!s.outcome&&s.phase==='player'&&(!provider||(!starting&&placed&&latest?.tracking==='tracking'&&!alignment));}
let baseDetail='',previewTile=null;
function message(t){baseDetail=t;pendingTarget=null;clearPreview();}
let secondaryMeshes=[];
function clearSecondary(){document.querySelectorAll('.secondary-preview,.path-preview,.landing-preview,.target-preview,.lane-good,.lane-bad,.terrain-change').forEach(n=>n.classList.remove('secondary-preview','path-preview','landing-preview','target-preview','lane-good','lane-bad','terrain-change'));for(const m of secondaryMeshes){board.remove(m);if(m.userData.previewGeometry)m.geometry.dispose();}secondaryMeshes=[];}
function clearPreview(){if(pendingTarget!==null)return;const detail=$('damage-breakdown');detail.hidden=true;detail.replaceChildren();clearSecondary();previewTile=null;$('commit-action').hidden=true;document.querySelectorAll('.pending-target').forEach(n=>n.classList.remove('pending-target'));$('details').textContent=baseDetail||(s.outcome?'':mode?'Choose a highlighted target.':'Select a hero, then choose an ability.');}
const previewLineMaterial=new T.LineBasicMaterial({color:0xffdc91,depthTest:false,transparent:true,opacity:.94});
const laneGoodMaterial=new T.LineBasicMaterial({color:0x83d4a0,depthTest:false,transparent:true,opacity:.95});
const laneBadMaterial=new T.LineBasicMaterial({color:0xf39280,depthTest:false,transparent:true,opacity:.95});
const previewArrowGeometry=new T.ConeGeometry(.12,.25,8);
function previewMark(i,kind,color){
 if(flat){document.querySelector('[data-tile="'+i+'"]')?.classList.add(kind);return;}
 const [x,z]=pos(i);secondaryMeshes.push(mesh(geom.ring,color,board,x,top(i)+.085,z,1.12,1,1.12));
}
function previewLine(indices,arrow=false,kind='path-preview',material=previewLineMaterial){
 if(flat){for(const i of indices.slice(1))previewMark(i,kind,0xffdc91);return;}
 const points=indices.map(i=>{const [x,z]=pos(i);return new T.Vector3(x,top(i)+.12,z);});
 if(points.length<2)return;
 const line=new T.Line(new T.BufferGeometry().setFromPoints(points),material);line.renderOrder=20;line.userData.previewGeometry=true;board.add(line);secondaryMeshes.push(line);
 if(arrow){const end=points.at(-1),dir=end.clone().sub(points.at(-2)).normalize();const a=mesh(previewArrowGeometry,0xffdc91,board,end.x,end.y+.08,end.z);a.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir);secondaryMeshes.push(a);}
}
function showDamageBreakdown(preview){
 const panel=$('damage-breakdown');panel.replaceChildren();panel.hidden=true;
 if(!preview.ok||!preview.damageDetails?.length)return;
 const groups=new Map();
 for(const hit of preview.damageDetails){if(!groups.has(hit.id))groups.set(hit.id,{name:hit.name,amount:0,parts:[]});const g=groups.get(hit.id);g.amount+=hit.amount;g.parts.push(...hit.breakdown);}
 for(const [id,g] of groups){
  const section=document.createElement('div');section.className='damage-target';
  const heading=document.createElement('div');heading.className='damage-heading';
  const name=document.createElement('strong'),value=document.createElement('strong');name.textContent=g.name;value.textContent=g.amount+' damage';heading.append(name,value);section.append(heading);
  const modifiers=document.createElement('div');modifiers.className='damage-components';
  const merged=new Map();for(const part of g.parts)merged.set(part.label,(merged.get(part.label)??0)+part.amount);
  for(const [label,n] of merged){const item=document.createElement('span');item.className=n<0?'damage-negative':label.startsWith('Base')||label==='Impact'?'damage-base':'damage-positive';item.textContent=label+' '+(n>0?'+':'')+n;modifiers.append(item);}
  const target=unit(s,id);if(target){const hp=document.createElement('span');hp.className='damage-hp';hp.textContent=target.hp+' → '+Math.max(0,target.hp-g.amount)+' HP'+(g.amount>=target.hp?' · Defeated':'');section.append(hp);}
  section.append(modifiers);panel.append(section);
 }
 panel.hidden=false;
}
function showTerrainPreview(p){
 if(!p.terrainChanges?.length)return;
 const panel=$('damage-breakdown');
 for(const t of p.terrainChanges)previewMark(t.pos,'terrain-change',0xc6a7ff);
 const section=document.createElement('div');section.className='damage-target';
 const heading=document.createElement('strong');heading.textContent='Terrain changes';section.append(heading);
 const changes=document.createElement('span');changes.textContent=p.terrainChanges.map(t=>{const [x,z]=coords(t.pos);return (x+1)+','+(z+1)+': '+(t.from!==t.to?'H'+t.from+' → H'+t.to:t.fromSurface+' → '+t.toSurface);}).join(' · ');section.append(changes);
 for(const lane of p.laneChanges){
  const good=(lane.team==='player')===(lane.kind==='opened'),kind=good?'lane-good':'lane-bad';
  const line=document.createElement('span');line.className=good?'damage-positive':'damage-negative';line.textContent=unitName(unit(s,lane.source))+' → '+unitName(unit(s,lane.target))+' · '+ACTIONS[lane.action].name+' '+lane.kind;section.append(line);
  previewLine([lane.from,lane.to],false,kind,good?laneGoodMaterial:laneBadMaterial);
  previewMark(lane.to,kind,good?0x83d4a0:0xf39280);
 }
 panel.append(section);panel.hidden=false;
}
function showPreview(i){if(pendingTarget!==null&&i!==pendingTarget)return;if(!mode||!canPlay()||i===null){clearPreview();return;}if(i===previewTile)return;clearSecondary();previewTile=i;const p=previewAction(s,selected,mode,i);observe('preview',{hero:selected,action:mode,target:i,ok:p.ok});$('details').textContent=p.ok?'Preview · '+p.summary:p.error;showDamageBreakdown(p);if(p.ok){showTerrainPreview(p);const u=unit(s,selected);previewMark(i,'target-preview',0xffdc91);if(mode==='leap')previewLine([u.pos,i],true);if(mode==='move'||mode==='reposition'){const path=reachable(s,u,mode).get(i);if(path)previewLine([u.pos,...path],true);}if(['shoot','snipe','pebble'].includes(mode))previewLine([u.pos,i],true);for(const hit of p.impacts.filter(e=>e.type==='push')){previewLine([i,hit.target],true);previewMark(hit.target,'landing-preview',0xffad70);}}if(p.ok)for(const hit of p.impacts.filter(e=>['aftershock','ricochet','fault'].includes(e.type))){const t=hit.target;if(flat)document.querySelector('[data-tile="'+t+'"]')?.classList.add('secondary-preview');else{const [x,z]=pos(t);secondaryMeshes.push(mesh(geom.ring,0xffd162,board,x,top(t)+.06,z,1.18,1,1.18));}}}
function feedback(t,moment={tier:1,title:'',kind:'routine'}){const n=$('combat-feedback');n.replaceChildren();n.dataset.tier=moment.tier;n.dataset.kind=moment.kind;if(moment.title){const title=document.createElement('strong');title.textContent=moment.title;n.append(title);}const detail=document.createElement('span');detail.textContent=t;n.append(detail);n.classList.remove('show');void n.offsetWidth;n.classList.add('show');}
// Potential attacks, not an AI forecast: current position or one legal move followed by an attack.
function attackOrigins(s,e){return [e.pos,...(['sentinel','warden'].includes(e.role)?[]:reachable(s,e).keys())];}
function threatens(s,e,p,i){const ranged=e.kind==='marksman',range=ACTIONS[ranged?'shoot':'strike'].range;return p!==i&&!s.tiles[i].wall&&distance(p,i)<=range&&(ranged?clearLine(s,p,i):distance(p,i)===1&&Math.abs(s.tiles[p].h-s.tiles[i].h)<=1);}
function threatSources(s,i){return alive(s).filter(e=>e.team==='enemy'&&attackOrigins(s,e).some(p=>threatens(s,e,p,i)));}
function renderInspection(){
 const panel=$('inspection-panel');panel.replaceChildren();panel.hidden=inspection===null||!!mode||!!s.outcome;
 if(panel.hidden)return;
 const i=inspection,t=s.tiles[i],u=occupant(s,i),heading=document.createElement('strong');heading.textContent=u?unitName(u):t.surface==='mud'?'Mud tile':t.surface==='water'?'Water tile':t.wall?'Solid obstacle':'Terrain';panel.append(heading);
 const meta=document.createElement('span');meta.className='inspect-meta';meta.textContent='Elevation '+t.h+(u?' · '+u.hp+'/'+CLASSES[u.kind].hp+' HP · Facing '+CARDINALS[u.face].label:' · '+t.surface);panel.append(meta);if(t.surface==='mud'){const note=document.createElement('span');note.textContent='Move costs 2 movement points. Reposition costs 1.';panel.append(note);}
 if(u){const desc=document.createElement('span');desc.textContent=unitDescription(u);panel.append(desc);const abilities=document.createElement('span');abilities.textContent=unitActions(s,u.id).map(a=>{const spec=actionSpec(s,u.id,a);return spec.name+' ('+spec.range+' range)';}).join(' · ');panel.append(abilities);}
 const danger=threatSources(s,i);if(danger.length&&u?.team!=='enemy'){const note=document.createElement('span');note.className='inspect-danger';note.textContent='Potential attacks: '+danger.map(unitName).join(', ');panel.append(note);}
 if(u?.team==='enemy'){const note=document.createElement('span');note.className='inspect-danger';note.textContent='Orange tiles: potential attack reach, including one move.';panel.append(note);}
 const close=document.createElement('button');close.className='inspect-close';close.textContent='×';close.title='Close inspection';close.setAttribute('aria-label','Close inspection');close.onclick=()=>{inspection=null;message('');update();};panel.append(close);
}
function renderEnemyForecast(panel,f){
 const heading=document.createElement('strong');heading.textContent='If you end phase now';panel.append(heading);
 const note=document.createElement('span');note.textContent='Prediction for the current board, not a locked enemy plan.';panel.append(note);
 if(!f.damage.length){const safe=document.createElement('span');safe.textContent='No squad HP loss predicted.';panel.append(safe);}
 for(const u of f.damage){
  const group=document.createElement('div');group.className='damage-target';
  const title=document.createElement('strong');title.textContent=u.name+' · −'+u.amount+' HP'+(u.fallen?' · Defeated':' · '+u.remaining+' HP remains');group.append(title);
  for(const h of u.hits){
   const line=document.createElement('span');line.textContent=h.name+' · '+(ACTIONS[h.action]?.name??h.action)+' · '+h.amount+' damage';
   const mods=h.breakdown.filter(x=>!x.label.startsWith('Base')&&x.label!=='Impact');if(mods.length)line.textContent+=' ('+mods.map(x=>x.label+' '+(x.amount>0?'+':'')+x.amount).join(', ')+')';group.append(line);
  }panel.append(group);
 }
 if(f.outcome){const result=document.createElement('strong');result.className=f.outcome==='defeat'?'damage-negative':'damage-positive';result.textContent='Predicted '+f.outcome+': '+f.reason;panel.append(result);}
}
function positionFacing(cam=camera){
 const f=document.querySelector('.world-facing'),u=unit(s,selected);
 if(!canPlay()||!u?.hp||mode||dialog.open){f.hidden=true;return;}
 const r=stage.getBoundingClientRect();
 let x,y;
 if(flat){const t=document.querySelector('[data-tile="'+u.pos+'"]')?.getBoundingClientRect();if(!t){f.hidden=true;return;}x=t.left+t.width/2-r.left;y=t.top+t.height/2-r.top;}
 else {if(provider?.id==='native'){f.hidden=false;f.style.left='50%';f.style.top='64%';return;}board.updateWorldMatrix(true,false);cam.updateMatrixWorld();const [bx,bz]=pos(u.pos),q=board.localToWorld(new T.Vector3(bx,top(u.pos)+.08,bz)).project(cam);if(q.z>1||q.z< -1||Math.abs(q.x)>1||Math.abs(q.y)>1){f.hidden=true;return;}x=(q.x+1)*r.width/2;y=(1-q.y)*r.height/2;}
 f.hidden=false;f.style.left=x+'px';f.style.top=y+'px';
}
function currentGuidance(){return encounterGuidance(scenario==='expedition'?expedition.node:s.encounter==='ridge-crossing'?'ridge':s.encounter);}
function showTacticalBrief(){
 const guidance=currentGuidance();if(!guidance)return;
 openDialog('Tactical brief',c=>{
  const title=document.createElement('h3');title.className='brief-focus';title.textContent=guidance.focus;c.append(title);
  const objective=document.createElement('p');objective.className='brief-objective';objective.textContent='Win condition: '+objectiveStatus(s).goal;c.append(objective);
  const hint=document.createElement('p');hint.textContent=guidance.hint;c.append(hint);
  const mastery=document.createElement('p');mastery.textContent='Tactical opportunity: '+guidance.mastery;c.append(mastery);
  const note=document.createElement('p');note.textContent='These are optional tactical suggestions, not additional victory requirements.';c.append(note);
  addButton(c,'Return to battlefield',()=>dialog.close());
 });
}
let lastTurnKey='',turnBannerTimer,apMemory=new Map();
function update({rebuildBoard=true}={}){
 if(!unit(s,selected)?.hp){selected=alive(s).find(u=>u.team==='player')?.id??null;mode=null;}
 if(mode&&(!unit(s,selected)||!targets(s,selected,mode).length))mode=null;
 pendingTarget=null;clearPreview();const u=unit(s,selected),play=canPlay(),objective=objectiveStatus(s),lab=labConfig(s.encounter),lesson=LESSONS.find(l=>l.id===s.encounter);
 forecast=play&&threatsOn?forecastPhase(s):null;$('threats').hidden=!play;$('threats').disabled=!play;$('threats').classList.toggle('active',threatsOn);$('threats').setAttribute('aria-pressed',String(threatsOn));const summary=$('threat-summary');summary.hidden=!forecast;summary.replaceChildren();if(forecast)renderEnemyForecast(summary,forecast);
 $('encounter-name').textContent=scenario==='expedition'?'Expedition '+(expedition.stage+1)+'/'+expeditionLength(expedition)+' · '+ENCOUNTERS[expedition.node].name:lesson?lesson.name:lab?labTitle(lab.map,lab.build):BUILD_FIXTURES[s.encounter?.slice(6)]??MISSIONS[s.encounter]?.name??SKIRMISHES[s.encounter]?.name??({'ridge-crossing':'Ridge Crossing',legacy:'Original encounter',crossfire:'Crossfire',ledge:'Ledge',ridge:'Squad synergy',sight:'Line of sight',terrain:'Terrain',collision:'Displacement'})[s.encounter??'legacy']??'Encounter';
 $('objective-goal').textContent=scenario==='expedition'&&expedition.node==='elite'?ENCOUNTERS.elite.goal:objective.goal;$('objective-goal').prepend(uiIcon(objectiveIcon($('objective-goal').textContent)));$('objective-progress').textContent=lesson?lesson.brief:lab?labSummary(s):objective.progress;$('objective-progress').hidden=!s.objective&&!lab&&!lesson;
 const guidance=currentGuidance(),brief=$('tactical-brief');brief.hidden=!guidance||!!s.outcome;brief.disabled=busy;brief.textContent=guidance?'Tactic: '+guidance.focus:'';brief.title=guidance?.hint??'';brief.setAttribute('aria-label',guidance?'Tactical brief: '+guidance.focus:'Tactical brief');
 $('round').textContent='Round '+s.round+' · '+(s.outcome?s.outcome:s.phase==='player'?'Your turn':'Enemy turn');
 $('squad').replaceChildren(...s.units.filter(v=>v.team==='player').map(v=>{const b=document.createElement('button');b.dataset.unit=v.id;b.classList.toggle('active',v.id===selected);b.setAttribute('aria-pressed',String(v.id===selected));b.disabled=!v.hp||!play;
 const label=CLASSES[v.kind].name+(v.id===objective.escort?' · Courier':'')+(s.guard===v.id?(guardActive(s,v.id)?' · Guarded':' · Guard out of range'):'');
 b.setAttribute('aria-label',label+', '+v.hp+' of '+CLASSES[v.kind].hp+' HP, '+v.ap+' action points');b.title=label;
 const icon=portraitFor(v);
 const name=document.createElement('span');name.className='unit-name';name.textContent=label;
 const hp=document.createElement('span');hp.className='unit-hp';hp.textContent=v.hp+'/'+CLASSES[v.kind].hp+' HP';
 const track=document.createElement('span');track.className='health-track';track.setAttribute('aria-hidden','true');const fill=document.createElement('i');fill.className='health-fill';fill.style.width=(100*v.hp/CLASSES[v.kind].hp)+'%';fill.dataset.health=v.hp===0?'empty':v.hp/CLASSES[v.kind].hp<=.33?'critical':v.hp/CLASSES[v.kind].hp<=.66?'wounded':'healthy';track.append(fill);
 const ap=document.createElement('span');ap.className='ap';const apKey=attemptSerial+':'+v.id,prior=apMemory.get(apKey)??v.ap;for(let i=0;i<2;i++){const pip=document.createElement('i');pip.className='ap-pip'+(i<v.ap?' filled':'')+(i<v.ap&&i>=prior?' refill':i>=v.ap&&i<prior?' spent':'');ap.append(pip);}apMemory.set(apKey,v.ap);if(apMemory.size>60){for(const key of apMemory.keys())if(!key.startsWith(attemptSerial+':'))apMemory.delete(key);}ap.setAttribute('aria-hidden','true');
 b.append(icon,name,hp,track,ap);b.onclick=()=>select(v.id);return b;}));
 const selectedInfo=$('selected-info');selectedInfo.replaceChildren();if(u){const name=document.createElement('strong'),role=document.createElement('span'),points=document.createElement('span');name.textContent=CLASSES[u.kind].name;role.textContent=({vanguard:'Frontline defender',ranger:'Ranged precision',geomancer:'Terrain control'})[u.kind]??CLASSES[u.kind].description;const upgrades=(s.modifiers??[]).filter(m=>MODIFIERS[m].unit===u.id).map(m=>MODIFIERS[m].name);points.className='selected-ap';points.textContent=u.ap+' AP';selectedInfo.append(name,role,points);selectedInfo.title=[CLASSES[u.kind].description,...upgrades].join(' · ');}else selectedInfo.textContent='No squad members remain.';$('ability-insight').hidden=true;
 $('actions').replaceChildren(...(u?unitActions(s,u.id):[]).map(a=>{const spec=actionSpec(s,u.id,a),b=document.createElement('button');b.dataset.action=a;b.dataset.target=spec.target;const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('class','action-icon');icon.setAttribute('aria-hidden','true');const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',({pebble:'M3 18Q7 2 19 7m-4-3 4 3-4 3M3 18l4 3 4-3-4-4z',move:'M3 12h17m-6-6 6 6-6 6M4 5v14',strike:'M17 3h4v4L10 18l-4-4zM4 12l8 8M7 17l-4 4',shove:'M3 8h8m-8 8h8m2-12 8 8-8 8',shoot:'M6 3c15 0 15 18 0 18l7-9zM3 12h18m-4-4 4 4-4 4',reposition:'M3 17h6V7h12m-5-5 5 5-5 5',raise:'M3 21h18M7 16v-5h10v5M12 3v6m-4-2 4-4 4 4',lower:'M3 21h18M7 16v-5h10v5M12 2v7M8 5l4 4 4-4',rally:'M3 12h18m-6-6 6 6-6 6M6 4v5m-2-2h4',bulwark:'M12 2l8 4v8l-8 8-8-8V6zM8 12h8',leap:'M3 19Q12 0 21 19M16 15l5 4v-6',bog:'M3 9q4-5 9 0t9 0M3 15q4-5 9 0t9 0',excavate:'M3 5h18M12 5v15m-5-5 5 5 5-5',rune:'M12 2l8 5v10l-8 5-8-5V7zM12 7v10M7 12h10',cleave:'M3 5l18 14M3 19L21 5M3 5v6M21 5v6',snipe:'M12 2v5m0 10v5M2 12h5m10 0h5M12 7a5 5 0 1 0 0 10a5 5 0 1 0 0-10',terraform:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',guard:'M12 2l9 4v7c0 5-9 9-9 9s-9-4-9-9V6zM7 12h10'})[a]??'M12 3l9 9-9 9-9-9z');path.setAttribute('fill','none');path.setAttribute('stroke','currentColor');path.setAttribute('stroke-width','1.7');path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');icon.append(path);const label=document.createElement('span');label.textContent=spec.name;const cost=document.createElement('small');cost.textContent=spec.cost+' AP';cost.className='ability-cost';cost.setAttribute('aria-label',spec.cost+' AP, '+spec.range+' range');b.append(icon,label,cost);b.setAttribute('aria-pressed',String(mode===a));const legal=targets(s,u.id,a);const unavailable=!play?'Wait for your turn.':u.ap<spec.cost?'Not enough action points.':!legal.length?'No valid targets from this position.':'';b.title=spec.description+(unavailable?' · '+unavailable:'');b.dataset.unavailable=unavailable?'true':'false';b.setAttribute('aria-disabled',String(!!unavailable));b.disabled=!play;b.classList.toggle('active',mode===a);b.onclick=()=>{if(!canPlay())return;if(unavailable){const insight=$('ability-insight');insight.textContent=spec.name+' · '+unavailable;insight.hidden=false;return;}mode=mode===a?null:a;inspection=null;message(mode?spec.description+' · '+legal.length+' valid target'+(legal.length===1?'':'s'):'');update();};return b;}));
 const apLeft=alive(s).filter(v=>v.team==='player').reduce((n,v)=>n+v.ap,0);$('end').disabled=!play;$('end').textContent=play?'End turn':s.outcome?'Battle ended':'Enemy turn';$('end-ap').hidden=!play||apLeft===0;$('end-ap').textContent=apLeft+' squad AP remaining';$('undo').disabled=!play||!s.undo;$('cancel').disabled=!play||!mode;$('cancel').hidden=!play||!mode;
 document.querySelectorAll('[data-rotate]').forEach(b=>{b.disabled=!play||!u||!!mode;});
 $('restart').disabled=scenario==='expedition';$('restart').title=scenario==='expedition'?'Expedition battles cannot be restarted':'';$('expedition').disabled=busy;$('encounters').disabled=busy;$('debug-toggle').disabled=busy;$('restart').disabled=busy||scenario==='expedition';
 $('retry').textContent=scenario==='expedition'?(expedition.status==='reward'?'Choose reward':'View expedition'):lesson&&s.outcome==='victory'?'Next lesson':'Play again';$('result').hidden=!s.outcome;$('result-title').textContent=scenario==='expedition'&&expedition.status==='victory'?'Expedition complete':scenario==='expedition'&&expedition.status==='defeat'?'Expedition lost':s.outcome==='victory'?'Victory':'Defeat';$('result-detail').textContent=(s.resultReason?s.resultReason+' · ':'')+'Round '+s.round+' · '+s.stats.actions+' actions · '+s.stats.terrain+' terrain changes'+(accomplishments.list().length?' · '+accomplishments.list().length+' tactical accomplishments':'')+(lab?' · '+alive(s).filter(u=>u.team==='player').reduce((n,u)=>n+u.hp,0)+'/29 squad HP':'');
 const result=$('result');result.dataset.outcome=s.outcome??'';$('result-emblem')?.replaceChildren(uiIcon(s.outcome==='victory'?'trophy':'shield'));const stats=$('result-stats');stats?.replaceChildren();if(stats&&s.outcome){for(const [label,value] of [['Rounds',s.round],['Survivors',alive(s).filter(v=>v.team==='player').length+'/3'],['Accomplishments',accomplishments.list().length]]){const item=document.createElement('div'),n=document.createElement('strong'),l=document.createElement('span');n.textContent=value;l.textContent=label;item.append(uiIcon(({Rounds:'hourglass',Survivors:'heart',Accomplishments:'spark'})[label]),n,l);stats.append(item);}}const survivors=$('result-survivors');survivors?.replaceChildren();if(survivors&&s.outcome){for(const hero of s.units.filter(v=>v.team==='player'))survivors.append(healthCard(hero,hero.hp));} $('game-menu').disabled=busy;
 const turnKey=s.outcome?'':scenario+':'+attemptSerial+':'+s.round+':'+s.phase;
 if(turnKey&&turnKey!==lastTurnKey){lastTurnKey=turnKey;const banner=$('turn-banner');banner.textContent=s.phase==='player'?'Your turn':'Enemy turn';banner.dataset.phase=s.phase;banner.hidden=false;banner.classList.remove('announce');void banner.offsetWidth;banner.classList.add('announce');clearTimeout(turnBannerTimer);turnBannerTimer=setTimeout(()=>{banner.hidden=true;},1000);}
 if(rebuildBoard)rebuild();renderInspection();positionFacing();
}
function select(id){observe('select',{from:selected,to:id});audio.play([{id:'select',at:0}]);selected=id;mode=null;inspection=null;message('');update();}
function hitTile(i,confirmNeeded=false){
 if(!canPlay())return;const v=occupant(s,i);
 if(mode){const error=reason(s,selected,mode,i);if(error){pendingTarget=null;clearPreview();if(v?.team==='player'&&v.id!==selected){select(v.id);return;}observe('invalid',{hero:selected,action:mode,target:i,error});message(error);return;}
  if(confirmNeeded){observe('confirmation-request',{hero:selected,action:mode,target:i});pendingTarget=null;clearPreview();pendingTarget=i;showPreview(i);const b=$('commit-action');b.hidden=false;b.textContent='Confirm '+ACTIONS[mode].name;document.querySelector('[data-tile="'+i+'"]')?.classList.add('pending-target');if(!flat){const [x,z]=pos(i);secondaryMeshes.push(mesh(geom.ring,0xfff1a3,board,x,top(i)+.08,z,1.4,1,1.4));}return;}
  const before=structuredClone(s),last=s.events.at(-1);const applied=act(s,selected,mode,i);const events=s.events.slice(last?s.events.indexOf(last)+1:0),result=events.map(e=>e.message).join(' · ');const earned=applied.ok?accomplishments.action(before,s,selected,mode,i,events):[];if(earned.length)observe('accomplishment',{earned});observe(applied.ok?'action':'invalid',{hero:selected,action:mode,target:i,before:recorder.active?boardSummary(before):null,after:recorder.active?boardSummary(s):null,events});message(result);const moment=combatMoment(before,s,events);feedback(result+(earned.length?' · '+earned.map(e=>e.label).join(' · '):''),moment);mode=null;inspection=null;save();update();const cues=combatCues(before,s,events);animateCombat(cues,moment);audio.play(soundPlan(cues,events,moment));return;
 }
 if(v?.team==='player'){select(v.id);return;}
 observe('inspect',{tile:i,unit:v?.id??null});inspection=i;if(!v&&objectiveStatus(s).zone.includes(i)){message(objectiveStatus(s).brief);update();return;}message('');update();
}
function pick(ray,confirmNeeded=false){raycaster.ray.copy(ray);board.updateWorldMatrix(true,true);const hit=raycaster.intersectObjects(picks,false)[0];if(hit)hitTile(hit.object.userData.tile,confirmNeeded);}
let pointer=null;canvas.addEventListener('pointerdown',e=>{if(pointer)pointer.moved=true;else pointer={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,button:e.button};});
canvas.addEventListener('pointermove',e=>{if(pointer&&Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>7)pointer.moved=true;if(pointer||e.pointerType==='touch'||provider||!mode||!canPlay())return;const r=canvas.getBoundingClientRect();raycaster.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),camera);board.updateWorldMatrix(true,true);const hit=raycaster.intersectObjects(picks,false)[0];showPreview(hit?.object.userData.tile??null);});canvas.addEventListener('pointerleave',clearPreview);
canvas.addEventListener('pointercancel',()=>pointer=null);
canvas.addEventListener('pointerup',e=>{if(!pointer||pointer.id!==e.pointerId)return;const moved=pointer.moved,button=pointer.button;pointer=null;if(button!==0||e.button!==0||moved||provider?.id==='native'||!canPlay())return;const r=canvas.getBoundingClientRect();raycaster.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),provider?arView.camera:camera);pick(raycaster.ray,!!provider||e.pointerType==='touch');});
$('commit-action').onclick=()=>{const target=pendingTarget;if(target!==null&&canPlay()&&mode)hitTile(target);};
$('threats').onclick=()=>{if(canPlay()){threatsOn=!threatsOn;observe('forecast',{enabled:threatsOn});mode=null;message(threatsOn?'End-phase forecast enabled. Actions can change the prediction.':'Threat forecast hidden.');update();}};
$('cancel').onclick=()=>{observe('cancel',{hero:selected,action:mode,target:pendingTarget});mode=null;message('');update();};document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dialog.open&&mode)$('cancel').click();});
$('undo').onclick=()=>{if(canPlay()&&undoMove(s)){accomplishments.boundary();observe('undo',{after:recorder.active?boardSummary(s):null});mode=null;message('Movement undone.');save();update();}};
document.querySelectorAll('[data-rotate]').forEach(b=>b.onclick=()=>{const u=unit(s,selected),delta=Number(b.dataset.rotate),previous=u?.face;if(canPlay()&&!mode&&u&&orient(s,selected,(u.face+delta+4)%4)){observe('orient',{hero:selected,from:previous,to:u.face});save();update();if(!flat&&!reducedMotion()){const turn=unitMeshes.get(u.id)?.userData.turn;if(turn){const start=-previous*Math.PI/2,end=start-delta*Math.PI/2;effectTween(180,t=>{turn.rotation.y=start+(end-start)*(1-(1-t)**3);});}}}});
$('overview').onclick=()=>{overview=!overview;camera.position.set(overview?0:8,overview?15:10,overview?.1:11);control.update();$('overview').classList.toggle('active',overview);};$('recenter').onclick=recenter;
$('end').onclick=async()=>{if(!canPlay()||!beginEnemy(s))return;accomplishments.boundary();observe('end-phase',{board:recorder.active?boardSummary(s):null});busy=true;mode=null;save();update();const run=++epoch;
 while(s.phase==='enemy'&&!s.outcome&&run===epoch){if(provider&&(!placed||latest?.tracking!=='tracking'||alignment)){await new Promise(r=>setTimeout(r,120));continue;}
  const before=structuredClone(s),last=s.events.at(-1);enemyAction(s);const events=s.events.slice(last?s.events.indexOf(last)+1:0),result=events.map(e=>e.message).join(' · ')||'Enemy turn';const earned=accomplishments.outcome(s);if(earned.length)observe('accomplishment',{earned});observe('enemy-step',{before:recorder.active?boardSummary(before):null,after:recorder.active?boardSummary(s):null,events});message(result);const moment=combatMoment(before,s,events);feedback(result+(earned.length?' · '+earned.map(e=>e.label).join(' · '):''),moment);save();update();const cues=combatCues(before,s,events);animateCombat(cues,moment);audio.play(soundPlan(cues,events,moment));await new Promise(r=>setTimeout(r,matchMedia('(prefers-reduced-motion: reduce)').matches?100:470));}
 if(run!==epoch)return;busy=false;save();update();};
function reset(name='main') {clearTimeout(introTimer);const intro=$('encounter-intro');if(intro)intro.hidden=true;accomplishments.reset();observe('reset',{next:name});attemptSerial++;epoch++;busy=false;scenario=name;threatsOn=false;const lab=labConfig(name),lesson=LESSONS.find(l=>l.id===name);s=lesson?lessonState(name):lab?labState(lab.map,lab.build):name==='main'?fresh():fixture(name);$('combat-feedback').classList.remove('show');selected=alive(s).find(u=>u.team==='player')?.id??'v';mode=null;inspection=null;save();update();message(lesson?lesson.brief:lab?LAB_MAPS[lab.map].brief:BUILD_FIXTURES[name.slice(6)]??(s.objective?objectiveStatus(s).brief:''));}
$('retry').onclick=()=>{if(scenario==='expedition'){showExpedition();return;}if(!provider||placed&&latest?.tracking==='tracking'&&!alignment){const lesson=LESSONS.findIndex(l=>l.id===scenario);if(lesson>=0&&s.outcome==='victory'){if(LESSONS[lesson+1])reset(LESSONS[lesson+1].id);else lessonMenu();}else reset(scenario);}};$('restart').onclick=()=>openDialog('Restart encounter',container=>{const p=document.createElement('p');p.textContent=scenario==='main'&&(s.encounter??'legacy')==='legacy'?'Start the new Ridge Crossing encounter? Your previous checkpoint will be replaced. The original encounter remains available in Test scenarios.':'Restart this encounter? Current encounter progress will be replaced.';container.append(p);addButton(container,'Restart',()=>{dialog.close();reset(scenario);});});
function addButton(c,text,fn){const b=document.createElement('button');b.textContent=text;b.onclick=fn;c.append(b);}
function openDialog(title,build){dialog.dataset.screen=title==='Expedition'?(expedition?.status??'start'):'general';pendingTarget=null;clearPreview();$('dialog-title').textContent=title;const c=$('dialog-content');c.replaceChildren();build(c);if(!dialog.open)dialog.showModal();}
$('close').onclick=()=>dialog.close();dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
$('tactical-brief').onclick=showTacticalBrief;
$('help').onclick=()=>openDialog('How to play',c=>{c.innerHTML='<p>Follow the encounter objective shown above the board. Gold markers identify objective tiles. Terrain can open a firing lane or create a drop for a shove. Each adventurer has two action points per round. Switch between them freely before ending your phase.</p><p>Choose an action, then select a highlighted tile or character. Mouse clicks act immediately after hover preview. Blue shows movement, amber shows attacks, purple shows terrain changes, and green shows guard targets. Gold rings mark secondary effects in a preview. A shield blocks two points of frontal direct damage. Shoves ignore shields, and collisions or falls cause damage.</p><p>Raise or lower terrain to change movement and firing lines. Move normally across one elevation step; the Ranger can Reposition across two. Inspect an enemy or tile without an active action. Hover or focus a target to preview its immediate result; attack targets show damage to the targeted unit in 2D. Tap a target on touch or AR to preview, then Confirm action. Inspect an enemy to see its potential attack reach. The Threats button predicts the enemy phase from the current board and shows expected damage. Red rings mark predicted damage recipients; the forecast changes when you act. Use the tactical brief below the objective for optional encounter guidance.</p><p>Gate Watch: keep enemies off the gate. Twin Stones: occupy a gold tile and prevent enemy occupation at the end of the enemy phase. Courier Crossing: get the Geomancer onto the exit alive. Last Light: survive the required enemy phases.</p><p>Left-drag to orbit, right-drag to pan, pinch or scroll to zoom. Overview provides a top-down tactical view. Build Lab lets you compare four squad loadouts on identical boards. S denotes a Sentinel (holds position); K denotes a Skirmisher (withdraws when pressured). Inspect them for their behavior. Expedition battles carry health and casualties forward, and rewards change only the current expedition. N, E, S and W are marked around the board. Facing arrows use those same world directions, even when you orbit. Sound can be muted independently of the view mode.</p>';addButton(c,'Play training lessons',lessonMenu);});
$('log-toggle').onclick=()=>openDialog('Combat log',c=>{for(const e of [...s.events].reverse()){const p=document.createElement('p');p.textContent=e.message;c.append(p);}if(!s.events.length)c.textContent='No actions yet.';const heading=document.createElement('h3');heading.textContent='Battle statistics';c.append(heading);const dl=document.createElement('dl');dl.className='battle-stats';for(const [key,label] of [['actions','Actions'],['moves','Moves'],['terrain','Terrain changes'],['shoves','Shoves'],['fallDamage','Fall damage'],['damage','Total damage']]){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=s.stats[key];dl.append(dt,dd);}c.append(dl);});
function restoreMain(){accomplishments.reset();attemptSerial++;dialog.close();try{const raw=JSON.parse(localStorage.getItem(SAVE_KEY));if(validSave(raw)){epoch++;busy=false;s=raw;scenario='main';threatsOn=false;mode=null;inspection=null;selected='v';resumeObservedEnemy();observe('restored',{board:recorder.active?boardSummary(s):null});save();message('Saved encounter restored.');update();return;}}catch{}reset();}
function resumeObservedEnemy(){while(s.phase==='enemy'&&!s.outcome){const before=recorder.active?boardSummary(s):null;enemyAction(s);if(recorder.active)observe('enemy-resumed',{before,after:boardSummary(s)});}}
let introTimer;
function announceEncounter(){const n=$('encounter-intro'),r=expedition;clearTimeout(introTimer);if(!n)return;n.replaceChildren();const title=document.createElement('strong'),sub=document.createElement('span'),goal=document.createElement('span');title.textContent=ENCOUNTERS[r.node].name;sub.textContent=(r.catalog>=5?'Act '+(Math.floor(r.stage/4)+1)+' · ':'')+'Battle '+(r.stage+1)+' of '+expeditionLength(r);goal.textContent=ENCOUNTERS[r.node].goal;n.append(uiIcon(encounterIcon(r.node,r.catalog>=5&&isBossStage(r.stage))),sub,title,goal);n.hidden=false;n.classList.remove('announce');void n.offsetWidth;n.classList.add('announce');introTimer=setTimeout(()=>n.hidden=true,1800);audio.play([{id:'arrival',at:0}]);}
function activateExpedition(){
 accomplishments.reset();attemptSerial++;epoch++;busy=false;scenario='expedition';threatsOn=false;s=expedition.battle;if(expedition.status==='battle')resumeObservedEnemy();selected='v';mode=null;inspection=null;
 $('combat-feedback').classList.remove('show');message(s.objective?objectiveStatus(s).brief:'Defeat the enemy squad. Health carries to the next battle.');
 observe('encounter-open',{board:recorder.active?boardSummary(s):null,status:expedition.status});save();update();if(expedition.status==='battle'&&s.stats.actions===0&&s.round===1)announceEncounter();
}
function startExpedition(){
 const begin=job=>{if(expedition&&!['victory','defeat'].includes(expedition.status))observe('expedition-abandon',{seed:expedition.seed,stage:expedition.stage,status:expedition.status},{scenario:'expedition',node:expedition.node,seed:expedition.seed,stage:expedition.stage,catalog:expedition.catalog});expedition=newExpedition(crypto.getRandomValues(new Uint32Array(1))[0],CURRENT_CATALOG,job);observe('expedition-start',{job},{scenario:'expedition',node:expedition.node,seed:expedition.seed,stage:0,catalog:expedition.catalog});dialog.close();activateExpedition();};
 const jobs=startingJobs(profile);if(!jobs.length){begin(null);return;}
 openDialog('Starting specialization',c=>{expeditionChoice(c,'Unmodified squad','Earn every specialization during the expedition.',()=>begin(null));for(const job of jobs)expeditionChoice(c,MODIFIERS[job].name,MODIFIERS[job].description,()=>begin(job));});
}
function showAccomplishments(){openDialog('Tactical accomplishments',c=>{
 const p=document.createElement('p');p.textContent='Optional accomplishments observed in the current loaded encounter. These do not affect mastery unlocks or rewards. They reset when the encounter is loaded again.';c.append(p);
 const node=scenario==='expedition'?expedition.node:s.encounter==='ridge-crossing'?'ridge':s.encounter;
 const evidence=encounterAccomplishments(node,accomplishments.list());
 const heading=document.createElement('h3');heading.textContent='Observed accomplishments';c.append(heading);
 for(const item of evidence.observed){const row=document.createElement('p');row.textContent=item.label;c.append(row);}
 if(!evidence.observed.length){const row=document.createElement('p');row.textContent='No tactical accomplishments recorded yet.';c.append(row);}
 if(evidence.opportunities.length){const title=document.createElement('h3');title.textContent='Other tactical opportunities';c.append(title);const note=document.createElement('p');note.textContent='Optional ideas, not requirements for victory or mastery.';c.append(note);for(const item of evidence.opportunities){const row=document.createElement('p');row.textContent=item.label;c.append(row);}}
 addButton(c,'Back to expedition',showExpedition);
 });}
function showPlaytest(){openDialog('Playtest recorder',c=>{
 const p=document.createElement('p');p.textContent='Optional local recording. Captures gameplay decisions and board snapshots in this tab only. Nothing is uploaded; export before closing or reloading the tab.';c.append(p);
 const report=recorder.report(),status=document.createElement('p');status.textContent=(report.active?'Recording':'Stopped')+' · '+report.events.length+'/'+report.limit+' observations · '+report.dropped+' dropped';c.append(status);
 addButton(c,report.active?'Stop recording':'Start recording',()=>{if(recorder.active)recorder.stop();else{recorder.start();observe('session-start',{board:boardSummary(s)});}showPlaytest();});
 addButton(c,'Session summary',showPlaytestSummary);
 addButton(c,'Export JSON',()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(recorder.report(),null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='tactical-playtest.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
 addButton(c,'Clear recording',()=>openDialog('Clear playtest recording?',d=>{addButton(d,'Clear and stop',()=>{recorder.clear();recordedOutcomeBoard=null;showPlaytest();});addButton(d,'Keep recording',showPlaytest);}));
 addButton(c,'Back to expedition',showExpedition);
 });}
function showPlaytestSummary(){openDialog('Playtest session summary',c=>{
 const report=analyzeRecording(recorder.report()),t=report.totals;
 const note=document.createElement('p');note.textContent='Observed behavior only. Action counts include subsequently undone moves; terrain followed by an allied attack is a sequence, not proof of benefit.'+(report.partial?' Some observations were dropped; counts are incomplete.':'');c.append(note);
 const dl=document.createElement('dl');dl.className='battle-stats';
 for(const [label,value] of [['Actions',t.actions],['Hero switches',t.switches],['Terrain actions',t.terrain],['Terrain followed by allied attack',t.terrainThenAttack],['Shoves',t.shoves],['Invalid attempts',t.invalid],['Undos',t.undo],['Threat forecast enabled',t.forecast],['Inspections',t.inspection],['Unused AP at end phase',t.unusedAP],['Reward selections',t.rewards],['Victories',t.victories],['Defeats',t.defeats]]){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=value;dl.append(dt,dd);}c.append(dl);
 for(const e of report.encounters){const p=document.createElement('p');p.textContent=(ENCOUNTERS[e.node]?.name??e.node??'Unknown encounter')+' · '+e.actions+' actions · '+e.terrain+' terrain · '+e.invalid+' invalid · '+(e.outcome??'No recorded outcome');c.append(p);}
 addButton(c,'Back to recorder',showPlaytest);
 });}
function showJournal(){syncProfile();openDialog('Expedition journal',c=>{const stats=profileStats(profile),summary=document.createElement('p');summary.textContent=stats.runs+' expeditions · '+stats.wins+' completed · '+stats.battles+' battles won';c.append(summary);for(const [id,u] of Object.entries(UNLOCKS)){const item=document.createElement('p');item.className='journal-unlock';item.textContent=(profile.unlocks.includes(id)?'Unlocked · ':'Locked · ')+u.name+' — '+u.description;c.append(item);}for(const [id,e] of Object.entries(profile.encounters)){const item=document.createElement('p');item.textContent=(ENCOUNTERS[id]?.name??id)+': '+e.wins+' wins, '+e.losses+' losses'+(e.bestRounds===null?'':' · Best '+e.bestRounds+' rounds');c.append(item);}addButton(c,'Back to expedition',showExpedition);});}
function uiIcon(id,cls='ui-icon'){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('class',cls);svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');const use=document.createElementNS('http://www.w3.org/2000/svg','use');use.setAttribute('href','./icons.svg?v=tactical-31#'+id);svg.append(use);return svg;
}
function objectiveIcon(goal=''){const text=goal.toLowerCase();return /escort|courier/.test(text)?'steps':/survive|rounds/.test(text)?'hourglass':/capture|occupy|reach/.test(text)?'flag':/protect|defend|hold/.test(text)?'shield':'sword';}
function encounterIcon(id,boss=false){return boss?'crown':objectiveIcon(ENCOUNTERS[id]?.goal);}
function rewardIcon(id,mod){return ({edge:'sword',sight:'bow',reach:'layers',aftershock:'quake',ricochet:'ricochet',fault:'quake',pursuit:'bolt',highground:'mountain',tremor:'quake',shieldmaster:'shield',commander:'flag',windwalker:'wing',mirecraft:'mud',deepcut:'layers',liferune:'heal',whirlwind:'whirl',marksmanmaster:'target',worldshape:'mountain',guardian:'shield',berserker:'sword',warlord:'hammer',sniper:'target',scout:'steps',trapper:'mud',earthshaper:'layers',elementalist:'quake',runesmith:'rune',aegis:'sword',frenzy:'bolt',hammer:'hammer',deadeye:'mountain',trailblazer:'steps',snare:'bow',tectonic:'quake',upheaval:'mountain',ward:'rune',stance:'shield',march:'steps',stonepath:'steps',closeaim:'target'})[id]??({v:'sword',r:'bow',g:'crystal'})[mod.unit]??'gem';}
function healthCard(u,hp,projected=null,job=null){
 const card=document.createElement('div');card.className='exp-hero';card.dataset.hero=u.id;
 const name=document.createElement('strong');name.textContent=CLASSES[u.kind].name;
 const values=document.createElement('span');values.className='exp-hp';const max=CLASSES[u.kind].hp;values.textContent=hp+'/'+max+' HP'+(hp===0?' · Fallen':'')+(projected!==null?' → '+projected+' HP':'');
 const track=document.createElement('div');track.className='exp-health-track';track.setAttribute('aria-hidden','true');const future=document.createElement('i'),current=document.createElement('i');future.className='projected-health';future.style.width=(100*(projected??hp)/max)+'%';current.className='current-health';current.style.width=(100*hp/max)+'%';track.append(future,current);
 card.append(portraitFor(u),name,values,track);if(job){const spec=document.createElement('small');spec.textContent=MODIFIERS[job].name;card.append(spec);}return card;
}
function expeditionProgress(r){
 const root=document.createElement('div');root.className='exp-progress';root.setAttribute('aria-label','Expedition progress');
 const length=expeditionLength(r),groupSize=r.catalog>=5?4:length;
 for(let start=0;start<length;start+=groupSize){const group=document.createElement('section'),label=document.createElement('span'),steps=document.createElement('div');group.className='exp-act';label.textContent=r.catalog>=5?'Act '+(Math.floor(start/4)+1):'Expedition';steps.className='exp-steps';for(let stage=start;stage<Math.min(length,start+groupSize);stage++){const history=r.history[stage],current=stage===r.stage&&!history,available=r.status==='route'&&stage===r.stage+1,state=history?(history.outcome==='victory'?'cleared':'failed'):current?'current':available?'available':'future';const chip=document.createElement('span');chip.className='exp-step';chip.dataset.state=state;chip.title='Battle '+(stage+1)+' · '+state;chip.setAttribute('aria-label',chip.title);chip.append(uiIcon(history?(history.outcome==='victory'?'check':'cross'):r.catalog>=5&&isBossStage(stage)?'crown':current||available?'flag':'lock'));steps.append(chip);}group.append(label,steps);root.append(group);}return root;
}
function expeditionChoice(c,label,detail,fn,data={}){
 const b=document.createElement('button');b.className='mission-choice';
 const title=document.createElement('strong');title.textContent=label;
 const emblem=document.createElement('div');emblem.className='choice-emblem';
 const reward=data.reward,mod=MODIFIERS[reward];let symbol=data.route?encounterIcon(data.route,expedition?.catalog>=5&&isBossStage(expedition.stage+1)):reward==='recover'?'heart':reward==='skip'?'arrow':mod?rewardIcon(reward,mod):data.onboarding?'book':data.expeditionStart||data.expeditionResume?'flag':'gem';
 emblem.append(uiIcon(symbol));if(reward){emblem.dataset.hero=mod?.unit??'squad';if(mod){const jewel=document.createElement('small');jewel.textContent=rarityOf(reward);emblem.append(jewel);}}const copy=document.createElement('div');copy.className='choice-copy';copy.append(title);b.append(emblem,copy);
 if(Array.isArray(detail)){for(const line of detail){const text=document.createElement('span');text.className='reward-line reward-'+line.kind;text.textContent=line.text;const icon=({change:'bolt',synergy:'spark',warning:'cross',requirement:'lock'})[line.kind];if(icon)text.prepend(uiIcon(icon));copy.append(text);}}
 else{const text=document.createElement('span');text.textContent=detail;copy.append(text);}
 Object.assign(b.dataset,data);b.onclick=fn;c.append(b);
}
function appendBuild(c,r){
 const section=document.createElement('details');section.className='expedition-build';const summary=document.createElement('summary');summary.textContent='Squad build · '+r.modifiers.length+' upgrades';section.append(summary);
 for(const id of ['v','r','g']){
  const u=unit(r.battle,id),hp=r.status==='battle'?u.hp:r.hp[id],job=equippedJob(r,id),panel=document.createElement('section');panel.className='build-hero';
  const title=document.createElement('strong');title.textContent=CLASSES[u.kind].name+' · '+(job?MODIFIERS[job].name:'No specialization')+' · '+hp+'/'+CLASSES[u.kind].hp+' HP';panel.append(title);
  const mods=r.modifiers.filter(m=>MODIFIERS[m].unit===id);if(!mods.length){const empty=document.createElement('p');empty.textContent='No upgrades acquired.';panel.append(empty);}
  for(const m of mods){const item=document.createElement('div');item.className='build-upgrade';item.dataset.rarity=rarityOf(m);const label=document.createElement('strong'),detail=document.createElement('span');label.textContent=MODIFIERS[m].name+' · '+rarityOf(m);detail.textContent=MODIFIERS[m].description;item.append(label,detail);panel.append(item);}
  const state={...r.battle,modifiers:r.modifiers,units:r.battle.units.map(x=>x.id===id?{...x,hp:Math.max(1,hp)}:x)};
  const actions=document.createElement('p');actions.textContent='Abilities: '+unitActions(state,id).map(a=>{const spec=actionSpec(state,id,a);return spec.name+' ('+spec.cost+' AP, range '+spec.range+')';}).join(' · ');panel.append(actions);section.append(panel);
 }
 c.append(section);
}
function rewardBuildDetail(r,id){
 const m=MODIFIERS[id];if(!m)return '';const job=equippedJob(r,m.unit),owned=r.modifiers.filter(k=>MODIFIERS[k].unit===m.unit);
 const before={...r.battle,modifiers:r.modifiers},after={...before,modifiers:[...r.modifiers,id]},a=unitActions(before,m.unit),b=unitActions(after,m.unit);
 const changes=[];for(const action of b){const next=actionSpec(after,m.unit,action);if(!a.includes(action)){changes.push('Unlocks '+next.name+' ('+next.cost+' AP)');continue;}const old=actionSpec(before,m.unit,action);for(const field of ['damage','range','cost'])if(next[field]!==old[field])changes.push(next.name+' '+field+' '+old[field]+' → '+next[field]);}
 const context=rewardContext(id,r.modifiers);
 const lines=[{kind:'hero',text:CLASSES[unit(r.battle,m.unit).kind].name+(job?' · '+MODIFIERS[job].name:'')},{kind:'effect',text:m.description}];
 if(changes.length)lines.push({kind:'change',text:changes.join(' · ')});
 if(context.useCase)lines.push({kind:'use',text:context.useCase});
 if(context.fullyShared)lines.push({kind:'warning',text:'Already covered: no new immediate effect.'});
 for(const o of context.overlap)lines.push({kind:'warning',text:'Shared with '+o.with.map(k=>MODIFIERS[k].name).join(', ')+': '+o.effect});
 for(const note of context.synergy)lines.push({kind:'synergy',text:note});
 if(m.requires)lines.push({kind:'requirement',text:'Requires '+MODIFIERS[m.requires].name});
 if(m.job){const branches=Object.entries(MODIFIERS).filter(([k,v])=>v.requires===id).map(([k,v])=>v.name+' ('+rarityOf(k)+')');if(branches.length)lines.push({kind:'change',text:'Opens specialization rewards: '+branches.join(' · ')});}
 return lines;
}
function appendExpeditionTools(c){const tools=document.createElement('div');tools.className='expedition-tools';addButton(tools,'Progression journal',showJournal);addButton(tools,'Playtest recorder',showPlaytest);addButton(tools,'Tactical accomplishments',showAccomplishments);c.append(tools);}
function expeditionHelp(c,catalog=CURRENT_CATALOG){
 const details=document.createElement('details');details.className='expedition-help';
 const summary=document.createElement('summary');summary.textContent='How an expedition works';details.append(summary);
 for(const text of ['Fight: each living hero has two action points per round. Switch heroes freely before ending the phase.','Choose: when rewards are offered, take an upgrade, recover health or skip. Your choices carry forward.',catalog>=5?'Advance: choose the next battlefield. Each act ends with a boss. Losing an encounter ends the expedition.':'Advance: choose the next available battlefield. Losing an encounter ends the expedition.',catalog>=10?'Recovery: surviving heroes regain up to 3 HP between battles. After a nonfinal act boss, survivors return to full health and fallen heroes return at half health.':'Recovery: health and casualties persist between battles. Use available recovery rewards to heal living heroes.']){
  const p=document.createElement('p');p.textContent=text;details.append(p);
 }c.append(details);
}
function showExpedition(){
 openDialog('Expedition',c=>{
  if(!expedition){const intro=document.createElement('p');intro.textContent='Lead three heroes through twelve battles across three acts. Build your squad one reward at a time.';c.append(intro);expeditionChoice(c,'Start expedition','Begin Ridge Crossing with a full squad.',startExpedition,{expeditionStart:'true'});expeditionChoice(c,'Learn the basics','Three short practice battles. No campaign progress is at risk.',lessonMenu,{onboarding:'true'});expeditionHelp(c);appendExpeditionTools(c);return;}
  const r=expedition,heading=document.createElement('p');heading.className='run-summary';
  heading.textContent=r.status==='victory'?'Expedition complete':r.status==='defeat'?'Expedition lost':(r.catalog>=5?'Act '+(Math.floor(r.stage/4)+1)+' · ':'')+'Battle '+(r.stage+1)+' of '+expeditionLength(r);c.append(heading,expeditionProgress(r));
  const health=document.createElement('div');health.className='run-health';
  for(const id of ['v','r','g']){
   const u=unit(r.battle,id),hp=r.status==='battle'?u.hp:r.hp[id],projected=r.status==='reward'&&r.catalog>=10&&r.stage<expeditionLength(r)-1?recoveryPreview(r)[id]:null;health.append(healthCard(u,hp,projected,equippedJob(r,id)));
  }c.append(health);
  const buildDetails=document.createElement('details');buildDetails.className='expedition-help';const buildTitle=document.createElement('summary');buildTitle.textContent='Inspect squad build';buildDetails.append(buildTitle);appendBuild(buildDetails,r);c.append(buildDetails);
  const map=document.createElement('div');map.className='run-map branching-map';
  const node=(id,stageIndex)=>{const h=r.history[stageIndex],item=document.createElement('div');item.className='run-node '+(r.catalog>=5&&isBossStage(stageIndex)?'boss-node ':'')+(h?.node===id?(h.outcome==='victory'?'cleared':'failed'):r.stage===stageIndex&&r.node===id?'current':h?'bypassed':'future');const name=document.createElement('strong'),detail=document.createElement('span');name.textContent=ENCOUNTERS[id].name;item.title=encounterGuidance(id)?.focus??ENCOUNTERS[id].goal;detail.textContent=h?.node===id?h.outcome==='victory'?'Cleared · '+h.round+' rounds':'Failed':r.stage===stageIndex&&r.node===id?'Current encounter':ENCOUNTERS[id].goal;const badge=document.createElement('div');badge.className='route-medallion';badge.append(uiIcon(encounterIcon(id,r.catalog>=5&&isBossStage(stageIndex))));if(h?.node===id)badge.append(uiIcon(h.outcome==='victory'?'check':'cross','route-status'));item.append(badge,name,detail);return item;};
  map.append(node('ridge',0));
  for(let i=1;i<expeditionLength(r)-1;i++){
   if(r.catalog>=5&&i%4===0){const act=document.createElement('strong');act.className='act-heading';act.textContent='Act '+(Math.floor(i/4)+1);map.append(act);}
   const branches=document.createElement('div');branches.className='run-branches'+(r.catalog>=5&&isBossStage(i)?' boss-row':'');
   const chosen=r.history[i]?.node??(r.stage===i?r.node:null);
   const actualOffer=r.status==='route'&&i===r.stage+1;const knownBoss=r.catalog>=5&&isBossStage(i);const routes=chosen?[chosen]:actualOffer?routeOptions(r):knownBoss?[bossNode(r,i)]:[];
   for(const id of routes){const item=node(id,i);if(actualOffer)item.classList.add('available');branches.append(item);}if(!routes.length){const unknown=document.createElement('div');unknown.className='run-node future unknown-route';unknown.append(uiIcon('lock'));const label=document.createElement('strong');label.textContent='Uncharted route';unknown.append(label);branches.append(unknown);}map.append(branches);
  }
  map.append(node(r.catalog>=5?bossNode(r,expeditionLength(r)-1):r.catalog===4?'summit':'elite',expeditionLength(r)-1));const routeDetails=document.createElement('details');routeDetails.className='expedition-route';const routeSummary=document.createElement('summary');routeSummary.textContent='Expedition route · '+r.history.length+' resolved';routeDetails.append(routeSummary,map);if(r.status==='route')routeDetails.open=true;c.append(routeDetails);
  if(r.status==='victory'||r.status==='defeat'){
   if(r.status==='victory'){const milestone=document.createElement('h3');milestone.className='act-milestone';milestone.textContent='Expedition complete · All acts cleared';c.append(milestone);}
   const p=document.createElement('p');p.textContent=r.reason;c.append(p);
   const cleared=r.history.filter(h=>h.outcome==='victory'),mastered=cleared.filter(h=>h.mastery),last=r.history.at(-1);
   const report=document.createElement('section');report.className='expedition-report';
   for(const [label,value] of [['Encounters cleared',cleared.length+'/'+expeditionLength(r)],['Mastery clears',String(mastered.length)],['Rounds played',String(r.history.reduce((n,h)=>n+h.round,0))],['Final battle survivors',last?Object.values(last.hp).filter(h=>h>0).length+'/3':'0/3']]){
    const item=document.createElement('div'),v=document.createElement('strong'),l=document.createElement('span');v.textContent=value;l.textContent=label;item.append(v,l);report.append(item);
   }c.append(report);
   expeditionChoice(c,'New expedition','Start another run with full health and new reward and route choices.',startExpedition,{expeditionStart:'true'});
  }else if(r.status==='battle'){
   expeditionChoice(c,scenario==='expedition'?'Return to battle':'Resume expedition',ENCOUNTERS[r.node].goal,()=>{dialog.close();if(scenario!=='expedition')activateExpedition();},{expeditionResume:'true'});
  }else if(r.status==='reward'){
   if(r.catalog>=10&&isBossStage(r.stage)){const milestone=document.createElement('h3');milestone.className='act-milestone';milestone.textContent=r.stage===expeditionLength(r)-1?'Final boss defeated · Expedition secured':'Act '+(Math.floor(r.stage/4)+1)+' cleared · Squad reassembly';c.append(milestone);}
   if(r.catalog>=5&&r.stage===3){const recap=document.createElement('p');recap.className='act-recap';const cleared=r.history.slice(0,4);recap.textContent='First act complete: '+cleared.filter(h=>h.outcome==='victory').length+'/4 battles won · '+cleared.reduce((n,h)=>n+h.round,0)+' rounds. Your chosen upgrades carry into Act II.';c.append(recap);}
   const p=document.createElement('p');p.textContent=r.catalog>=10&&r.stage<expeditionLength(r)-1?(isBossStage(r.stage)?'Act cleared! After your reward, survivors return to full health and fallen heroes return at half health.':'Choose one reward. Every surviving hero also recovers up to 3 HP before the next encounter.'):'Choose one reward. Recovery restores up to '+(r.catalog>=4&&r.node==='survive'?7:5)+' HP to each living hero.';c.append(p);
   if(r.catalog>=10&&r.stage<expeditionLength(r)-1){const hp=recoveryPreview(r),summary=document.createElement('p');summary.className='recovery-summary';summary.textContent='After automatic recovery: '+['v','r','g'].map(i=>CLASSES[unit(r.battle,i).kind].name+' '+r.hp[i]+' → '+hp[i]+' HP').join(' · ');c.append(summary);}
   const finalReward=r.stage===expeditionLength(r)-1;
   if(finalReward){const note=document.createElement('p');note.className='recovery-summary';note.textContent='Your expedition is won. Final rewards are recorded in the completed build; there are no further battles in this run.';c.append(note);}
   const visibleRewards=rewardOptions(r).filter(id=>id!=='recover'||r.catalog<10||Object.values(recoveryPreview(r,'recover')).some((hp,i)=>hp>Object.values(recoveryPreview(r,'skip'))[i]));
   for(const id of visibleRewards){
    const detail=id==='recover'?(r.catalog>=10?'Additional recovery: '+(Object.values(recoveryPreview(r,'recover')).reduce((a,b)=>a+b,0)-Object.values(recoveryPreview(r,'skip')).reduce((a,b)=>a+b,0))+' HP beyond automatic recovery.'+(isBossStage(r.stage)&&r.stage<expeditionLength(r)-1?' Squad reassembly already restores surviving heroes to full health.':''):'Restore '+recoveryValue(r)+' total HP to the squad.'):id==='skip'?'Continue without a reward.':rewardBuildDetail(r,id);
    expeditionChoice(c,id==='recover'?'Recover':id==='skip'?'Skip reward':MODIFIERS[id].name+' · '+rarityOf(id).toUpperCase(),detail,()=>{const reassembly=r.catalog>=10&&isBossStage(r.stage)&&r.stage<expeditionLength(r)-1;const beforeHP={...r.hp};const offers=rewardOptions(r);if(!chooseReward(r,id))return;observe('reward',{offers,choice:id,hp:{...r.hp},modifiers:[...r.modifiers]},{scenario:'expedition',node:r.node,stage:r.stage,seed:r.seed,catalog:r.catalog});persistExpedition();showExpedition();if(id!=='skip'){const acquired=document.createElement('div');acquired.className='reward-acquired';acquired.append(uiIcon(id==='recover'?'heart':rewardIcon(id,MODIFIERS[id])),document.createTextNode(id==='recover'?'Squad recovered':MODIFIERS[id].name+' acquired'));$('dialog-content').prepend(acquired);audio.play([{id:'reward',at:0}]);}if(reassembly){const summary=document.createElement('p');summary.className='act-milestone';summary.textContent='Squad reassembled · '+['v','r','g'].map(i=>CLASSES[unit(r.battle,i).kind].name+' '+beforeHP[i]+' → '+r.hp[i]+' HP').join(' · ');$('dialog-content').prepend(summary);audio.play([{id:'reassembly',at:0}]);}},{reward:id,rarity:MODIFIERS[id]?rarityOf(id):'none'});
   }
  }else{
   const p=document.createElement('p');p.textContent=r.stage===expeditionLength(r)-2?'Final test: bring your remaining squad and upgrades to the final battle.':'Choose a battlefield that suits your surviving squad and build.';c.append(p);
   for(const id of routeOptions(r))expeditionChoice(c,ENCOUNTERS[id].name,ENCOUNTERS[id].goal+(encounterGuidance(id)?' · Tactical focus: '+encounterGuidance(id).focus:'')+(ENCOUNTERS[id].brief?' · '+ENCOUNTERS[id].brief:'')+(r.catalog>=4&&ROUTE_REWARDS[id]?' · Favored reward: '+MODIFIERS[ROUTE_REWARDS[id]].name:'')+(r.catalog>=4&&id==='survive'?' · Recovery up to 7 HP.':''),()=>{const options=routeOptions(r),from=r.node,stage=r.stage;if(!enterNode(r,id))return;observe('route',{options,choice:id},{scenario:'expedition',node:from,stage,seed:r.seed,catalog:r.catalog});dialog.close();activateExpedition();},{route:id});
  }
  expeditionHelp(c,r.catalog);appendExpeditionTools(c);
  if(r.status!=='victory'&&r.status!=='defeat')addButton(c,'Abandon and start new expedition',()=>openDialog('Abandon expedition?',d=>{const p=document.createElement('p');p.textContent='Your current expedition will be replaced. Your practice checkpoint will not change.';d.append(p);addButton(d,'Confirm new expedition',startExpedition);addButton(d,'Keep current expedition',showExpedition);}));
  if(scenario==='expedition')addButton(c,'Return to saved practice battle',restoreMain);
 });
}
$('expedition').onclick=showExpedition;
function lessonMenu(){openDialog('Training lessons',c=>{const p=document.createElement('p');p.textContent='Three short practice battles teach the squad’s core interactions. No saved progress is replaced.';c.append(p);for(const l of LESSONS){const b=document.createElement('button');b.className='mission-choice';b.dataset.lesson=l.id;const title=document.createElement('strong'),detail=document.createElement('span');title.textContent=l.name;detail.textContent=l.brief;b.append(title,detail);b.onclick=()=>{dialog.close();reset(l.id);};c.append(b);}addButton(c,'Return to saved encounter',restoreMain);});}
function labMenu(map=null){
 openDialog(map?LAB_MAPS[map].name:'Build Lab',c=>{
  const note=document.createElement('p');note.textContent=map?LAB_MAPS[map].brief+' Choose a loadout; enemy positions, HP and terrain are identical.':'Compare four loadouts on the same battlefield. These are isolated practice battles and never change an expedition or saved encounter.';c.append(note);
  const choices=map?LAB_BUILDS:LAB_MAPS;
  for(const [id,item] of Object.entries(choices)){
   const b=document.createElement('button');b.className='mission-choice';b.dataset[map?'labBuild':'labMap']=id;
   const title=document.createElement('strong');title.textContent=item.name;
   const detail=document.createElement('span');detail.textContent=item.brief;
   b.append(title,detail);b.onclick=()=>{if(map){dialog.close();reset('lab-'+map+'-'+id);}else labMenu(id);};c.append(b);
  }
  addButton(c,map?'Choose another battlefield':'Back to encounters',()=>map?labMenu():$('encounters').click());
  addButton(c,'Return to saved encounter',restoreMain);
 });
}
$('encounters').onclick=()=>openDialog('Training grounds',c=>{
 const note=document.createElement('p');note.textContent='Choose a practice encounter. These missions do not overwrite your saved Ridge Crossing battle.';c.append(note);
 addButton(c,'Return to saved encounter',restoreMain);
 addButton(c,'Training lessons',lessonMenu);
 addButton(c,'Tactical counterplay practice',()=>openDialog('Tactical counterplay practice',d=>{for(const id of ['oraclecounter','gatehold','stonecombo'])addButton(d,BUILD_FIXTURES[id],()=>{dialog.close();reset('build-'+id);});addButton(d,'Back to encounters',()=>$('encounters').click());}));
 addButton(c,'Legendary ability practice',()=>openDialog('Legendary ability practice',d=>{for(const id of ['shieldmaster','commander','windwalker','mirecraft','deepcut','liferune','whirlwind','marksmanmaster','worldshape'])addButton(d,BUILD_FIXTURES[id],()=>{dialog.close();reset('build-'+id);});addButton(d,'Back to encounters',()=>$('encounters').click());}));
 addButton(c,'Build Lab · Compare squad loadouts',()=>labMenu(labConfig(s.encounter)?.map??null));
 for(const [id,m] of Object.entries({...MISSIONS,...SKIRMISHES})){
  const b=document.createElement('button');b.className='mission-choice';b.dataset.mission=id;
  const title=document.createElement('strong');title.textContent=m.name+' · '+m.goal;
  const detail=document.createElement('span');detail.textContent=m.brief;b.append(title,detail);b.onclick=()=>{dialog.close();reset(id);};c.append(b);
 }
});
$('debug-toggle').onclick=()=>openDialog('Developer scenarios',c=>{for(const [n,t] of [['ledge','Ledge · Shove the adjacent enemy east'],['sight','Line of sight · Obstruction'],['terrain','Terrain · Raise or lower a firing position'],['ridge','Squad synergy · Open a blocked firing lane'],['collision','Displacement · Push into an occupied tile'],['crossfire','Crossfire · Three-enemy challenge'],['legacy','Original encounter · Prototype 02']])addButton(c,t,()=>{dialog.close();reset(n);});for(const [id,title] of Object.entries(BUILD_FIXTURES))addButton(c,title,()=>{dialog.close();reset('build-'+id);});addButton(c,'Return to saved encounter',restoreMain);});
let nativeOK=false;if(renderer)nativeSupported().then(ok=>nativeOK=ok).catch(()=>{});
$('ar').onclick=()=>{if(provider){void stopAR();return;}if(!renderer||arPending)return;openDialog('Choose AR tracking',c=>{
 const p=document.createElement('p');p.textContent='AR is optional. Experimental camera providers require physical device validation. Your encounter stays intact when switching modes.';c.append(p);
 if(nativeOK)addButton(c,'Native WebXR · Recommended',()=>{dialog.close();void startAR('native');});
 const surfaceButton=document.createElement('button');surfaceButton.textContent='Surface tracking · Experimental';surfaceButton.disabled=!SurfaceProvider;surfaceButton.onclick=()=>{dialog.close();void startAR('tinyvio');};c.append(surfaceButton);if(!SurfaceProvider)import('../shared/ar/surface.mjs').then(m=>{SurfaceProvider=m.SurfaceProvider;surfaceButton.disabled=false;}).catch(()=>surfaceButton.textContent='Surface tracking unavailable');
 const link=document.createElement('a');link.href='../ar-lab/target.png';link.target='_blank';link.rel='noopener';link.textContent='Open printable image target (print 15 cm wide)';c.append(link);
 const imageButton=document.createElement('button');imageButton.textContent='Image tracking · Experimental';imageButton.disabled=!ImageProvider;imageButton.onclick=()=>{dialog.close();void startAR('mindar');};c.append(imageButton);if(!ImageProvider)import('../shared/ar/image.mjs').then(m=>{ImageProvider=m.ImageProvider;imageButton.disabled=false;}).catch(()=>imageButton.textContent='Image tracking unavailable');
});};
function status(t){$('tracking-status').textContent=t;}
function anchorAt(matrix){anchor.matrixAutoUpdate=false;anchor.matrix.fromArray(matrix).multiply(new T.Matrix4().makeScale(.04,.04,.04));anchor.matrixWorldNeedsUpdate=true;placed=true;alignment=false;trackingLost=false;update();}
async function startAR(id){
 if(provider||busy||arPending||!renderer)return;
 const returnFlat=flat;if(flat)setFlat(false);
 let raw;
 if(id==='native')raw=new NativeProvider({renderer,overlay:$('game'),onEnd:()=>{if(provider===managed)void stopAR();}});
 else if(id==='tinyvio')raw=new SurfaceProvider({THREE:T,container:stage});
 else raw=new ImageProvider({THREE:T,container:stage,targetUrl:new URL('../ar-lab/target.mind',import.meta.url).href,widthMeters:.15});
 const managed=new ManagedProvider(raw);managed.returnFlat=returnFlat;provider=managed;starting=true;latest=null;placed=false;alignment=false;trackingLost=false;mode=null;control.enabled=false;anchor.visible=false;document.body.classList.add('ar-active');$('view-mode').disabled=true;$('ar').textContent='Exit AR';$('tracking').hidden=false;status('Starting tracking…');update();
 try{await managed.start();if(provider!==managed)return;starting=false;if(id!=='native')arView=new BrowserARView({THREE:T,provider:managed,canvas,renderer});status('Move slowly to acquire tracking.');}
 catch(e){if(provider===managed){await stopAR();message('AR unavailable: '+e.message);}}
}
async function stopAR(){
 const old=provider;if(!old)return;const pending=old.state==='starting';arPending=true;provider=null;starting=false;latest=null;arView=null;placed=false;alignment=false;trackingLost=false;
 anchor.visible=true;anchor.matrixAutoUpdate=true;anchor.position.set(0,0,0);anchor.scale.set(1,1,1);anchor.quaternion.identity();anchor.updateMatrix();control.enabled=true;document.body.classList.remove('ar-active');$('ar').textContent='AR';$('tracking').hidden=true;$('place').hidden=true;$('confirm').hidden=true;$('relocate').hidden=true;
 try{await old.stop();}catch(e){message('Tracking stopped: '+e.message);}if(pending&&old.pending){arPending=old.pending.catch(()=>{}).finally(()=>{arPending=null;$('ar').disabled=!renderer;renderer.xr.enabled=false;});}else arPending=null;renderer.xr.enabled=false;setFlat(old.returnFlat);$('ar').disabled=!!arPending;resize();update();
}
$('place').onclick=()=>{if(latest?.tracking==='tracking'&&latest.placementMatrix&&!placed)anchorAt(latest.placementMatrix);};
$('confirm').onclick=()=>{if(latest?.tracking==='tracking'){alignment=false;trackingLost=false;update();}};
$('relocate').onclick=()=>{placed=false;anchor.visible=false;alignment=false;trackingLost=false;update();};
$('game').addEventListener('beforexrselect',e=>{if(e.target.closest('button,a,dialog,#hud,header,footer'))e.preventDefault();});
const controller=renderer?.xr.getController(0);controller?.addEventListener('select',()=>{if(provider?.id!=='native'||latest?.tracking!=='tracking')return;if(!placed){if(latest.placementMatrix)anchorAt(latest.placementMatrix);return;}if(!canPlay())return;const m=new T.Matrix4().fromArray(latest.cameraMatrix);pick(new T.Ray(new T.Vector3().setFromMatrixPosition(m),new T.Vector3(0,0,-1).transformDirection(m)),true);});if(controller)scene.add(controller);
function resize(){if(provider||!renderer)return;const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();const aspect=w/h;camera.fov=aspect<1?Math.min(80,39/aspect):39;camera.updateProjectionMatrix();}
new ResizeObserver(resize).observe(stage);resize();
const worldQ=new T.Quaternion(),parentQ=new T.Quaternion();
function faceLabels(cam){cam.getWorldQuaternion(worldQ);for(const label of labels){label.parent.getWorldQuaternion(parentQ);label.quaternion.copy(parentQ.invert().multiply(worldQ));}}
const titleCamera=new T.PerspectiveCamera();
let wasPlay=canPlay();
renderer?.setAnimationLoop((time,frame)=>{
 tickEffects();if(!flat&&!reducedMotion()&&!effects.length){for(const [id,g] of unitMeshes){const body=g.userData.body;if(body){const u=unit(s,id),amplitude=u?.kind==='vanguard'?.007:u?.kind==='ranger'?.013:.018,k=Math.sin(time*(u?.kind==='vanguard'?.0015:.0025)+(id.charCodeAt(0)%7))*amplitude;body.scale.set(1-k*.3,1+k,1-k*.3);const ring=g.userData.selectionRing;if(ring){const pulse=1.12+.06*Math.sin(time*.004);ring.scale.set(pulse,1,pulse);}}}}
 if(provider){
  if(starting)return;
  try{
   latest=provider.id==='native'?provider.sample(frame):arView.sample();
   const valid=!document.hidden&&latest.tracking==='tracking'&&!!latest.cameraMatrix;
   if(placed&&!valid)trackingLost=true;
   if(valid&&trackingLost&&provider.id!=='mindar')alignment=true;
   if(valid&&provider.id==='mindar')trackingLost=false;
   anchor.visible=placed&&valid&&!alignment;
   if(alignment&&valid)anchor.visible=placed; // visible for alignment inspection, input still blocked
   $('place').hidden=placed||!valid||!latest.placementMatrix;$('confirm').hidden=!valid||!alignment;$('relocate').hidden=!placed;
   $('tracking').hidden=placed&&valid&&!alignment;
   status(latest.tracking==='restart required'?'Tracking configuration changed. Exit AR and restart.':!valid?'Acquiring tracking. Keep the target or textured surface in view.':alignment?'Tracking recovered. Check board alignment before continuing.':!placed?'Place the board on the tracked surface.':'Tracking');
   const play=canPlay();if(play!==wasPlay){wasPlay=play;update();}
   if(provider.id==='native'){faceLabels(renderer.xr.getCamera());renderer.render(scene,camera);}else{faceLabels(arView.camera);renderer.render(scene,arView.camera);}
  }catch(e){void stopAR();message('AR stopped: '+e.message);}
 }else if(!flat){control.update();if($('title-screen')?.open&&innerWidth>=900&&innerHeight>=550&&!reducedMotion()){titleCamera.copy(camera);const angle=time*.00012;titleCamera.position.set(Math.cos(angle)*12,10,Math.sin(angle)*12);titleCamera.lookAt(0,.3,0);faceLabels(titleCamera);renderer.render(scene,titleCamera);}else{faceLabels(camera);renderer.render(scene,camera);}}positionFacing(provider&&arView?arView.camera:camera);
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&provider){latest=null;trackingLost=true;anchor.visible=false;update();}});
window.addEventListener('pagehide',()=>{void stopAR();});save();setFlat(flat||new URLSearchParams(location.search).get('view')==='2d');
const titleScreen=$('title-screen');
function showTitle(){if(busy||provider)return;dialog.close();$('title-expedition').textContent=expedition&&!['victory','defeat'].includes(expedition.status)?'Continue expedition':'Begin expedition';if(!titleScreen.open)titleScreen.showModal();document.body.classList.add('title-active');update();}
function leaveTitle(fn){titleScreen.close();document.body.classList.remove('title-active');update();fn();}
function showSettings(){openDialog('Settings',c=>{addButton(c,audio.enabled?'Sound effects: on':'Sound effects: off',()=>{$('sound').click();showSettings();});addButton(c,music.enabled?'Music: on':'Music: off',()=>{music.setEnabled(!music.enabled);try{localStorage.setItem(MUSIC_KEY,music.enabled?'on':'off');}catch{}if(music.enabled)void music.unlock();showSettings();});addButton(c,'How to play',()=>$('help').click());addButton(c,'Back to game menu',showGameMenu);});}
function showGameMenu(){openDialog('Game menu',c=>{addButton(c,'Return to battle',()=>dialog.close());addButton(c,'Expedition',showExpedition);addButton(c,'Training grounds',()=>$('encounters').click());addButton(c,'Journal',showJournal);addButton(c,'Settings',showSettings);if(!busy&&scenario!=='expedition')addButton(c,'Restart encounter',()=>$('restart').click());const tools=document.createElement('details'),summary=document.createElement('summary');summary.textContent='Developer and playtest tools';tools.append(summary);addButton(tools,'Developer scenarios',()=>$('debug-toggle').click());addButton(tools,'Playtest recorder',showPlaytest);c.append(tools);if(!provider)addButton(c,'Title screen',showTitle);});}
$('game-menu').onclick=showGameMenu;
$('title-expedition').onclick=()=>leaveTitle(()=>{if(!expedition)startExpedition();else if(expedition.status==='battle'){if(scenario!=='expedition')activateExpedition();}else showExpedition();});
$('title-training').onclick=()=>leaveTitle(()=>$('encounters').click());
$('title-practice').onclick=()=>leaveTitle(()=>{if(scenario==='expedition')restoreMain();});
$('title-journal').onclick=()=>leaveTitle(showJournal);
$('title-settings').onclick=()=>leaveTitle(showSettings);
titleScreen.addEventListener('cancel',e=>e.preventDefault());
showTitle();
