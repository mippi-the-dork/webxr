const fs = require('fs');
const m = fs.readFileSync('unlock-board.mjs', 'utf8');
const lines = m.split('\n');
for (let i = 1; i < 30; i++) {
  console.log(i+1 + ': ' + lines[i]);
}