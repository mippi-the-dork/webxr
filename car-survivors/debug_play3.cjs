const fs = require('fs');
const m = fs.readFileSync('main.mjs', 'utf8');
const pStart = 41516;
const pEnd = 47373;
const section = m.substring(pStart, pEnd);
console.log('Section length:', section.length);
console.log('Section starts with:', section.substring(0, 200));
console.log('Section ends with:', JSON.stringify(section.substring(section.length - 200)));
// Count braces
let open = 0, close = 0;
for (let i = 0; i < section.length; i++) {
    if (section[i] === '{') open++;
    if (section[i] === '}') close++;
}
console.log('Open braces:', open);
console.log('Close braces:', close);
console.log('Net:', open - close);