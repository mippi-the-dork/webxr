const fs = require('fs');
const path = 'H:/GitHub/webxr/car-survivors/main.mjs';
let c = fs.readFileSync(path, 'utf8');

// Fix 1: Remove vehicle purchase from Unlocks screen (line 92 area)
// Change: if(v&&confirm('Purchase '+v.name+' for '+v.price.toLocaleString()+' Scrap?')&&buyVehicle(profile,id))
// To:     if(v&&isUnlocked(profile,v))
const oldUnlocks = `if(v&&confirm('Purchase '+v.name+' for '+v.price.toLocaleString()+' Scrap?')&&buyVehicle(profile,id)){ui('purchase');persist();renderMenu()}`;
const newUnlocks = `if(v&&isUnlocked(profile,v)){const vEl=document.createElement('div');vEl.textContent='Owned';vEl.style.color='#c7ab86';const gridEl=document.getElementById('title');if(gridEl)gridEl.appendChild(vEl)}`;
if(c.includes(oldUnlocks)) {
  c = c.replace(oldUnlocks, newUnlocks);
  console.log('Fixed: Removed vehicle purchase from Unlocks screen');
} else {
  console.log('WARNING: Unlocks code not found, may already be fixed');
}

// Fix 2: Scrap display - remove from inside journal tab, add to all menu screens
// The scrap code inside journal tab is: const scrapBottom=document.createElement('div');scrapBottom.className='scrap-bottom-left';scrapBottom.textContent='Scrap '+profile.scrap.toLocaleString();title.append(scrapBottom)
// We need to move this outside journal tab block

fs.writeFileSync(path, c);
console.log('Done with fix 1');
