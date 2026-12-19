const fs = require('fs');
const c = fs.readFileSync('unlock-board.mjs','utf8');
// Find where vehicle purchase happens in unlock board
const lines = c.split('\n');
for(let i=0;i<lines.length;i++){
  if(lines[i].includes('buyVehicle') || lines[i].includes('Purchase') || lines[i].includes('onBuy') || lines[i].includes('category===\'vehicle\'')){
    console.log((i+1) + ': ' + lines[i].substring(0,200));
  }
}
