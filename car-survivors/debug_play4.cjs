const fs = require('fs');
const m = fs.readFileSync('main.mjs', 'utf8');
const pStart = m.indexOf("else if(menuTab==='play'){const launchBar");
const pEnd = m.indexOf("} else if(menuTab==='stages')", pStart);
const section = m.substring(pStart, pEnd + 2); // Include the closing brace
console.log('Section ends with:', JSON.stringify(section.substring(section.length - 50)));