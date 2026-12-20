const fs = require('fs');
const m = fs.readFileSync('main.mjs', 'utf8');
// Find the play tab section
const playStart = m.indexOf("else if(menuTab==='play'){const launchBar");
const stagesStart = m.indexOf("}}else if(menuTab==='stages')", playStart);
console.log('playStart:', pStart);
console.log('stagesStart:', stagesStart);
if (pStart >= 0 && stagesStart >= 0) {
    console.log('Section length:', stagesStart - pStart);
    console.log('Content around play end:', JSON.stringify(m.substring(pStart + 800, pStart + 2200)));
}