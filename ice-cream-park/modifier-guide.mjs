import {WAVES,coneSpec} from './sim.mjs?v=20261208-25';
export const MODIFIER_LESSONS={
 slow:['Slow cones · ½×','The stopwatch is the cone’s speed, not the game’s playback speed. Move half a tile per beat. At halfway, the cone counts as being on the next tile. A stand may reach the same cone again four beats later.'],
 fast:['Fast cones · 2×','The stopwatch is the cone’s speed. Move two tiles every beat. Place stands to catch the cone on every other tile.'],
 loaded:['Preloaded cones','IN shows what is already on the cone. Only add or remove what is needed.'],
 mixed:['Mixed orders · 1, 2…','The cone order shows which recipe arrives at the entrance next: 1, 2, and so on. Build one layout that works for all of them.'],
 shifted:['Different entry beats','A cone enters on the beat shown in its order. Path arrows show the normal 1× rhythm starting on beat 1.'],
 lane:['Two paths','Path A goes from green to pink. Path B goes from blue to orange. Match them to the order. When you can choose, tap Path A or Path B above Start Order.']
};
export function modifiersFor(w){
 const specs=Array.from({length:w.count},(_,i)=>coneSpec(w,i));
 return Object.keys(MODIFIER_LESSONS).filter(k=>({slow:specs.some(s=>s.pace===.5),fast:specs.some(s=>s.pace===2),loaded:specs.some(s=>s.stack.length),mixed:new Set(specs.map(s=>JSON.stringify(s))).size>1,shifted:specs.some(s=>s.phase!==1),lane:specs.some(s=>s.route===1)||w.inputs?.some(s=>s.route==='choice')}[k]));
}
export function lessonsThrough(wave){return [...new Set(WAVES.slice(0,wave+1).flatMap(modifiersFor))];}
const KEY='ice-cream-park-modifiers-v1';
export function loadModifiers(storage){try{const v=JSON.parse(storage?.getItem(KEY));return Array.isArray(v)?v.filter(k=>k in MODIFIER_LESSONS):[];}catch{return [];}}
export function markModifiers(storage,seen,keys){const next=[...new Set([...seen,...keys])];try{storage?.setItem(KEY,JSON.stringify(next));}catch{}return next;}

// Same stopwatch motif as the global playback speed control, but describes cone pace.
export function orderSpeedMarkup(pace){const value=pace===.5?'½×':pace===2?'2×':'1×',description=pace===.5?'Half speed cone':pace===2?'Double speed cone':'Normal speed cone';return '<span class="order-speed" title="'+description+'" aria-label="'+description+'"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="14" r="8"/><path d="M12 6V2m-3 0h6m4 5 2-2m-9 5v4l3 2"/></svg>'+value+'</span>';}

// IN always names the cone itself, even before any scoops are present.
export function orderInputMarkup(stack,shape){
 const cone='<span class="order-cone" role="img" aria-label="Cone" title="'+(stack.length?'Incoming cone':'Empty incoming cone')+'"><svg viewBox="0 0 20 22" aria-hidden="true"><path d="M2.5 5.5 9.3 20q.7 1.4 1.4 0l6.8-14.5Z" fill="#e7b574" stroke="#99643d" stroke-width="1.2" stroke-linejoin="round"/><path d="m5 8 9 5M7 13l4.7 3m3-8-8.4 5M13 13l-4.1 2.5" fill="none" stroke="#b88047" stroke-width=".9" stroke-linecap="round"/><ellipse cx="10" cy="5.5" rx="7.5" ry="3.1" fill="#f5d49e" stroke="#99643d" stroke-width="1.2"/><ellipse cx="10" cy="5.3" rx="4.8" ry="1.45" fill="#c18c52"/></svg></span>';
 return '<span class="order-input-label">IN '+cone+'</span>'+stack.map(shape).join('');
}

// All cone types have an entry beat, including unshifted cones on Beat 1.
export function orderEntryBeatMarkup(phase,route,label='Beat'){
 const path=route===1?'b':'a';
 return '<span class="order-entry-beat path-'+path+'" title="Enters on beat '+phase+'" aria-label="Enters on beat '+phase+', Path '+path.toUpperCase()+'">'+label+' '+phase+' <svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M2 8h11m-5-5 5 5-5 5"/></svg></span>';
}
