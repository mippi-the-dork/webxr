export const AUDIO_CAP=64;
export function sound(s,kind,x=s.p.x,z=s.p.z){const q=s.audioEvents??=[];if(q.length<AUDIO_CAP)q.push({kind,x,z})}
export function drainSounds(s){const q=s.audioEvents||[];s.audioEvents=[];return q}
export function audioVolume(v,fallback){return typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.min(1,v)):fallback}
export const defaults={master:.65,engine:.45,effects:.65,music:.25,muted:false};
export function sanitizeAudio(raw){return {...Object.fromEntries(Object.keys(defaults).filter(k=>k!=='muted').map(k=>[k,audioVolume(raw?.[k],defaults[k])])),muted:raw?.muted===true}}
export function loadAudio(storage){try{return sanitizeAudio(JSON.parse(storage.getItem('wreckoning-audio-v1')))}catch{return {...defaults}}}
export function saveAudio(storage,v){try{storage.setItem('wreckoning-audio-v1',JSON.stringify(sanitizeAudio(v)))}catch{}}
