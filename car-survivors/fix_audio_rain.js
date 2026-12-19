const fs = require('fs');
const path = 'H:/GitHub/webxr/car-survivors/audio/interface-audio.mjs';
let c = fs.readFileSync(path,'utf8');

// Replace the update function to play weather/rain audio on all main menu screens
const oldUpdate = `function update(menu){if(voice)return;const buffer=asset('amb_garage_bay_loop',8);if(!buffer)return;const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=buffer;source.loop=true;gain.gain.value=0;source.connect(gain);gain.connect(bus);const v={source,gain};voice=v;source.onended=()=>{source.disconnect();gain.disconnect();if(voice===v)voice=null};source.start();gain.gain.setTargetAtTime(.045,ctx.currentTime,.15)}`;

const newUpdate = `function update(menu){if(voice)return;const buffer=asset(menu&&menu!=='vehicles'?'weather_rain_light_loop':'amb_garage_bay_loop',8);if(!buffer)return;const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=buffer;source.loop=true;gain.gain.value=0;source.connect(gain);gain.connect(bus);const v={source,gain};voice=v;source.onended=()=>{source.disconnect();gain.disconnect();if(voice===v)voice=null};source.start();gain.gain.setTargetAtTime(.045,ctx.currentTime,.15)}`;

if(!c.includes(oldUpdate)){console.log('ERROR: oldUpdate not found');process.exit(1);}
c = c.replace(oldUpdate,newUpdate);
fs.writeFileSync(path,c);
console.log('Audio rain fix applied');
