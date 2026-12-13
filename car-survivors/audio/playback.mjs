import {createRenderService} from '../../shared/procedural-audio/render-service.mjs';
import {listPresets,SAMPLE_RATE} from '../../shared/procedural-audio/index.mjs';
import {eventPreset,semanticEvent} from './event-registry.mjs';
const catalog=listPresets(),byId=new Map();
for(const a of catalog){if(!byId.has(a.assetId))byId.set(a.assetId,[]);byId.get(a.assetId).push(a)}
// No late playback: a cache miss warms a future event and immediately falls back.
export function createPlayback(ctx,buses,{renderer=createRenderService({maxBytes:16*1024*1024}),maxVoices=12,maxBuffers=8*1024*1024}={}){
 const buffers=new Map(),active=new Set(),last=new Map(),cursor=new Map(),requests=new Set(),retry=new Map();
 let bytes=0,peakActive=0,bufferHits=0,bufferMisses=0,evictions=0,played=0,misses=0,dropped=0,stolen=0,failures=0,closed=false;
 const release=v=>{if(!active.delete(v))return;v.source.disconnect();v.gain.disconnect();v.pan?.disconnect()};
 function stop(v){try{v.source.stop()}catch{}release(v)}
 function warm(path,priority){if(closed||requests.has(path)||renderer.peek(path)||ctx.currentTime<(retry.get(path)??0))return;requests.add(path);renderer.request(path,priority).then(()=>retry.delete(path),()=>{failures++;retry.set(path,ctx.currentTime+5)}).finally(()=>requests.delete(path))}
 function getBuffer(path){const cached=buffers.get(path);if(cached){bufferHits++;buffers.delete(path);buffers.set(path,cached);return cached.buffer}bufferMisses++;const pcm=renderer.peek(path);if(!pcm)return null;const size=pcm.channels.reduce((n,c)=>n+c.byteLength,0);if(size>maxBuffers)return null;while(bytes+size>maxBuffers&&buffers.size){const key=buffers.keys().next().value;bytes-=buffers.get(key).size;buffers.delete(key);evictions++}try{const buffer=ctx.createBuffer(pcm.channels.length,pcm.channels[0].length,SAMPLE_RATE);pcm.channels.forEach((c,i)=>buffer.copyToChannel(c,i));buffers.set(path,{buffer,size});bytes+=size;return buffer}catch{failures++;return null}}
 function play(kind,atten=1,panValue=0,options={}){
  if(closed||ctx.state!=='running')return 'fallback';
  const key=semanticEvent(kind),e=eventPreset(key);if(!e?.preset||e.bus!=='effects')return 'fallback';
  const bus=options.bus==='interface'&&buses.interface?buses.interface:buses.effects;const choices=byId.get(e.preset)||[];if(!choices.length)return 'fallback';
  const now=ctx.currentTime,interval=options.interval??(e.priority<=30?.075:.055);if(now-(last.get(key)??-Infinity)<interval){dropped++;return 'suppressed'}
  const i=cursor.get(key)||0;const preset=choices[i%choices.length];let buffer=getBuffer(preset.relPath);
  if(!buffer){warm(preset.relPath,e.priority);for(const a of choices){if(a===preset)continue;buffer=getBuffer(a.relPath);if(buffer)break}if(!buffer){misses++;return 'fallback'}}
  if(active.size>=maxVoices){const weakest=[...active].sort((a,b)=>a.priority-b.priority||a.start-b.start)[0];if(weakest.priority>=e.priority){dropped++;return 'suppressed'}stop(weakest);stolen++}
  const source=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createStereoPanner?.();source.buffer=buffer;if(source.playbackRate)source.playbackRate.value=Math.max(.65,Math.min(1.5,options.rate||1));gain.gain.value=Math.max(0,Math.min(1.25,atten))*e.gain*.55;source.connect(gain);if(pan){pan.pan.value=Math.max(-1,Math.min(1,panValue));gain.connect(pan);pan.connect(bus)}else gain.connect(bus);
  const v={source,gain,pan,priority:e.priority,start:now,interface:options.bus==='interface'};active.add(v);peakActive=Math.max(peakActive,active.size);source.onended=()=>release(v);try{source.start()}catch{release(v);return 'fallback'}last.set(key,now);cursor.set(key,i+1);played++;return 'played'
 }
 function preload(kinds){for(const kind of kinds){const e=eventPreset(kind);if(e?.preset){const a=byId.get(e.preset)?.[0];if(a)warm(a.relPath,e.priority)}}}
 function asset(id,priority=60){const a=byId.get(id)?.[0];if(!a)return null;const buffer=getBuffer(a.relPath);if(!buffer)warm(a.relPath,priority);return buffer}
 function overlay(id,atten,panValue,key,interval=.5){const now=ctx.currentTime;if(now-(last.get(key)??-Infinity)<interval||active.size>=maxVoices-2)return false;const buffer=asset(id,22);if(!buffer)return false;const source=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createStereoPanner?.();source.buffer=buffer;gain.gain.value=Math.min(.14,Math.max(0,atten));source.connect(gain);if(pan){pan.pan.value=Math.max(-1,Math.min(1,panValue));gain.connect(pan);pan.connect(buses.effects)}else gain.connect(buses.effects);const v={source,gain,pan,priority:18,start:now};active.add(v);peakActive=Math.max(peakActive,active.size);source.onended=()=>release(v);try{source.start()}catch{release(v);return false}last.set(key,now);return true}
 function stopAll(keepInterface=false){for(const v of [...active])if(!keepInterface||!v.interface)stop(v);if(!keepInterface)last.clear()}
 function close(){closed=true;stopAll();buffers.clear();bytes=0;renderer.close()}
 return {play,preload,asset,overlay,stopAll,close,stats:()=>({active:active.size,peakActive,bytes,bufferHits,bufferMisses,evictions,pending:requests.size,played,misses,dropped,stolen,failures,renderer:renderer.stats()})}
}
