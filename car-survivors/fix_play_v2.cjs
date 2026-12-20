const fs = require('fs');
const path = 'H:\\GitHub\\webxr\\car-survivors\\main.mjs';
let content = fs.readFileSync(path, 'utf8');

// Find the play tab section - from "else if(menuTab==='play')" to just before "}}else if(menuTab==='stages')"
const playStartMarker = "else if(menuTab==='play'){const launchBar";
const stagesStartMarker = "}}else if(menuTab==='stages'){for(const stage of stages){const b=document.createElement('button');b.className='vehicle-item';b.disabled=!available(profile,stage);b.setAttribute('aria-pressed',String(profile.stage===stage.id));b.textContent=stage.name;const desc=document.createElement('small');desc.textContent=stage.desc+' \\u00b7 '+stage.duration/60+' min'+(b.disabled&&preqName?' \\u00b7 Unlock by winning '+preqName:(b.disabled?' \\u00b7 Locked':''));b.append(desc);b.onclick=()=>{profile.stage=stage.id;ui('confirm');persist();renderMenu();};sGrid.append(b)}";

const pStart = content.indexOf(playStart);
const pEnd = content.indexOf(stagesStart, pStart);

if (pStart < 0 || pEnd < 0) {
    console.log('Could not find section boundaries');
    console.log('playStart:', pStart >= 0);
    console.log('stagesStart:', pEnd >= 0);
    process.exit(1);
}

console.log('Play section found:', pStart, 'to', pEnd);

// Extract everything AFTER playStart up to stagesStart
const newPlayTab = `else if(menuTab==='play'){const launchBar=document.createElement('div');launchBar.className='play-launch-bar';const launchBtn=document.createElement('button');launchBtn.className='primary';launchBtn.textContent='Launch Run';launchBtn.onclick=()=>{if(activeRun&&!s.settled&&!confirm('End current run?'))return;finishRun();startRun()};launchBar.append(launchBtn);content.insertBefore(launchBar,grid);

const previewPanel=document.createElement('div');previewPanel.className='vehicle-preview-panel';content.insertBefore(previewPanel,grid);

function renderVehiclePreview(){previewPanel.innerHTML='';const selected=vehicles.find(v=>v.id===profile.selected)||vehicles[0];const vpImg=document.createElement('div');vpImg.className='preview-portrait';vpImg.append(portrait(selected));previewPanel.append(vpImg);const vpName=document.createElement('h3');vpName.textContent=selected.name;previewPanel.append(vpName);const vpWeapon=document.createElement('p');vpWeapon.textContent='Weapon: '+weapons.find(w=>w.id===selected.weapon).name;vpWeapon.className='preview-weapon';previewPanel.append(vpWeapon);const hv=handlingValues(selected,garageBonus(profile));const statRows=[['Acceleration',hv.acceleration,50,'u/s²'],['Top speed',hv.topSpeed,30,'u/s'],['Braking',hv.braking,70,'u/s²'],['Turning',hv.turning*180/Math.PI,330,'°/s']];for(const [label,value,max,unit] of statRows){const row=document.createElement('div');row.className='preview-stat-row';const title=document.createElement('span');title.textContent=label;const bar=document.createElement('span');bar.className='preview-stat-bar';const fill=document.createElement('i');fill.style.width=Math.min(100,value/max*100)+'%';bar.append(fill);const n=document.createElement('small');n.textContent=value.toFixed(1)+' '+unit;row.append(title,bar,n);previewPanel.append(row)}const t=traits(selected.id);const extra=document.createElement('p');extra.textContent='Mass '+t.mass.toFixed(2)+'× · Base Nitro '+(100+t.nitroCapacity)+' · Efficiency '+Math.round((1+t.nitroEfficiency)*100)+'%';extra.className='preview-traits';previewPanel.append(extra);const ignition=ignitionTraits(selected.id),gb=garageBonus(profile);const eng=document.createElement('p');eng.textContent='Shutdown delay '+Math.max(2,Math.min(10,5+ignition.shutdownDelay+(gb.shutdownDelay||0)+(selected.bonus.shutdownDelay||0))).toFixed(2)+'s · Crank '+Math.max(.35,Math.min(3,1.15+ignition.crankDuration+(gb.crankDuration||0)+(selected.bonus.crankDuration||0))).toFixed(2)+'s';eng.className='preview-ignition';previewPanel.append(eng);}

renderVehiclePreview();

const rightCol=document.createElement('div');rightCol.className='play-right-col';content.append(rightCol);

grid.className='vehicle-grid portrait-grid';for(const v of [...vehicles].sort((a,b)=>(Number(isUnlocked(profile,b))*2+Number(isEligible(profile,b)))-(Number(isUnlocked(profile,a))*2+Number(isEligible(profile,a))))){const b=document.createElement('button');b.className='vehicle-item portrait-item';const owned=isUnlocked(profile,v),eligible=isEligible(profile,v);b.disabled=!eligible||(!owned&&profile.scrap<v.price);b.setAttribute('aria-pressed',String(v.id===profile.selected));b.append(portrait(v));const n=document.createElement('strong');n.textContent=v.name;b.append(n);const d=document.createElement('small');d.textContent=owned?weapons.find(w=>w.id===v.weapon).name:eligible?'Buy · '+v.price.toLocaleString()+' Scrap':'Locked';b.append(d);b.onclick=()=>{if(!owned){if(!confirm('Purchase '+v.name+' for '+v.price.toLocaleString()+' Scrap?')||!buyVehicle(profile,v.id))return}profile.selected=v.id;ui(owned?'vehicle_select':'purchase');persist();renderMenu();renderVehiclePreview();};grid.append(b)}rightCol.append(grid);const sHead=document.createElement('h3');sHead.textContent='2. Choose Stage';rightCol.append(sHead);const sGrid=document.createElement('div');sGrid.className='vehicle-grid';rightCol.append(sGrid);for(const stage of stages){const b=document.createElement('button');b.className='vehicle-item';b.disabled=!available(profile,stage);b.setAttribute('aria-pressed',String(profile.stage===stage.id));b.textContent=stage.name;const desc=document.createElement('small');desc.textContent=stage.desc+' · '+stage.duration/60+' min';b.append(icon(stage.id));b.append(desc);b.onclick=()=>{profile.stage=stage.id;ui('confirm');persist();renderMenu();renderVehiclePreview();};sGrid.append(b)}rightCol.append(sGrid);const mHead=document.createElement('h3');mHead.textContent='3. Run Rules';rightCol.append(mHead);const mGrid=document.createElement('div');mGrid.className='vehicle-grid';rightCol.append(mGrid);for(const m of modes){const b=document.createElement('button');b.className='vehicle-item';b.disabled=!available(profile,m);b.setAttribute('aria-pressed',String(profile.mode===m.id));b.textContent=m.name;const d=document.createElement('small');d.textContent=(m.endless?'No time limit':m.clock===2?'2× stage clock':m.speed>1?'1.5× vehicle speed':m.threat?'Higher Threat':m.slots===1?'One weapon slot':'Normal rules')+(b.disabled?' · Survive '+m.unlock/60+' min':'');b.append(icon(m.id));b.append(d);b.onclick=()=>{profile.mode=m.id;ui('confirm');persist();renderMenu();renderVehiclePreview();};mGrid.append(b)}rightCol.append(mGrid);const curStage=stageById(profile.stage),curMode=modeById(profile.mode),preview=document.createElement('div');preview.className='stage-preview';const ph=document.createElement('h3');ph.textContent=curStage.name+' · '+curMode.name;const pd=document.createElement('p');pd.textContent=curStage.desc+' — Duration: '+(curMode.endless?'Endless':(curStage.duration/60)+' min')+' · Pressure: '+curStage.pressure+'×';preview.append(ph,pd);rightCol.append(preview);
`;

content = content.substring(0, pStart) + newPlayTab + content.substring(pEnd);
fs.writeFileSync(path, content, 'utf8');
console.log('Replaced play tab section successfully');
console.log('Old length:', pEnd - pStart);
console.log('New length:', newPlayTab.length);