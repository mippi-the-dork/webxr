// Stream one full song per stage. No full-track PCM decoding or unrelated song downloads.
export const stageTracks=Object.freeze({
 training:{title:'Ignition Protocol',file:'Ignition Protocol.mp3',lufs:-15.5,duration:208.2},
 'dead-end':{title:'No Road Home',file:'No Road Home.mp3',lufs:-16.2,duration:211.56},
 'scrap-city':{title:'Teeth of the Machine',file:'Teeth of the Machine.mp3',lufs:-15,duration:202.824},
 terminal:{title:'Beyond the Redline',file:'Beyond the Redline.mp3',lufs:-15.1,duration:222.432},
 gridlock:{title:'No Escape',file:'No Escape.mp3',lufs:-15.7,duration:201.6},
 final:{title:'Engines of Extinction',file:'Engines of Extinction.mp3',lufs:-14.9,duration:253.2}
});
export const trackGain=track=>10**((-16-track.lufs)/20);
export function createStageMusic(ctx,bus,{makeMedia=()=>new Audio()}={}){
 let media=null,source=null,gain=null,stage=null,run=null,state='idle',wanted=false,attempt=null,generation=0;
 function clear(){generation++;wanted=false;if(media){media.pause();media.removeAttribute('src');media.load()}source?.disconnect();gain?.disconnect();media=null;source=null;gain=null;attempt=null;state='idle'}
 function select(id,token){
  if(stage===id&&run===token)return;
  clear();stage=id;run=token;const track=stageTracks[id];if(!track){state='unavailable';return}
  try{const m=makeMedia();media=m;m.preload='metadata';m.loop=true;source=ctx.createMediaElementSource(m);gain=ctx.createGain();gain.gain.value=trackGain(track);source.connect(gain);gain.connect(bus);
   m.addEventListener('error',()=>{if(media===m){state='unavailable';m.pause()}});
   m.addEventListener('playing',()=>{if(media===m&&wanted&&state!=='unavailable')state='playing'});
   m.addEventListener('waiting',()=>{if(media===m&&wanted&&state!=='unavailable')state='loading'});
   state='loading';m.src=new URL('./music/'+track.file,import.meta.url).href;
  }catch{clear();state='unavailable'}
 }
 function update(id,token,play){
  if(!play){wanted=false;if(media&&!media.paused)media.pause();if(state==='playing'||state==='loading')state='paused';return false}
  select(id,token);wanted=true;if(!media||state==='unavailable')return false;
  if(media.paused&&!attempt){const m=media,g=generation;state='loading';try{attempt=Promise.resolve(m.play()).then(()=>{if(g===generation&&media===m){if(!wanted)m.pause();else if(state!=='unavailable'&&m.readyState>=3)state='playing'}}).catch(e=>{if(g===generation&&media===m){state=e?.name==='AbortError'?'paused':'unavailable'}}).finally(()=>{if(g===generation)attempt=null})}catch{state='unavailable'}}
  return state==='playing'&&!media.paused;
 }
 function reset(){clear();stage=null;run=null}
 return {update,reset,get state(){return state},get fallback(){return state==='unavailable'},get stage(){return stage}};
}
