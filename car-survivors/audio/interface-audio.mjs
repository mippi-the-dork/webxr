const known=new Set(['confirm','cancel','invalid','press','tab_change','panel_open','panel_close','pause','resume','vehicle_select','toggle_on','toggle_off','purchase','refund','evolution_select','garage_tune','upgrade.select','reroll','banish','skip']);
export function uiCue(kind){if(!known.has(kind))return null;return {key:'ui.'+kind,gain:kind==='purchase'?1:.7,interval:.09,fallback:kind==='invalid'?'invalid':['cancel','refund','banish','pause','panel_close','toggle_off'].includes(kind)?'cancel':kind==='purchase'?'purchase':'confirm'}}
export function createInterfaceAudio(ctx,bus,asset){
 let voice=null;
 function stop(){if(!voice)return;const v=voice;voice=null;v.gain.gain.setTargetAtTime(0,ctx.currentTime,.06);try{v.source.stop(ctx.currentTime+.3)}catch{}}
 function update(menu){if(menu!=='garage'&&menu!=='vehicles'){stop();return}if(voice)return;const buffer=asset('amb_garage_bay_loop',8);if(!buffer)return;const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=buffer;source.loop=true;gain.gain.value=0;source.connect(gain);gain.connect(bus);const v={source,gain};voice=v;source.onended=()=>{source.disconnect();gain.disconnect();if(voice===v)voice=null};source.start();gain.gain.setTargetAtTime(.045,ctx.currentTime,.15)}
 return {update,stop,get active(){return !!voice}}
}
