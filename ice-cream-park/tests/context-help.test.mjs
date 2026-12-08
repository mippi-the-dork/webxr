import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {WORKSHOP_GUIDE,WORKSHOP_IDS,WORKSHOP_FIELDS,WORKSHOP_TOOLS,cartHelp,patternHelp,gameHelp,workshopHelp,resolveHelp,GAME_IDS} from '../help-content.mjs';
import {tooltipPosition,installContextHelp} from '../context-help.mjs';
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
assert.equal(gameHelp({id:'view'},{inspect:false}),null);assert.equal(gameHelp({id:'view'},{inspect:true,boardTip:()=>({title:'Log hazard',body:'Removes one scoop'})}).title,'Log hazard');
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
const listeners=new Map(),timers=new Map();let serial=0,mode=false;
const win={clearTimeout:n=>timers.delete(n),setTimeout:fn=>{timers.set(++serial,fn);return serial;},addEventListener(){},MutationObserver:class{observe(){}}};
const doc={defaultView:win,documentElement:{clientWidth:320,clientHeight:240},createElement:tag=>{const n=new Node(tag.toUpperCase());n.ownerDocument=doc;return n;},querySelectorAll:()=>[toggle],addEventListener:(name,fn)=>listeners.set(name,fn)};
root.ownerDocument=doc;root.append(toggle,button);button.append(nested);
const controller=installContextHelp({root,resolver:workshopHelp,onMode:v=>{mode=v;}});
const panel=root.children.at(-1);assert.equal(panel.getAttribute('role'),'tooltip');assert.ok(panel.hidden);
function event(type,target,extra={}){let blocked=false;listeners.get(type)?.({type,target,preventDefault(){blocked=true;},stopImmediatePropagation(){blocked=true;},...extra});return blocked;}
assert.equal(resolveHelp(nested,workshopHelp,{})?.el,button);
event('pointerover',nested,{pointerType:'mouse'});for(const f of [...timers.values()])f();assert.equal(panel.hidden,false);assert.equal(button.getAttribute('aria-describedby'),'context-tooltip');
event('pointerout',button,{relatedTarget:null});assert.ok(panel.hidden);assert.equal(button.getAttribute('aria-describedby'),null);
button.focusVisible=true;event('focusin',button);assert.ok(!panel.hidden);event('focusout',button,{relatedTarget:null});assert.ok(panel.hidden);
assert.equal(event('pointerdown',button),false);assert.equal(event('click',button),false);
assert.equal(event('click',toggle),true);assert.ok(mode&&controller.inspecting);
assert.equal(event('pointerdown',nested,{pointerType:'touch'}),true);assert.match(panel.children[0].textContent,/Analyze park/);assert.equal(event('click',nested),true);
assert.equal(event('pointerup',nested),true);event('keydown',button,{key:'Escape'});assert.ok(!mode&&!controller.inspecting&&panel.hidden);
assert.equal(event('click',button),false);
for(const name of ['index.html','creative.html']){assert.match(file(name),/context-help.css\?v=20261208-35/);assert.match(file(name),/data-tooltip-toggle=/);}
assert.match(file('main.mjs'),/hudTips\?\.inspecting.*session/);
console.log('Context help content coverage, viewport placement, delegated hover/focus, touch inspection and normal action restoration passed.');
