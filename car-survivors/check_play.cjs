const fs = require('fs');
const m = fs.readFileSync('main.mjs', 'utf8');
const idx = m.indexOf("else if(menuTab==='play'){const launchBar");
console.log('Found at:', idx);
console.log(JSON.stringify(m.substring(idx, idx + 1500)));