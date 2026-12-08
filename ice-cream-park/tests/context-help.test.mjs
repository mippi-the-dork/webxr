import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {WORKSHOP_GUIDE,WORKSHOP_IDS,WORKSHOP_FIELDS,WORKSHOP_TOOLS,cartHelp,patternHelp,gameHelp,workshopHelp,resolveHelp,GAME_IDS} from '../help-content.mjs';
import {tooltipPosition,installContextHelp,createDwellHelp} from '../context-help.mjs';
import {TYPES,PATTERNS} from '../sim.mjs';
const file=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
for(const [stage,g] of Object.entries(WORKSHOP_GUIDE)){assert.ok(g.intro&&g.topics.length>=3,stage);assert.ok(g.topics.every(([title,copy])=>title&&copy.length&&copy.every(s=>typeof s==='string'&&s.length>25)));}
assert.match(JSON.stringify(WORKSHOP_GUIDE.share),/100,000\+ passing and 1,000\+ full mastery/);
assert.equal(Object.keys(WORKSHOP_GUIDE).length,4);
for(const id of Object.keys(WORKSHOP_IDS))assert.ok(file('creative.html').includes('id="'+id+'"'),id);
for(const id of Object.keys(GAME_IDS))assert.ok(file('index.html').includes('id="'+id+'"'),id);
for(const label of Object.keys(WORKSHOP_FIELDS))assert.ok(file('creative.mjs').includes(label),label);
for(const tool of Object.keys(WORKSHOP_TOOLS))assert.ok(file('creative.mjs').includes("['"+tool+"',"),tool);
for(const [k,v] of Object.entries(TYPES)){const t=cartHelp(k,{locked:true});assert.match(t.title,new RegExp('Beat '+v.beat+' · \\$'+v.cost));assert.match(t.body,/Unlocks at Level/);assert.match(cartHelp(k,{editor:true}).body,/Toggle whether/);}
for(const id of Object.keys(PATTERNS))assert.ok(patternHelp(id)?.body);
assert.match(WORKSHOP_FIELDS['Budget bonus'].body,/Not starting money/);
assert.match(WORKSHOP_FIELDS['Repeat every (beats)'].body,/between starting new bird flights/);
assert.match(gameHelp({id:'ar',dataset:{unsupported:'true'}}).title,/unavailable/);
assert.equal(gameHelp({id:'view'}),null);
assert.deepEqual(tooltipPosition({left:0,top:0,bottom:20,width:20},{width:200,height:70},{width:320,height:240}),{left:8,top:28});
assert.deepEqual(tooltipPosition({left:300,top:180,bottom:200,width:20},{width:200,height:70},{width:320,height:240}),{left:112,top:102});
assert.deepEqual(tooltipPosition({left:0,top:0,bottom:20,width:20},{width:400,height:300},{width:320,height:240}),{left:8,top:8});
// Event-level test double for delegated hover, focus and read-only inspect.
class Node {
 constructor(tag='DIV',id='',dataset={}){this.nodeType=1;this.tagName=tag;this.id=id;this.dataset=dataset;this.children=[];this.attrs={};this.style={};this.isConnected=true;this.hidden=false;this.textContent='';this.classList={contains:()=>false,toggle:()=>{}};}
 append(...nodes){for(const n of nodes){n.parentElement=this;n.ownerDocument=this.ownerDocument;this.children.push(n);}}
 setAttribute(k,v){this.attrs[k]=String(v);}getAttribute(k){return this.attrs[k]??null;}removeAttribute(k){delete this.attrs[k];}
 contains(n){for(let el=n;el;el=el.parentElement)if(el===this)return true;return false;}
 matches(s){return s===':focus-visible'&&this.focusVisible===true;}
 closest(s){for(let el=this;el;el=el.parentElement){if(s.includes('[data-tooltip-toggle]')&&el.dataset.tooltipToggle!==undefined)return el;if(s.split(',').some(q=>q===el.tagName.toLowerCase()||q==='#'+el.id))return el;}return null;}
 getBoundingClientRect(){return {left:10,top:100,bottom:140,width:80,height:40};}
}
const root=new Node(),toggle=new Node('BUTTON','tooltip-mode',{tooltipToggle:'text'}),button=new Node('BUTTON','solve'),nested=new Node('SPAN');
const listeners=new Map(),timers=new Map();let serial=0,mode=false,lastDelay=0;
const win={clearTimeout:n=>timers.delete(n),setTimeout:(fn,delay)=>{lastDelay=delay;timers.set(++serial,fn);return serial;},addEventListener(){},MutationObserver:class{observe(){}}};
const doc={defaultView:win,documentElement:{clientWidth:320,clientHeight:240},createElement:tag=>{const n=new Node(tag.toUpperCase());n.ownerDocument=doc;return n;},querySelectorAll:()=>[toggle],addEventListener:(name,fn)=>listeners.set(name,fn)};
root.ownerDocument=doc;root.append(toggle,button);button.append(nested);
const controller=installContextHelp({root,resolver:workshopHelp,onMode:v=>{mode=v;}});
const panel=root.children.at(-1);assert.equal(panel.getAttribute('role'),'tooltip');assert.ok(panel.hidden);
function event(type,target,extra={}){let blocked=false;listeners.get(type)?.({type,target,preventDefault(){blocked=true;},stopImmediatePropagation(){blocked=true;},...extra});return blocked;}
assert.equal(resolveHelp(nested,workshopHelp,{})?.el,button);
event('pointerover',nested,{pointerType:'mouse'});assert.equal(lastDelay,450);for(const f of [...timers.values()])f();assert.equal(panel.hidden,false);assert.equal(button.getAttribute('aria-describedby'),'context-tooltip');
event('pointerout',button,{relatedTarget:null});assert.ok(panel.hidden);assert.equal(button.getAttribute('aria-describedby'),null);
button.focusVisible=true;event('focusin',button);assert.ok(!panel.hidden);event('focusout',button,{relatedTarget:null});assert.ok(panel.hidden);
assert.equal(event('pointerdown',button),false);assert.equal(event('click',button),false);
assert.equal(event('pointerover',nested,{pointerType:'touch'}),false);assert.ok(panel.hidden);
assert.equal(event('pointerdown',nested,{pointerType:'touch'}),false);
assert.equal(event('click',nested),false);
const dwell=createDwellHelp(2000);
assert.equal(dwell.update(0,0),false);assert.equal(dwell.update(0,1999),false);assert.equal(dwell.update(0,2000),true);
assert.equal(dwell.update(1,2001),false);assert.equal(dwell.update(1,4001),true);
dwell.reset();assert.equal(dwell.update(1,4002),false);assert.equal(dwell.update(null,7000),false);assert.equal(dwell.update(1,7001),false);
for(const name of ['index.html','creative.html']){assert.match(file(name),/context-help.css\?v=20261208-36/);assert.doesNotMatch(file(name),/data-tooltip-toggle=/);}
assert.doesNotMatch(file('main.mjs'),/hudTips\?\.inspecting/);
console.log('Context help coverage, passive hover/focus and reticle dwell passed.');

// The game mounts the same delegated tooltip in its fixed top HUD strip.
// The workshop keeps its existing floating help presentation.
const strip=new Node(),gameButton=new Node('BUTTON','speed');root.append(strip,gameButton);
installContextHelp({root,strip,hoverDelay:225,resolver:gameHelp});
const fixed=strip.children.at(-1);assert.equal(fixed.id,'context-tooltip');
event('pointerover',gameButton,{pointerType:'mouse'});assert.equal(lastDelay,225);for(const f of [...timers.values()])f();
assert.equal(fixed.hidden,false);assert.equal(fixed.style.left,undefined);assert.equal(fixed.style.top,undefined);
assert.equal(gameButton.getAttribute('aria-describedby'),'context-tooltip');
event('pointerout',gameButton,{relatedTarget:null});assert.equal(fixed.hidden,true);assert.equal(gameButton.getAttribute('aria-describedby'),null);
const gameHTML=file('index.html'),top=gameHTML.split('<section class="order panel"')[0],bottom=gameHTML.split('id="bottom-hud"')[1];
for(const id of ['context-strip','feedback','inspect','ar-dwell-help']){assert.ok(top.includes('id="'+id+'"'));assert.ok(!bottom.includes('id="'+id+'"'));}
assert.doesNotMatch(gameHTML,/DRAG TO ORBIT/);
assert.match(file('main.mjs'),/strip:\$\('context-strip'\)/);
assert.match(file('style.css'),/#context-strip:has\(#context-tooltip:not\(\[hidden\]\)\)/);

const titleOnly=new Node('BUTTON','extra');titleOnly.setAttribute('title','Extra information');root.append(titleOnly);
event('pointerover',titleOnly,{pointerType:'mouse'});for(const f of [...timers.values()])f();
assert.equal(fixed.hidden,false);assert.equal(fixed.children[0].textContent,'Extra information');assert.equal(titleOnly.getAttribute('title'),'');
event('pointerout',titleOnly,{relatedTarget:null});assert.equal(fixed.hidden,true);

assert.match(gameHelp({classList:{contains:k=>k==='order-cone'}}).body,/starts empty/);

assert.match(gameHelp({classList:{contains:k=>k==='order-entry-beat'}}).body,/four-beat loop/);

const mouseDwell=createDwellHelp(2000);
assert.equal(mouseDwell.update(1,0,1000),false);
assert.equal(mouseDwell.update(1,999,1000),false);
assert.equal(mouseDwell.update(1,1000,1000),true);
assert.match(file('main.mjs'),/hoverDelay:225/);
assert.match(file('main.mjs'),/session\?2000:1000/);
const paletteButton=new Node('BUTTON','',{type:'mango'}),icon=new Node('SPAN');
icon.closest=s=>s==='#palette [data-type]'?paletteButton:null;
icon.classList={contains:k=>k==='shape'};
assert.match(gameHelp(icon).title,/Mango.*Beat 1/);
assert.equal(resolveHelp(icon,gameHelp,{})?.el,paletteButton);

assert.match(top,/<div id="context-strip"><div id="pause-notice"[^>]*role="status"[^>]*hidden/);
assert.match(gameHTML,/<div id="pause-shield"[^>]*aria-hidden="true" hidden><\/div>/);
assert.match(file('style.css'),/\.pause-shield\{[^}]*background:transparent;pointer-events:auto;touch-action:none/);
assert.match(file('style.css'),/\.game-paused #context-strip > :not\(#pause-notice\)\{display:none!important\}/);
assert.match(file('main.mjs'),/canvas.inert=paused;controls.enabled=!!renderer&&!session&&!paused;\$\('pause-shield'\).hidden=!paused;\$\('pause-notice'\).hidden=!paused/);
