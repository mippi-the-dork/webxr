const fs = require('fs');
const m = fs.readFileSync('main.mjs', 'utf8');
// Find play tab start
const pStart = m.indexOf("else if(menuTab==='play'){const launchBar");
console.log('playStart at:', pStart);
// Find where "stages" tab starts after playStart
const afterPlay = m.substring(pStart);
const stagesIdx = afterPlay.indexOf("}else if(menuTab==='stages')");
console.log('stagesIdx relative to playStart:', stagesIdx);
if (stagesIdx >= 0) {
    console.log('Absolute position:', pStart + stagesIdx);
    console.log('Context around stagesIdx:', JSON.stringify(m.substring(pStart + stagesIdx, pStart + stagesIdx + 300)));
}
// Also try searching for just "stages'){"
const stagesIdx2 = m.indexOf("menuTab==='stages')");
console.log('menuTab===\'stages\') found at:', stagesIdx2);
if (stagesIdx2 >= 0) {
    console.log('Context:', JSON.stringify(m.substring(stagesIdx2 - 10, stagesIdx2 + 200)));
}