import {TYPES,PATTERNS,patternOptions,coneSpec} from './sim.mjs?v=20261207-4';
import {validateLevel,encodeLevel,decodeLevel} from './level-codec.mjs?v=20261207-4';
import {ACCESS_KEY,canCreate,newPark,coords,expandPath,compactPath,loadLibrary,storeLibrary,validateProof,sharedFragment,readShared} from './creative-core.mjs?v=20261207-4';
import {loadProgress} from './progression.mjs?v=20261207-4';
const $=id=>document.getElementById(id),storage=(()=>{try{return localStorage}catch{return null}})();
const el=(tag,txt='',attrs={})=>{const t=document.createElement(tag);t.textContent=txt;for(const [k,v] of Object.entries(attrs))t.setAttribute(k,v);return t;};
const say=s=>$('status').textContent=s;
let access=canCreate(loadProgress(storage));try{access||=sessionStorage.getItem(ACCESS_KEY)==='1';}catch{}
let imported=null;try{if(location.hash.startsWith('#level=')){imported=readShared(location.hash).level;access=true;try{sessionStorage.setItem(ACCESS_KEY,'1');}catch{}}}catch(e){say(e.message);}
if(!access){$('locked').hidden=false;}else init();
function init(){
 $('editor').hidden=false;
 let library=loadLibrary(storage),draft=null,stage='board',tool='path',lane=0,orderIndex=0,birdIndex=0,undo=[],redo=[],painting=null,lastTile=null;
 const id=()=>crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
 const add=park=>{if(library.length>=24){say('Park library is full (24). Delete a park first.');return null;}const d={id:id(),park};library.unshift(d);return d;};
 const urlID=new URLSearchParams(location.search).get('draft');
 draft=imported?add(imported):library.find(d=>d.id===urlID)||library[0];if(!draft)draft=add(newPark())||library[0];
 function normalize(p){p.obstacles??=[];p.props??=[];p.fixtures??=[];p.logs??=[];p.birds??=[];p.machines??=Object.keys(TYPES);p.upgrades??=true;return p;}
 const park=()=>normalize(draft.park);
 function save(){if(!storeLibrary(storage,library))say('Storage unavailable. Copy a draft link before leaving.');}
 function selectDraft(d){if(!d)return;draft=d;undo=[];redo=[];lane=0;orderIndex=0;birdIndex=0;lastTile=null;save();render();}
 function snapshot(){undo.push(structuredClone(park()));if(undo.length>50)undo.shift();redo=[];}
 function change(fn){snapshot();try{fn(park());save();render();}catch(e){draft.park=undo.pop();say(e.message);render();}}
 function swap(a,b){if(!a.length)return;b.push(structuredClone(park()));draft.park=a.pop();orderIndex=0;birdIndex=0;save();render();}
 function routes(p=park()){return [p.path||[],p.extraPaths?.[0]||[]].map(expandPath);}
 function setRoute(r,idx,p=park()){if(idx===0)p.path=compactPath(r);else if(r.length)p.extraPaths=[compactPath(r)];else delete p.extraPaths;}
 const inBounds=([x,z],p=park())=>x>=-Math.floor(p.width/2)&&x<-Math.floor(p.width/2)+p.width&&z>=-Math.floor(p.height/2)&&z<-Math.floor(p.height/2)+p.height;
 const same=(a,b)=>a&&b&&coords(a)===coords(b);
 const findPath=(pt)=>{for(const [route,r] of routes().entries()){const s=r.findIndex(q=>same(q,pt));if(s>=0)return {route,s,r};}return null;};
 function approach(p){return routes(p).flatMap(r=>r.length>1?[[2*r[0][0]-r[1][0],2*r[0][1]-r[1][1]]]:[]);}
 function clearTile(p,pt){p.obstacles=p.obstacles.filter(q=>!same(q,pt));p.props=p.props.filter(q=>!same([q.x,q.z],pt));p.fixtures=p.fixtures.filter(q=>!same([q.x,q.z],pt));}
 function setLot(p,pt,allow){if(!p.lots&&allow)return;if(!p.lots){const excluded=new Set([...routes(p).flat(),...approach(p),...p.obstacles].map(coords));p.lots=[];for(let z=-Math.floor(p.height/2);z<-Math.floor(p.height/2)+p.height;z++)for(let x=-Math.floor(p.width/2);x<-Math.floor(p.width/2)+p.width;x++)if(!excluded.has(coords([x,z])))p.lots.push([x,z]);}
 p.lots=p.lots.filter(q=>!same(q,pt));if(allow)p.lots.push(pt);}
 function trimHazards(p,idx,len){p.logs=p.logs.filter(q=>q.route!==idx||q.s>0&&q.s<len);p.birds=p.birds.map(q=>q.route===idx?{...q,drops:q.drops.filter(s=>s>0&&s<len)}:q);}
 function applyTile(pt){
 const p=park(),on=findPath(pt),a=approach(p).some(q=>same(q,pt));
 if(tool==='path'){
  const r=routes(p)[lane],end=r.at(-1);if(same(end,pt))return;
  if(r.length>1&&same(r.at(-2),pt)){const removed=r.pop();setRoute(r,lane,p);trimHazards(p,lane,r.length-1);setLot(p,removed,true);return;}
  if(on||a||end&&Math.abs(end[0]-pt[0])+Math.abs(end[1]-pt[1])!==1)return;
  if(r.length>=101)return;
  if(r.length===1){const entry=[2*r[0][0]-pt[0],2*r[0][1]-pt[1]];if(findPath(entry)||approach(p).some(q=>same(q,entry)))return;clearTile(p,entry);if(p.lots)p.lots=p.lots.filter(q=>!same(q,entry));}
  clearTile(p,pt);if(p.lots)p.lots=p.lots.filter(q=>!same(q,pt));r.push(pt);setRoute(r,lane,p);return;
 }
 if(tool==='log'||tool==='bird'){if(!on||on.s===0||on.s===on.r.length-1)return;if(tool==='log'){const i=p.logs.findIndex(q=>q.route===on.route&&q.s===on.s);if(i>=0)p.logs.splice(i,1);else if(p.logs.length<12)p.logs.push({route:on.route,s:on.s});}else{const b=p.birds[birdIndex];if(!b||b.route!==on.route)return;const i=b.drops.indexOf(on.s);if(i>=0)b.drops.splice(i,1);else if(b.drops.length<12)b.drops.push(on.s);}return;}
 if(on||a)return;
 clearTile(p,pt);
 if(tool==='grass'||tool==='erase')setLot(p,pt,true);
 else if(tool==='lawn')setLot(p,pt,false);
 else if(tool==='fixture'){setLot(p,pt,true);p.fixtures.push({x:pt[0],z:pt[1],type:$('fixture-type').value,pattern:$('fixture-pattern').value});}
 else {setLot(p,pt,false);p.obstacles.push(pt);p.props.push({x:pt[0],z:pt[1],type:tool});}
 }
 function grid(){const p=park(),r=routes(p),approaches=approach(p),pathMap=new Map(r.flatMap((row,route)=>row.map((pt,s)=>[coords(pt),{route,s,row}]))),board=$('board');board.dataset.stage=stage;board.style.gridTemplateColumns='repeat('+p.width+',1fr)';board.style.setProperty('--min-width',Math.max(260,p.width*26)+'px');board.replaceChildren();
 const scenery={tree:'🌳',picnic:'🪑',fountain:'⛲',statue:'🗿'},sand=['#edcb96','#e5bf86','#ddb47d','#d5a970'];
 for(let z=-Math.floor(p.height/2);z<-Math.floor(p.height/2)+p.height;z++)for(let x=-Math.floor(p.width/2);x<-Math.floor(p.width/2)+p.width;x++){
 const pt=[x,z],k=coords(pt),path=pathMap.get(k),f=p.fixtures.find(q=>same([q.x,q.z],pt)),ob=p.obstacles.some(q=>same(q,pt)),prop=p.props.find(q=>same([q.x,q.z],pt)),restrict=p.lots&&!p.lots.some(q=>same(q,pt)),a=approaches.some(q=>same(q,pt));let txt='',kind=restrict?'restricted':'grass',desc=restrict?'restricted grass':'buildable grass';
 if(path){const {s,row,route}=path;kind='path';desc='Route '+(route?'B':'A')+' tile '+s;if(s===0)txt=route?'Ⓑ':'Ⓐ';else if(s===row.length-1)txt='◉';else{const [dx,dz]=[row[s+1][0]-x,row[s+1][1]-z];txt=dx===1?'→':dx===-1?'←':dz===1?'↓':'↑';}}
 else if(a){kind='approach';desc='entrance approach';txt='·';}
 else if(f){kind='fixture';txt=TYPES[f.type].name.slice(0,2)+(f.pattern==='area'?'':'•');desc='Fixed '+TYPES[f.type].name+' '+PATTERNS[f.pattern||'area'].name;}
 else if(ob){kind='prop';txt=scenery[prop?.type]||'🌳';desc=prop?.type||'scenery';}
 const b=el('button',txt,{class:'tile '+kind,'data-tile':k,'aria-label':x+', '+z+' '+desc,title:desc});if(path){b.style.setProperty('--sand',sand[path.s%4]);b.append(el('span',String(path.s%4+1),{class:'badge'}));if(p.logs.some(q=>q.route===path.route&&q.s===path.s))b.append(el('span','🪵',{class:'drop'}));if(p.birds.some(q=>q.route===path.route&&q.drops.includes(path.s)))b.append(el('span','✦',{class:'drop'}));}if(f)b.style.setProperty('--flavor','#'+TYPES[f.type].color.toString(16).padStart(6,'0'));board.append(b);
 }
 $('board-note').textContent='Route A: '+Math.max(0,r[0].length-1)+' tiles'+(r[1].length?' · Route B: '+(r[1].length-1)+' tiles':'')+' · '+p.fixtures.length+' fixtures';
 }
 function tools(container,entries){$(container).replaceChildren(...entries.map(([k,t])=>{const b=el('button',t,{'data-tool':k,'aria-pressed':String(tool===k)});b.onclick=()=>{tool=k;render();};return b;}));}
 function options(select,items,current){select.replaceChildren(...items.map(([k,t])=>el('option',t,{value:k})));select.value=String(current);}
 const flavors=Object.entries(TYPES).filter(([k])=>k!=='reclaim').map(([k,v])=>[k,v.name]);
 function field(label,tag,value,onChange,attrs={}){const l=el('label',label),input=el(tag,'',attrs);if(tag==='select')options(input,attrs.items??[],value);else input.value=value;input.onchange=()=>onChange(input.value);l.append(input);return l;}
 function number(label,value,min,max,fn){return field(label,'input',value,v=>{const n=Number(v);if(Number.isInteger(n)&&n>=min&&n<=max)change(()=>fn(n));else render();},{type:'number',min,max});}
 function select(label,items,value,fn){const l=el('label',label),s=el('select');options(s,items,value);s.onchange=()=>change(()=>fn(s.value));l.append(s);return l;}
 function stack(label,values,fn,min=0){const root=el('div','',{class:'order-detail'});root.append(el('strong',label));const row=el('div','',{class:'stack'});values.forEach((v,i)=>{const s=el('select','',{'aria-label':label+' scoop '+(i+1)});options(s,flavors,v);s.onchange=()=>change(()=>fn(values.map((k,j)=>i===j?s.value:k)));row.append(s);});const plus=el('button','+ scoop'),minus=el('button','− scoop');plus.disabled=values.length>=6;minus.disabled=values.length<=min;plus.onclick=()=>change(()=>fn([...values,'mango']));minus.onclick=()=>change(()=>fn(values.slice(0,-1)));row.append(plus,minus);root.append(row);return root;}
 function orderForm(){const p=park();orderIndex=Math.min(orderIndex,p.orders.length-1);const w=p.orders[orderIndex],form=$('order-form');$('order-tabs').replaceChildren(...p.orders.map((_,i)=>{const b=el('button','Order '+(i+1),{'aria-pressed':String(i===orderIndex)});b.onclick=()=>{orderIndex=i;render();};return b;}));$('add-order').disabled=p.orders.length>=5;$('remove-order').disabled=p.orders.length<=1;
 const row=el('div','',{class:'row'});row.append(number('Cones',w.count,1,12,n=>{w.count=n;w.required=Math.min(w.required,n);if(w.inputs)w.inputs=w.inputs.slice(0,n);}),number('Need correct',w.required,1,w.count,n=>w.required=n),number('Spawn gap',w.gap,1,16,n=>w.gap=n),number('Budget bonus',w.par,0,64,n=>w.par=n),number('Cart bonus',w.cartPar,0,32,n=>w.cartPar=n));
 const pace=[['0.5','½×'],['1','1×'],['2','2×']],beats=[1,2,3,4].map(n=>[n,'Beat '+n]);row.append(select('Default speed',pace,w.pace,v=>w.pace=Number(v)),select('Entry beat',beats,w.phase||1,v=>w.phase=Number(v)));
 form.replaceChildren(row,stack('Default recipe (bottom to top)',w.recipe,v=>w.recipe=v,1));
 const toggle=el('button',w.inputs?'Use one recipe for all cones':'Customize each cone');toggle.onclick=()=>change(()=>{if(w.inputs)delete w.inputs;else{const specs=Array.from({length:w.count},(_,i)=>coneSpec(w,i));w.inputs=specs;} });form.append(toggle);
 if(w.inputs){for(let i=0;i<w.count;i++){const spec=coneSpec(w,i),box=el('div','',{class:'variant'});box.append(el('h3','Cone '+(i+1)));const update=(k,v)=>{const specs=Array.from({length:w.count},(_,j)=>({...coneSpec(w,j),route:w.inputs[j%w.inputs.length]?.route??0}));specs[i][k]=v;w.inputs=specs;};const rr=el('div','',{class:'row'});rr.append(select('Speed',pace,spec.pace,v=>update('pace',Number(v))),select('Entry',beats,spec.phase,v=>update('phase',Number(v))));if(p.extraPaths?.length)rr.append(select('Lane',[['0','A'],['1','B'],['choice','Player choice']],w.inputs[i%w.inputs.length]?.route??0,v=>update('route',v==='choice'?v:Number(v))));box.append(rr,stack('Incoming scoops',spec.stack,v=>update('stack',v)),stack('Wanted scoops',spec.recipe,v=>update('recipe',v),1));form.append(box);}}
 }
 function render(){const p=park();options($('library'),library.map(d=>[d.id,d.park.name||'Untitled']),draft.id);for(const k of ['name','creator','width','height','money'])$(k).value=p[k]??'';$('upgrades').checked=p.upgrades;$('lane').value=lane;$('undo').disabled=!undo.length;$('redo').disabled=!redo.length;
 document.querySelectorAll('[data-stage]').forEach(b=>{if(b.tagName==='BUTTON')b.classList.toggle('active',b.dataset.stage===stage);});for(const s of ['board','rules','orders','share'])$('stage-'+s).hidden=s!==stage;
 tools('terrain-tools',[['path','Draw path'],['grass','Buildable grass'],['lawn','Tall grass'],['tree','🌳 Tree'],['statue','🗿 Statue'],['picnic','🪑 Picnic table'],['fountain','⛲ Fountain'],['erase','Erase scenery']]);tools('rule-tools',[['fixture','Fixed cart'],['log','🪵 Log'],['bird','✦ Bird drop'],['erase','Erase fixture']]);
 const container=$('machines');container.replaceChildren(...Object.entries(TYPES).map(([k,v])=>{const l=el('label',v.name),c=el('input','',{type:'checkbox'});c.checked=p.machines.includes(k);c.onchange=()=>change(()=>{p.machines=c.checked?[...p.machines,k]:p.machines.filter(t=>t!==k);});l.prepend(c);return l;}));
 options($('fixture-type'),Object.entries(TYPES).map(([k,v])=>[k,v.name]),$('fixture-type').value||'mango');const prev=$('fixture-pattern').value;options($('fixture-pattern'),['area',...patternOptions($('fixture-type').value)].map(k=>[k,PATTERNS[k].name]),prev||'area');if(!$('fixture-pattern').value)$('fixture-pattern').value='area';
 birdIndex=Math.max(0,Math.min(birdIndex,p.birds.length-1));options($('bird'),p.birds.map((b,i)=>[i,'Bird '+(i+1)]),birdIndex);$('add-bird').disabled=p.birds.length>=4;$('remove-bird').disabled=!p.birds.length;const b=p.birds[birdIndex];$('bird-fields').replaceChildren();if(b){$('bird-fields').append(select('Route',p.extraPaths?.length?[[0,'A'],[1,'B']]:[[0,'A']],b.route,v=>{b.route=Number(v);b.drops=[];}),number('Entry beat',b.phase,1,4,n=>b.phase=n),number('Repeat every beats',b.period,4,16,n=>b.period=n),el('p',b.drops.length+' drop tiles',{class:'note'}));}
 if(stage==='orders')orderForm();grid();if(stage==='share')shareState();
 }
 function normalized(){return validateLevel(park());}
 function verification(p){try{return draft.proofCode===encodeLevel(p)?validateProof(p,draft.proof):null;}catch{return null;}}
 function shareState(){try{const p=normalized(),v=verification(p);$('validation').textContent='✓ Park is structurally valid.';$('validation').className='ok';$('verification').textContent=v?(v.perfect?'★ Perfect · all orders verified':'✓ Verified · all orders passed'):'Unverified · '+(draft.proofCode===encodeLevel(p)?draft.proof?.filter(Boolean).length||0:0)+'/'+p.orders.length+' orders tested';$('play').disabled=$('draft-link').disabled=false;$('verified-link').disabled=!v;}catch(e){$('validation').textContent=e.message;$('validation').className='error';$('verification').textContent='Draft not ready.';$('play').disabled=$('draft-link').disabled=$('verified-link').disabled=true;}}
 function copy(verified){try{const p=normalized();const url=new URL('./',location.href);url.hash=sharedFragment(p,verified?draft.proof:null);$('share-output').value=url.href;if(!navigator.clipboard){say('Select and copy the link below.');}else navigator.clipboard.writeText(url.href).then(()=>say('Link copied.')).catch(()=>say('Select and copy the link below.'));$('share-output').select();}catch(e){say(e.message);}}
 $('play').onclick=()=>{try{const p=normalized();save();const url=new URL('./',location.href);url.searchParams.set('testPark',draft.id);url.hash=sharedFragment(p);location.href=url.href;}catch(e){say(e.message);}};$('draft-link').onclick=()=>copy(false);$('verified-link').onclick=()=>copy(true);
 $('library').onchange=()=>selectDraft(library.find(d=>d.id===$('library').value));$('new').onclick=()=>selectDraft(add(newPark()));$('duplicate').onclick=()=>{const p=structuredClone(park());p.name=(p.name+' copy').slice(0,48);selectDraft(add(p));};$('remove').onclick=()=>{if(!confirm('Delete this saved park?'))return;library=library.filter(d=>d!==draft);selectDraft(library[0]||add(newPark()));};
 $('import-btn').onclick=()=>{try{const raw=$('import').value.trim(),p=raw.includes('#level=')?readShared(raw.slice(raw.indexOf('#level='))).level:decodeLevel(raw);selectDraft(add(p));$('import').value='';}catch(e){say(e.message);}};
 for(const k of ['name','creator'])$(k).onchange=()=>change(p=>{if($(k).value.trim())p[k]=$(k).value.trim();else if(k==='creator')delete p.creator;else p.name='Untitled park';});
 for(const k of ['width','height'])$(k).onchange=()=>change(p=>{const n=Number($(k).value),min=k==='width'?6:5,max=k==='width'?16:10;if(!Number.isInteger(n)||n<min||n>max)throw Error('Invalid board size.');p[k]=n;if(routes(p).flat().some(pt=>!inBounds(pt,p))||p.obstacles.some(pt=>!inBounds(pt,p))||p.fixtures.some(f=>!inBounds([f.x,f.z],p)))throw Error('Clear outside tiles before shrinking.');if(p.lots)p.lots=p.lots.filter(pt=>inBounds(pt,p));});
 $('money').onchange=()=>change(p=>{const v=Number($('money').value);if(v>=1&&v<=24&&Number.isInteger(v))p.money=v;});$('upgrades').onchange=()=>change(p=>p.upgrades=$('upgrades').checked);$('lane').onchange=()=>{lane=Number($('lane').value);tool='path';render();};
 $('clear-path').onclick=()=>change(p=>{const old=routes(p)[lane];setRoute([],lane,p);if(p.lots)for(const pt of old)setLot(p,pt,true);p.logs=p.logs.filter(q=>q.route!==lane);p.birds=p.birds.filter(q=>q.route!==lane);});
 $('fixture-type').onchange=()=>{options($('fixture-pattern'),['area',...patternOptions($('fixture-type').value)].map(k=>[k,PATTERNS[k].name]),'area');};$('bird').onchange=()=>{birdIndex=Number($('bird').value);tool='bird';render();};$('add-bird').onclick=()=>change(p=>{p.birds.push({route:0,phase:2,period:8,drops:[]});birdIndex=p.birds.length-1;tool='bird';});$('remove-bird').onclick=()=>change(p=>p.birds.splice(birdIndex,1));
 $('add-order').onclick=()=>change(p=>{p.orders.push(structuredClone(newPark().orders[0]));orderIndex=p.orders.length-1;});$('remove-order').onclick=()=>change(p=>{p.orders.splice(orderIndex,1);orderIndex=Math.max(0,orderIndex-1);});
 $('undo').onclick=()=>swap(undo,redo);$('redo').onclick=()=>swap(redo,undo);
 document.querySelectorAll('button[data-stage]').forEach(b=>b.onclick=()=>{stage=b.dataset.stage;tool=stage==='rules'?'fixture':'path';render();});
 const board=$('board');function paintAt(x,y){const b=document.elementFromPoint(x,y)?.closest('[data-tile]');if(!b||!board.contains(b)||b.dataset.tile===lastTile)return;const next=b.dataset.tile.split(',').map(Number);if(tool==='path'&&lastTile){const [x,z]=lastTile.split(',').map(Number),[nx,nz]=next;if((x===nx)!==(z===nz)){const steps=Math.abs(nx-x)+Math.abs(nz-z);for(let i=1;i<steps;i++)applyTile([x+Math.sign(nx-x)*i,z+Math.sign(nz-z)*i]);}}lastTile=b.dataset.tile;applyTile(next);grid();}
 board.addEventListener('pointerdown',e=>{if(e.button!==0||!e.target.closest('[data-tile]')||!['board','rules'].includes(stage))return;e.preventDefault();snapshot();painting=e.pointerId;lastTile=null;board.setPointerCapture(e.pointerId);paintAt(e.clientX,e.clientY);});
 board.addEventListener('pointermove',e=>{if(painting===e.pointerId)paintAt(e.clientX,e.clientY);});
 function end(e){if(painting!==e.pointerId)return;painting=null;lastTile=null;save();render();}
 board.addEventListener('pointerup',end);board.addEventListener('pointercancel',end);board.addEventListener('click',e=>{if(e.detail===0&&['board','rules'].includes(stage)){const b=e.target.closest('[data-tile]');if(b)change(()=>applyTile(b.dataset.tile.split(',').map(Number)));}});
 save();render();
}
