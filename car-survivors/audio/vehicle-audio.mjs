import {chassis} from '../chassis.mjs';
const familyMap={muscle:'muscle',van:'light',monster:'diesel',bus:'diesel',tank:'diesel',bike:'bike',buggy:'light',truck:'diesel',limo:'muscle',racer:'sport',utility:'diesel',hover:'experimental'};
export function engineFamily(id){return ['experimental-prototype','lunar-rover','remote-controlled-car'].includes(id)?'experimental':familyMap[chassis(id).family]||'muscle'}
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const modes=['idle_loop','low_loop','mid_loop','high_loop'];
export function engineMix(s){
 const speed=Math.max(0,s.p.velocity||0),rev=clamp(s.p.powertrain?.rev??(speed/28+(s.boosting?.12:0))),load=clamp(s.p.powertrain?.load??.5),pos=rev*3,i=Math.min(2,Math.floor(pos)),t=pos-i;
 return {family:engineFamily(s.vehicle||s.p.chassisId),speed,rev,load,rate:.84+rev*.36+load*.08,engineGain:.11+.10*load,weights:[[modes[i],1-t],[modes[i+1],t]].filter(([,w])=>w>.015),nitro:s.boosting?.11:0,tires:clamp(speed/20)*.065,rattle:clamp((.35-s.p.hp/Math.max(1,s.stats?.hp||100))/.35)*.07,brake:clamp(s.p.visual?.brake||0),turn:Math.abs(s.p.visual?.turn||0)};
}
export function createVehicleAudio(ctx,bus,asset){
 const loops=new Map(),shots=new Set(),retiring=new Set();let family=null,previous=null,brakeAt=-Infinity,skidAt=-Infinity;
 function retire(id){const v=loops.get(id);if(!v)return;loops.delete(id);retiring.add(v.src);if(retiring.size>5){const old=retiring.values().next().value;retiring.delete(old);try{old.stop()}catch{}}const now=ctx.currentTime;v.g.gain.setTargetAtTime(0,now,.025);try{v.src.stop(now+.15)}catch{}}
 function loop(id,volume,rate=1){
  let v=loops.get(id);if(!v){const b=asset(id,75);if(!b)return false;const src=ctx.createBufferSource(),g=ctx.createGain();src.buffer=b;src.loop=true;src.playbackRate.value=rate;g.gain.value=0;src.connect(g);g.connect(bus);v={src,g};src.onended=()=>{retiring.delete(src);src.disconnect();g.disconnect();if(loops.get(id)===v)loops.delete(id)};src.start();loops.set(id,v)}
  v.g.gain.setTargetAtTime(volume,ctx.currentTime,.045);v.src.playbackRate.setTargetAtTime(rate,ctx.currentTime,.06);return true
 }
 function shot(id,volume=.17){const b=asset(id,90);if(!b)return false;if(shots.size>=2){const old=shots.values().next().value;shots.delete(old);try{old.stop()}catch{}}const src=ctx.createBufferSource(),g=ctx.createGain();src.buffer=b;g.gain.value=volume;src.connect(g);g.connect(bus);shots.add(src);src.onended=()=>{shots.delete(src);src.disconnect();g.disconnect()};src.start();return true}
 function reset(){for(const id of [...loops.keys()])retire(id);for(const src of shots){try{src.stop()}catch{}}shots.clear();previous=null;family=null;brakeAt=skidAt=-Infinity}
 function update(s,running){
  if(!running){for(const id of [...loops.keys()])retire(id);for(const src of shots){try{src.stop()}catch{}}shots.clear();previous=null;return {sampled:0,noise:0,transition:false,boost:false}}
  const m=engineMix(s),prefix='eng_'+m.family+'_',wanted=new Set();if(family!==m.family){reset();family=m.family;for(const mode of [...modes,'crank_loop','start','shutdown'])asset(prefix+mode,70);for(const id of ['veh_nitro_loop','veh_nitro_ignite','veh_nitro_end','veh_tires_asphalt_loop','veh_low_durability_loop','veh_brake_squeal','veh_tires_skid'])asset(id,55)}
  let sampled=0,noise=0,transition=false,boost=false;
  function use(id,gain,rate=1){if(gain<=0)return false;wanted.add(id);return loop(id,gain,rate)}
  if(s.engine==='cranking'){if(use(prefix+'crank_loop',.13))sampled=1}
  else if(s.engine!=='off'){for(const [mode,w] of m.weights)if(use(prefix+mode,m.engineGain*Math.sqrt(w),m.rate))sampled+=w}
  if(use('veh_nitro_loop',m.nitro,1+m.rev*.15))noise=Math.max(noise,.7);
  if(use('veh_tires_asphalt_loop',m.tires,.75+clamp(m.speed/20)*.5))noise=Math.max(noise,.4);
  use('veh_low_durability_loop',m.rattle);
  if(previous){if(previous.engine!==s.engine){if(s.engine==='off')transition=shot(prefix+'shutdown');else if(s.engine==='running')transition=shot(prefix+'start');else transition=sampled>0}
   if(s.boosting!==previous.boosting)boost=shot(s.boosting?'veh_nitro_ignite':'veh_nitro_end');
   if(m.speed>4&&m.brake>.5&&previous.brake<=.5&&ctx.currentTime-brakeAt>.8){brakeAt=ctx.currentTime;shot('veh_brake_squeal',.1)}
   if(m.speed>7&&m.turn>.27&&previous.turn<=.27&&ctx.currentTime-skidAt>1.2){skidAt=ctx.currentTime;shot('veh_tires_skid',.1)}
  }
  previous={engine:s.engine,boosting:!!s.boosting,brake:m.brake,turn:m.turn};
  for(const id of [...loops.keys()])if(!wanted.has(id))retire(id);
  return {sampled:clamp(sampled),noise,transition,boost};
 }
 return {update,reset,stats:()=>({loops:loops.size,retiring:retiring.size,shots:shots.size,family})};
}
