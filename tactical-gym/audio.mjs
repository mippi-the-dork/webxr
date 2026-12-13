import {divineSoundPlan} from './hex-divine-fx.mjs?v=hex-126';
import {musicNotes,MUSIC_STEP_MS,MUSIC_VOICE_CAP} from './hex-music.mjs?v=hex-106';
import {projectileProfile} from './hex-projectile-motion.mjs?v=hex-95';
import {combatAudioLayers,materialFootsteps} from './hex-combat-audio.mjs?v=hex-96';
import {tacticalAccent} from './hex-combat-readability.mjs?v=hex-92';
import {terrainSoundKinds} from './hex-environment-effects.mjs?v=hex-85';
import {equipmentAccent,ambienceProfile} from './hex-soundscape.mjs?v=hex-106';
import {castProfile} from './hex-casting.mjs';
import {footstepSchedule} from './hex-locomotion.mjs';
import {impactSchedule} from './hex-impact-schedule.mjs';
import {soundVariation,mixGain,soundBus,prioritizeSounds} from './hex-audio-mix.mjs?v=hex-96';
// Original synthesized effects; no external audio assets or third-party services.
export const SOUND_VOLUME_KEY='webxr-tactical-sound-volume-v1';
export const MUSIC_VOLUME_KEY='webxr-tactical-music-volume-v1';
export function clampVolume(value){return Number.isFinite(value)?Math.max(0,Math.min(1,value)):1;}
export const SOUND_KEY='webxr-tactical-sound-v1';
export const SOUNDS={
 mireGather:{type:'noise',from:180,to:380,length:.18,gain:.055,attack:.045,filter:'bandpass'},
 mireBurst:{type:'noise',from:530,to:95,length:.23,gain:.085,attack:.012},
 mireDrip:{type:'sine',from:320,to:115,length:.11,gain:.032,attack:.008},
 colossusWind:{type:'noise',from:420,to:100,length:.18,gain:.065,attack:.03},
 colossusBlow:{type:'triangle',from:112,to:38,length:.24,gain:.12,attack:.004},
 colossusDebris:{type:'noise',from:850,to:85,length:.23,gain:.075,attack:.004},
 architectGather:{type:'triangle',from:130,to:220,length:.24,gain:.055,attack:.035},
 architectLift:{type:'triangle',from:90,to:195,length:.26,gain:.075,attack:.012},
 architectSink:{type:'triangle',from:160,to:48,length:.26,gain:.075,attack:.008},
 architectStone:{type:'noise',from:1400,to:160,length:.19,gain:.075,attack:.004},
 oathBrace:{type:'triangle',from:380,to:570,length:.18,gain:.055,attack:.012},
 oathSeal:{type:'sine',from:660,to:880,length:.23,gain:.05,attack:.009},
 oathBlock:{type:'triangle',from:780,to:240,length:.13,gain:.095,attack:.004},
 oathRing:{type:'sine',from:1040,to:720,length:.21,gain:.045,attack:.004},
 divineHammer:{type:'triangle',from:92,to:38,length:.27,gain:.10},
 divineRumble:{type:'noise',from:410,to:65,length:.28,gain:.09},
 divineTempo:{type:'sine',from:440,to:880,length:.24,gain:.07},
 divineBell:{type:'sine',from:880,to:1175,length:.32,gain:.055},
 divineStar:{type:'triangle',from:1600,to:390,length:.26,gain:.065},
 divineShimmer:{type:'sine',from:1047,to:1568,length:.3,gain:.045},
 divineGravity:{type:'sine',from:165,to:48,length:.32,gain:.085},
 divineVoid:{type:'triangle',from:110,to:55,length:.28,gain:.075},
 divineGenesis:{type:'triangle',from:130,to:392,length:.32,gain:.07},
 divineRebirth:{type:'sine',from:262,to:784,length:.38,gain:.07},
 bladeAir:{type:'noise',from:3400,to:950,length:.085,gain:.048,attack:.008,filter:'bandpass'},
 metalContact:{type:'triangle',from:1450,to:470,length:.09,gain:.07,attack:.003},
 shieldWind:{type:'noise',from:620,to:150,length:.10,gain:.05,attack:.018},
 shieldContact:{type:'triangle',from:125,to:48,length:.18,gain:.095,attack:.004},
 chainContact:{type:'triangle',from:1900,to:650,length:.13,gain:.054,attack:.003},
 projectileAir:{type:'noise',from:2600,to:1000,length:.09,gain:.036,attack:.008,filter:'bandpass'},
 arrowContact:{type:'noise',from:1900,to:380,length:.075,gain:.065,attack:.003},
 heavyContact:{type:'triangle',from:240,to:78,length:.14,gain:.095,attack:.003},
 stoneContact:{type:'noise',from:950,to:110,length:.14,gain:.08,attack:.004},
 magicContact:{type:'sine',from:920,to:380,length:.18,gain:.055,attack:.009},
 grassStep:{type:'noise',from:1200,to:370,length:.075,gain:.043,attack:.006},
 waterStep:{type:'noise',from:2200,to:650,length:.12,gain:.048,attack:.009},
 mudStep:{type:'noise',from:310,to:95,length:.11,gain:.05,attack:.015},
 stoneStep:{type:'triangle',from:390,to:105,length:.065,gain:.045,attack:.003},
 deploySettle:{type:'triangle',from:140,to:75,length:.16,gain:.055},
 victoryResolve:{type:'sine',from:660,to:880,length:.28,gain:.065},
 defeatResolve:{type:'triangle',from:165,to:82,length:.3,gain:.055},
 masonryBreak:{type:'noise',from:1150,to:140,length:.25,gain:.095},
 stoneSettle:{type:'triangle',from:105,to:42,length:.21,gain:.085},
 earthCollapse:{type:'noise',from:420,to:75,length:.24,gain:.09},
 waterSplash:{type:'noise',from:2200,to:550,length:.19,gain:.075},
 mudSquelch:{type:'noise',from:340,to:130,length:.16,gain:.06},
 soilBrush:{type:'noise',from:1200,to:360,length:.13,gain:.05},
 castGather:{type:'sine',from:220,to:610,length:.16,gain:.045},
 castDescend:{type:'triangle',from:460,to:145,length:.19,gain:.045},
 castMend:{type:'sine',from:392,to:660,length:.22,gain:.045},
 armorStep:{type:'triangle',from:650,to:180,length:.09,gain:.035},
 leatherStep:{type:'noise',from:850,to:230,length:.09,gain:.028},
 staffStep:{type:'triangle',from:370,to:145,length:.075,gain:.034},
 footstep:{type:'noise',from:460,to:100,length:.065,gain:.055},
 blade:{type:'noise',from:2600,to:520,length:.12,gain:.095},
 bash:{type:'triangle',from:180,to:65,length:.17,gain:.12},
 chain:{type:'noise',from:1900,to:450,length:.16,gain:.085},
 bow:{type:'triangle',from:1100,to:370,length:.095,gain:.09},
 bowHeavy:{type:'triangle',from:820,to:160,length:.2,gain:.13},
 stoneCast:{type:'triangle',from:280,to:90,length:.2,gain:.1},
 earthRise:{type:'triangle',from:65,to:170,length:.27,gain:.10},
 earthSink:{type:'triangle',from:175,to:55,length:.29,gain:.10},
 mudCast:{type:'noise',from:280,to:90,length:.19,gain:.085},
 chime:{type:'sine',from:520,to:940,length:.19,gain:.06},
 jump:{type:'triangle',from:220,to:460,length:.12,gain:.065},
 debris:{type:'noise',from:780,to:110,length:.18,gain:.09},
 armor:{type:'triangle',from:920,to:310,length:.11,gain:.085},
 bowTension:{type:'noise',from:2100,to:720,length:.095,gain:.045},
 multiImpact:{type:'noise',from:1150,to:180,length:.16,gain:.085},
 earthRumble:{type:'triangle',from:85,to:45,length:.28,gain:.09},
 shove:{type:'triangle',from:240,to:80,length:.18,gain:.12},
 collision:{type:'noise',from:600,to:95,length:.22,gain:.16},
 landing:{type:'triangle',from:130,to:65,length:.13,gain:.09},
 fallen:{type:'triangle',from:280,to:100,length:.24,gain:.08},
 heal:{type:'sine',from:440,to:880,length:.25,gain:.08},
 disruption:{type:'triangle',from:520,to:160,length:.22,gain:.08},
 arrival:{type:'triangle',from:260,to:390,length:.25,gain:.07},
 reward:{type:'sine',from:520,to:780,length:.27,gain:.09},
 select:{type:'sine',from:540,to:680,length:.075,gain:.06},
 move:{type:'triangle',from:180,to:110,length:.10,gain:.08},
 strike:{type:'noise',from:1200,to:360,length:.16,gain:.15},
 shot:{type:'triangle',from:720,to:260,length:.18,gain:.10},
 impact:{type:'noise',from:800,to:200,length:.13,gain:.13},
 fall:{type:'noise',from:350,to:85,length:.25,gain:.18},
 terrain:{type:'triangle',from:100,to:220,length:.28,gain:.12},
 guard:{type:'sine',from:740,to:420,length:.2,gain:.10},
 phase:{type:'sine',from:320,to:520,length:.15,gain:.08},
 victory:{type:'triangle',from:440,to:880,length:.33,gain:.10},
 tactical:{type:'sine',from:440,to:660,length:.13,gain:.055},
 systemic:{type:'triangle',from:220,to:660,length:.24,gain:.085},
 reassembly:{type:'sine',from:330,to:660,length:.38,gain:.08},
 defeat:{type:'triangle',from:330,to:98,length:.32,gain:.10}
};
// Boss layers replace overlapping generic launch/charge sounds, not consequential fall or death feedback.
export function bossSoundLayers(cues,impact){
 const role=cues.actorRole,action=cues.action,land=Math.max(0,impact);
 const at=(id,t)=>({id,at:Math.max(0,t)});
 if(role==='miresovereign'&&action==='bog')return [at('mireGather',.015),at('mireBurst',land),at('mireDrip',land+.09)];
 if(role==='miresovereign'&&action==='strike')return [at('mireBurst',land)];
 if(role==='drownedcolossus'&&action==='shove')return [at('colossusWind',.02),at('colossusBlow',land),...(['fall','collision','edge'].includes(cues.impact?.kind)?[at('colossusDebris',land+.055)]:[])];
 if(role==='fallenarchitect'&&['raise','lower'].includes(action))return [at('architectGather',.02),at(action==='raise'?'architectLift':'architectSink',land),at('architectStone',land+.07)];
 if(role==='oathkeeper'&&action==='brace')return [at('oathBrace',.025),at('oathSeal',land)];
 return [];
}
export function soundPlan(cues,events,moment=null){
 const out=[],add=(id,at=0)=>out.push({id,at});const timing=impactSchedule(cues),impact=timing.impact/1000;
 const boss=bossSoundLayers(cues,impact),replaceLaunch=boss.length>0&&!(cues.actorRole==='miresovereign'&&cues.action==='strike');if(replaceLaunch){for(const layer of boss)add(layer.id,layer.at);}else if(cues.fx?.sound&&SOUNDS[cues.fx.sound])add(cues.fx.sound,cues.shot?impact*projectileProfile(cues.fx.family).windup:0);else if(cues.action==='shove')add('shove');else if(cues.shot)add('shot');else if(cues.strike)add('strike');else if(cues.moves.some(m=>m.pushed))add('strike');else if(cues.terrain.length)add('terrain');else if(cues.moves.length)add('move');else if(cues.guard!==null)add('guard');
 if(!replaceLaunch)for(const layer of boss)add(layer.id,layer.at);if(cues.blocked?.some(b=>b.amount>0)){add('oathBlock',impact);add('oathRing',impact+.035);}const cast=castProfile(cues.action,cues.actorRole),divine=divineSoundPlan(cues.action,impact);if(divine.length){for(const layer of divine)add(layer.id,layer.at);}else if(cast&&!replaceLaunch)add(cast.sound,.025);
 if(events.some(e=>e.type==='guard'&&e.message.includes('blocks')))add('guard',.1);
 if(cues.heals?.length)add('heal',impact);if(cues.status?.some(e=>e.message.includes('loses 1 AP')))add('disruption',impact);
 if(cues.hits.length)add(events.some(e=>e.type==='fall')?'fall':events.some(e=>['collision','edge'].includes(e.type))?'collision':'impact',cues.impact?cues.impact.impact/1000:cues.shot ? .23 : cues.moves.some(m=>m.pushed) ? .26 : .12);if(cues.impact&&cues.moves.length&&!cues.hits.length)add('landing',cues.impact.impact/1000);if(cues.impact&&['fall','collision','edge','terrain'].includes(cues.impact.kind))add('debris',cues.impact.impact/1000+.06);if(cues.impact?.fallen)add('fallen',cues.impact.impact/1000+.12);
 if(cues.fx){for(const layer of combatAudioLayers(cues,impact))add(layer.id,layer.at);}if(cues.hits?.length>=2)add('multiImpact',impact+.045);if(cues.events?.some(e=>e.type==='aftershock'))add('debris',impact+.10);if(cues.fx?.family==='shield')add('armor',impact);if(cues.terrain?.length>1)add('earthRumble',impact);if((moment?.tier===2&&moment.kind!=='defense')||tacticalAccent(cues))add('tactical',impact+.08);else if(moment?.tier===3||cues.emphasis?.tier===3)add('systemic',impact+.10);
 for(const id of terrainSoundKinds(cues))add(id,impact+.025);
 const steps=footstepSchedule(cues.moves??[],cues.action,cues.impact?.duration??420),equipment=equipmentAccent(cues.actorKind,cues.action);for(const step of materialFootsteps(cues,steps))add(step.id,step.at);if(equipment&&cues.moves?.some(m=>!m.pushed))add(equipment,steps.length?steps[0]/1000:(cues.impact?.impact??150)/1000);
 if(cues.outcome==='victory'){add('victory',Math.max(.42,timing.duration/1000));if(cues.impact)add('victoryResolve',timing.duration/1000+.24);}else if(cues.outcome==='defeat'){add('defeat',Math.max(.42,timing.duration/1000));if(cues.impact)add('defeatResolve',timing.duration/1000+.24);}else if(events.some(e=>e.type==='phase'))add('phase',.05);
 return out;
}
export function createAudio({contextFactory=()=>new (globalThis.AudioContext||globalThis.webkitAudioContext)(),enabled=true,volume=1}={}){
 let context=null,master=null,noise=null,compressor=null,muted=!enabled,active=new Set(),serial=0,ambience=null,ambientSpec=null;volume=clampVolume(volume);
 function stopAmbience(){if(!ambience)return;const {source,filter,gain}=ambience;ambience=null;try{source.stop();}catch{}source.disconnect();filter.disconnect();gain.disconnect();}
 function syncAmbience(){if(!ambientSpec||muted||context?.state!=='running'){stopAmbience();return;}if(ambience){const now=context.currentTime;for(const [param,value] of [[ambience.filter.frequency,ambientSpec.frequency],[ambience.gain.gain,ambientSpec.level]]){if(typeof param.setTargetAtTime==='function')param.setTargetAtTime(value,now,.25);else param.value=value;}return;}try{const source=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain();source.buffer=noise;source.loop=true;filter.type='lowpass';filter.frequency.value=ambientSpec.frequency;gain.gain.value=ambientSpec.level;source.connect(filter);filter.connect(gain);gain.connect(master);source.start();ambience={source,filter,gain};}catch{stopAmbience();}}
 function stop(){stopAmbience();for(const source of active){try{source.stop();}catch{}}active.clear();}
 async function unlock(){
  if(muted)return false;
  try{
   if(!context){context=contextFactory();master=context.createGain();master.gain.value=.36*volume;if(typeof context.createDynamicsCompressor==='function'){compressor=context.createDynamicsCompressor();compressor.threshold.value=-18;compressor.knee.value=18;compressor.ratio.value=3;compressor.attack.value=.004;compressor.release.value=.12;master.connect(compressor);compressor.connect(context.destination);}else master.connect(context.destination);noise=context.createBuffer(1,Math.ceil(context.sampleRate*.3),context.sampleRate);const data=noise.getChannelData(0);let seed=17;for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[i]=(seed/4294967296)*2-1;}}
   if(context.state==='suspended')await context.resume();syncAmbience();return !muted&&context.state==='running';
  }catch{return false;}
 }
 function play(plan){if(muted||context?.state!=='running')return;const start=context.currentTime+.015;plan=prioritizeSounds(plan.filter(e=>SOUNDS[e.id]),16-active.size);
  for(const {id,at} of plan){const spec=SOUNDS[id];if(!spec||active.size>=16)continue;
   const t=start+Math.max(0,at),g=context.createGain(),bus=soundBus(id),variation=bus==='ui'?{pitch:1,gain:1}:soundVariation(id,++serial),near=plan.filter(e=>Math.abs(e.at-at)<.10).length,level=spec.gain*variation.gain*mixGain(near);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(level,t+(spec.attack??.012));g.gain.exponentialRampToValueAtTime(.0001,t+spec.length);g.connect(master);
   let src,filter=null;
   if(spec.type==='noise'){src=context.createBufferSource();src.buffer=noise;filter=context.createBiquadFilter();filter.type=spec.filter??'lowpass';filter.frequency.setValueAtTime(spec.from*variation.pitch,t);filter.frequency.exponentialRampToValueAtTime(spec.to*variation.pitch,t+spec.length);src.connect(filter);filter.connect(g);}
   else{src=context.createOscillator();src.type=spec.type;src.frequency.setValueAtTime(spec.from*variation.pitch,t);src.frequency.exponentialRampToValueAtTime(spec.to*variation.pitch,t+spec.length);src.connect(g);}
   active.add(src);src.onended=()=>{active.delete(src);src.disconnect();filter?.disconnect();g.disconnect();};src.start(t);src.stop(t+spec.length);
  }
 }
 return {unlock,play,setAmbience(tiles,scene='planning'){ambientSpec=Array.isArray(tiles)?ambienceProfile(tiles,scene):null;syncAmbience();},get volume(){return volume;},setVolume(value){volume=clampVolume(value);if(master)master.gain.value=.36*volume;},setEnabled(on){muted=!on;if(muted)stop();else syncAmbience();},suspend(){stop();if(context?.state==='running')context.suspend().catch(()=>{});},get enabled(){return !muted;}};
}

// Optional original ambient music. Independent context and persistence from combat effects.
export const MUSIC_KEY='webxr-tactical-music-v1';
export function createMusic({enabled=false,volume=1,contextFactory=()=>new (globalThis.AudioContext||globalThis.webkitAudioContext)()}={}){
 let context=null,master=null,timer=null,on=enabled,pending=null,step=0,scene='title';volume=clampVolume(volume);const active=new Set();
 function stop(){if(timer!==null)clearInterval(timer);timer=null;for(const source of active){try{source.stop();}catch{}}active.clear();}
 function note(){if(!on||context?.state!=='running')return;const notes=musicNotes(step++,scene);for(const n of notes){if(active.size>=MUSIC_VOICE_CAP)break;try{const t=context.currentTime+.02,osc=context.createOscillator(),gain=context.createGain();osc.type=n.type;osc.frequency.value=n.frequency;gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(n.gain,t+n.attack);gain.gain.exponentialRampToValueAtTime(.0001,t+n.length);osc.connect(gain);gain.connect(master);active.add(osc);osc.onended=()=>{active.delete(osc);osc.disconnect();gain.disconnect();};osc.start(t);osc.stop(t+n.length+.01);}catch{}}}
 async function unlock(){if(!on)return false;if(pending)return pending;pending=(async()=>{try{if(!context){context=contextFactory();master=context.createGain();master.gain.value=.35*volume;master.connect(context.destination);}if(context.state==='suspended')await context.resume();if(!on||context.state!=='running')return false;if(timer===null){note();timer=setInterval(note,MUSIC_STEP_MS);}return true;}catch{return false;}})();try{return await pending;}finally{pending=null;}}
 return {unlock,setScene(value){scene=value;},get volume(){return volume;},setVolume(value){volume=clampVolume(value);if(master)master.gain.value=.35*volume;},setEnabled(value){on=!!value;if(!on)stop();},suspend(){stop();if(context?.state==='running')context.suspend().catch(()=>{});},get enabled(){return on;}};
}
