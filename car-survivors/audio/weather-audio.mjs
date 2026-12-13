import {nightTheme} from '../night.mjs';
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const beds={training:'amb_training_loop','dead-end':'weather_wind_wasteland_loop','scrap-city':'amb_scrap_city_loop',terminal:'amb_terminal_loop',gridlock:'amb_gridlock_loop',final:'amb_final_core_loop'};
export function weatherMix(stage,speed){const rain=nightTheme(stage).rain,v=clamp((speed||0)/28);return {rain:rain<.6?'weather_rain_light_loop':rain>=1.25?'weather_rain_heavy_loop':'weather_rain_medium_loop',bed:beds[stage]||beds['dead-end'],rainGain:(.035+rain*.035)*(1+v*.35),bedGain:.032+v*.012,rate:.92+v*.18,windGain:.012+v*.035}}
export function createWeatherAudio(ctx,bus,asset){
 const loops=new Map(),retiring=new Set();let lastStage=null,lastCycle=-1,thunder=null,wasRunning=false;
 function retire(id){const v=loops.get(id);if(!v)return;loops.delete(id);retiring.add(v.src);if(retiring.size>3){const old=retiring.values().next().value;retiring.delete(old);try{old.stop()}catch{}}v.g.gain.setTargetAtTime(0,ctx.currentTime,.05);try{v.src.stop(ctx.currentTime+.24)}catch{}}
 function reset(){for(const id of [...loops.keys()])retire(id);if(thunder){try{thunder.stop()}catch{}thunder=null}lastStage=null;lastCycle=-1;wasRunning=false}
 function loop(id,gain,rate){let v=loops.get(id);if(!v){const buffer=asset(id,12);if(!buffer)return;const src=ctx.createBufferSource(),g=ctx.createGain();src.buffer=buffer;src.loop=true;src.playbackRate.value=rate;g.gain.value=0;src.connect(g);g.connect(bus);v={src,g};src.onended=()=>{retiring.delete(src);src.disconnect();g.disconnect();if(loops.get(id)===v)loops.delete(id)};src.start();loops.set(id,v)}v.g.gain.setTargetAtTime(gain,ctx.currentTime,.16);v.src.playbackRate.setTargetAtTime(rate,ctx.currentTime,.18)}
 function update(s,running){
  if(!running){if(wasRunning)reset();return}
  const stage=s.rules.stage,m=weatherMix(stage,s.p.velocity),t=s.time||0,cycle=Math.floor(t/19),wanted=new Set([m.rain,m.bed,'weather_wind_wasteland_loop']);
  if(lastStage!==stage){reset();lastStage=stage;lastCycle=cycle;asset('weather_thunder_distant',10)}
  wasRunning=true;
  for(const id of [...loops.keys()])if(!wanted.has(id))retire(id);
  loop(m.rain,m.rainGain,m.rate);loop(m.bed,m.bedGain,1);if(m.bed!=='weather_wind_wasteland_loop')loop('weather_wind_wasteland_loop',m.windGain,m.rate);
  if(cycle!==lastCycle){lastCycle=cycle;if(t%19<.5&&stage!=='training'&&!thunder){const b=asset('weather_thunder_distant',10);if(b){const src=ctx.createBufferSource(),g=ctx.createGain();src.buffer=b;g.gain.value=stage==='final'?.095:.055;src.connect(g);g.connect(bus);thunder=src;src.onended=()=>{src.disconnect();g.disconnect();if(thunder===src)thunder=null};src.start(ctx.currentTime+.3)}}}
 }
 return {update,reset,stats:()=>({loops:loops.size,retiring:retiring.size,thunder:!!thunder})}
}
