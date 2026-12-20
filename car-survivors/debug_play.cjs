const fs = require('fs');
const m = fs.readFileSync('main.mjs', 'utf8');
// Find where play tab starts
const pStart = m.indexOf("else if(menuTab==='play'){const launchBar");
console.log('playStart at:', pStart);
console.log('Context around playStart:', JSON.stringify(m.substring(pStart, pStart + 200)));
// Find where stages tab starts
const stagesIdx = m.indexOf("}else if(menuTab==='stages'){for(const stage of stages){const b=document.createElement('button');b.className='vehicle-item';b.disabled=!available(profile,stage);b.setAttribute('aria-pressed',String(profile.stage===stage.id));b.textContent=stage.name;const desc=document.createElement('small');desc.textContent=stage.desc+' · '+stage.duration/60+' min';b.append(icon(stage.id));b.append(desc);b.onclick=()=>{profile.stage=stage.id;ui('confirm');persist();renderMenu()};sGrid.append(b)}");
console.log('stagesIdx found at:', stagesIdx);
if (stagesIdx >= 0) {
    console.log('Context around stagesIdx:', JSON.stringify(m.substring(stagesIdx, stagesIdx + 100)));
}
// Also try without the double }}
const stagesIdx2 = m.indexOf("}else if(menuTab==='stages')");
console.log('stagesIdx2 found at:', stagesIdx2);
if (stagesIdx2 >= 0) {
    console.log('Context around stagesIdx2:', JSON.stringify(m.substring(stagesIdx2, stagesIdx2 + 200)));
}