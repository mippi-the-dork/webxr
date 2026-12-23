import assert from 'node:assert/strict';
import {cursorTooltipPosition,tooltipPosition} from './tooltips.mjs';
import {evolutionPreview} from './item-help.mjs';
import {createCampaignFixture} from './test-campaign-fixture.mjs';
import {renderUpgradePanel} from './upgrade-panel.mjs';
import {choose,reroll,skip,banish} from './upgrades.mjs';

const viewport={width:1280,height:720},size={width:360,height:240};
assert.deepEqual(cursorTooltipPosition({x:100,y:100},size,viewport),{left:114,top:114});
assert.deepEqual(cursorTooltipPosition({x:1250,y:700},size,viewport),{left:876,top:446});
for(const v of [viewport,{width:320,height:568},{width:844,height:390}]){
 const s={width:Math.min(360,v.width-16),height:Math.min(400,v.height-16)};
 for(const x of [0,v.width/2,v.width])for(const y of [0,v.height/2,v.height]){
  const p=cursorTooltipPosition({x,y},s,v);
  assert.ok(p.left>=8&&p.top>=8&&p.left+s.width<=v.width-8&&p.top+s.height<=v.height-8)
 }
}
assert.deepEqual(tooltipPosition({left:0,top:10,bottom:30,width:20},{width:200,height:80},{width:320,height:240}),{left:8,top:40});
const s=createCampaignFixture();s.level=30;s.tokens={reroll:2,skip:2,banish:2};s.pending=['equipment-twin-mount','equipment-velocity-kit','repair'];s.weapons=[{id:'weapon-machine-gun',rank:8}];s.ranks={'weapon-machine-gun':8,'equipment-velocity-kit':4};
assert.equal(evolutionPreview('equipment-twin-mount',s).length,0);
assert.ok(evolutionPreview('equipment-twin-mount',s,{all:true}).length>=2);
assert.ok(evolutionPreview('equipment-velocity-kit',s,{all:true}).some(p=>p.id==='bulletstorm'&&p.ready));
assert.ok(evolutionPreview('gun',s,{all:true}).some(p=>p.id==='bulletstorm'&&p.ingredients[0].current===8));

// Lightweight DOM contract for the renderer; viewport/real focus/hover are
// separately covered by Chromium integration tests in browser.spec.mjs.
class Node{
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.attrs=new Map;this.dataset={};this.className='';this.textContent='';this.disabled=false;this.listeners={};this.classList={toggle:(name,on)=>{const classes=new Set(this.className.split(/\s+/).filter(Boolean));if(on)classes.add(name);else classes.delete(name);this.className=[...classes].join(' ')}}}
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(...nodes){this.children=nodes}
 setAttribute(k,v){this.attrs.set(k,String(v))}
 getAttribute(k){return this.attrs.get(k)??null}
 removeAttribute(k){this.attrs.delete(k)}
 hasAttribute(k){return this.attrs.has(k)}
 addEventListener(k,fn){this.listeners[k]=fn}
 focus(){this.focused=true}
 click(){if(!this.disabled)this.onclick?.()}
}
const previousDocument=globalThis.document;
globalThis.document={createElement:t=>new Node(t),createElementNS:(ns,t)=>{const node=new Node(t);node.namespaceURI=ns;return node}};
const byClass=(n,cls)=>n.className.split(/\s+/).includes(cls)?n:n.children.map(c=>byClass(c,cls)).find(Boolean);
try{
 const panel=new Node('section'),calls=[];
 const render=()=>renderUpgradePanel(panel,s,(action,id)=>{calls.push([action,id]);assert.ok(({choose,reroll,skip,banish}[action])(s,id));render()});
 render();
 assert.equal(panel.hidden,false);
 assert.equal(panel.children.length,3);
 const [head,grid,actions]=panel.children,[rerollButton,skipButton,banishButton]=actions.children;
 assert.equal(grid.dataset.count,'3');assert.equal(grid.children.length,3);assert.equal(actions.children.length,3);
 assert.equal(byClass(grid.children[0],'upgrade-rank-badge').textContent,'1');
 assert.equal(byClass(grid.children[1],'upgrade-rank-badge').textContent,'5');
 assert.equal(byClass(grid.children[2],'upgrade-rank-badge'),undefined);
 assert.equal(byClass(grid.children[0],'upgrade-info').getAttribute('aria-label'),'Details for '+byClass(grid.children[0],'upgrade-name').textContent);
 assert.equal(rerollButton.textContent,'Reroll (2)');assert.equal(skipButton.textContent,'Skip (2)');
 banishButton.click();assert.equal(banishButton.getAttribute('aria-pressed'),'true');assert.equal(head.textContent,'Choose an item to banish');
 const repair=byClass(grid.children[2],'upgrade-card');assert.equal(repair.disabled,true);repair.click();assert.equal(calls.length,0);
 panel.onkeydown({key:'Escape',preventDefault(){},stopPropagation(){}});assert.equal(banishButton.getAttribute('aria-pressed'),'false');assert.equal(s.tokens.banish,2);assert.equal(repair.disabled,false);
 banishButton.click();byClass(grid.children[0],'upgrade-card').click();
 assert.deepEqual(calls,[['banish','equipment-twin-mount']]);assert.equal(s.tokens.banish,1);assert.ok(s.banned.includes('equipment-twin-mount'));assert.equal(panel.hidden,true);
 s.pending=['repair'];render();assert.equal(panel.children[2].children[2].disabled,true);
 byClass(panel,'upgrade-card').click();assert.equal(calls.at(-1)[0],'choose');assert.equal(panel.hidden,true);
 s.pending=['equipment-velocity-kit'];render();panel.children[2].children[0].click();assert.equal(s.tokens.reroll,1);assert.equal(calls.at(-1)[0],'reroll');
 panel.children[2].children[1].click();assert.equal(s.tokens.skip,1);assert.equal(panel.hidden,true)
}finally{if(previousDocument===undefined)delete globalThis.document;else globalThis.document=previousDocument}
console.log('Upgrade panel actions, rank badges, recipe coverage and cursor/anchor containment passed');

const {runReport}=await import('./run-report.mjs');
const reportState=createCampaignFixture();reportState.weapons=[{id:'weapon-machine-gun',rank:9},{id:'bulletstorm',rank:7},{id:'road-hammer',rank:7}];
const build=runReport(reportState,{scrap:0}).weapons;
assert.deepEqual(build.map(w=>[w.id,w.advanced,w.overclock]),[['gun',false,1],['bulletstorm',true,1],['road-hammer',true,1]]);
console.log('Run report evolved and overclock classifications passed');


