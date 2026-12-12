// Presentation-only stone artwork. Identity is stable across every inventory and reward.
const PALETTES={v:['#527d92','#c9e0e8','#24485d'],r:['#53876b','#d5e6bd','#294e3d'],g:['#8870a0','#e2d4ed','#49385e'],curse:['#97534e','#f4c7a3','#492c39']};
const RARITY={common:1,uncommon:2,rare:3,epic:4,legendary:5,god:6};
const SHAPES=['M27 4L47 14 47 38 27 51 7 38 7 14Z','M8 8L38 5 49 29 33 51 6 41Z','M27 4L43 18 48 36 27 50 6 36 11 18Z','M15 5L39 5 49 25 39 46 15 46 5 25Z','M13 8L35 5 48 18 43 42 25 50 7 34 6 19Z','M24 4L43 12 49 32 33 49 12 45 5 24Z','M10 10L38 7 48 27 38 47 15 49 5 30Z','M26 4L47 20 42 43 25 51 7 40 5 18Z','M8 14L24 5 44 10 50 30 32 49 11 43Z','M17 5L39 9 48 31 34 48 13 44 5 25Z'];
const GLYPHS={lancer:'M13 40L39 14 42 12 40 23 20 43M14 33L24 43',duelist:'M13 14L40 41M40 14L13 41M13 14L16 24M40 14L30 17',berserker:'M27 13V43M27 15Q10 12 12 29L27 25Q44 12 42 29L27 25',warlord:'M16 43V12L40 17 34 27 16 23',sentinel:'M14 42V17L27 10 40 17V42M20 21V36M34 21V36',scout:'M27 12L38 42 27 35 16 42ZM27 12V35',elementalist:'M27 12Q13 26 18 36Q27 46 36 36Q42 27 27 12ZM27 26L23 35 32 35Z',runesmith:'M13 17H41L33 28H29V38H35V43H19V38H25V28H21Z',
 blade:'M17 36L36 17 39 13 35 25 21 39M14 28L28 42M13 41L19 35',
 shield:'M27 13L39 18V29Q39 37 27 43Q15 37 15 29V18ZM27 19V36M21 27H33',
 bow:'M20 14Q43 27 20 40L20 14M12 27H41M35 22L41 27 35 32',
 terrain:'M12 35L21 26 28 31 38 18 43 35ZM16 40H39',
 move:'M14 34L23 25 17 25M23 25V32M27 24L38 13M31 13H38V20M28 39L41 26',
 heal:'M23 14H31V23H40V31H31V40H23V31H14V23H23Z',
 energy:'M29 12L15 29H26L23 43 40 24H29Z',
 impact:'M14 16L24 24M40 16L32 24M14 39L24 32M40 39L32 32M27 13V20M27 35V42M23 24L32 23 33 32 24 33Z',
 link:'M22 21L17 16Q10 16 12 24L22 34Q29 38 33 31M32 33L37 38Q44 38 42 30L32 20Q25 16 21 23M22 32L32 22',
 aim:'M27 15A12 12 0 1 0 27 39A12 12 0 1 0 27 15M27 10V21M27 33V44M10 27H21M33 27H44',
 rune:'M27 13L40 27 27 41 14 27ZM27 19V35M21 27H33',
 mud:'M12 19Q20 13 27 19T42 19M12 27Q20 21 27 27T42 27M12 35Q20 29 27 35T42 35'
};
const GROUPS=[
 ['heal',/heal|mend|restor|life|aid|intercede|siphon|rescue/i],
 ['energy',/tempo|reserve|\bap\b|rally|command|challenge|disrupt/i],
 ['shield',/shield|guard|aegis|brace|sentinel|fortress|bulwark|ward|anchor|barrier/i],
 ['mud',/mud|mire|bog|trap|snare|clearmud|pinning/i],
 ['link',/exchange|transpose|shared|link|crossfire|coverfire|followthrough|formation/i],
 ['move',/march|stride|step|walk|path|leap|dash|scout|surefoot|pursuit|reposition/i],
 ['aim',/sight|aim|eye|sniper|marksman|perfect shot|reach/i],
 ['impact',/shove|impact|hammer|aftershock|collision|ledge|break|sweep|whirlwind|cleave|pulse|tremor/i],
 ['bow',/shot|bow|arrow|volley|ricochet|tether|flare|scatter/i],
 ['blade',/edge|blade|strike|lance|duel|berserk|execution|frenzy|hook|riposte/i],
 ['terrain',/earth|fault|rift|uplift|lower|raise|landslide|fracture|subsidence|level|terraform|excavate|stone path/i]
];
function hash(id){let h=2166136261;for(const ch of id){h=Math.imul(h^ch.charCodeAt(0),16777619);}return h>>>0;}
export function stoneDesign(id,mod){
 const h=hash(id),curse=Boolean(mod.curse),rarity=mod.rarity??'common';
 const family=GROUPS.find(([,re])=>re.test(id+' '+mod.name))?.[0]??(mod.unit==='v'?'blade':mod.unit==='r'?'bow':'rune');
 return {shape:SHAPES[h%SHAPES.length],glyph:GLYPHS[mod.job?Object.keys(GLYPHS).find(k=>['lancer','duelist','berserker','warlord','sentinel','scout','elementalist','runesmith'].includes(k)&&mod.name.toLowerCase().includes(k))??family:family],family,palette:rarity==='god'?['#34265b','#fff3b0','#100e27']:PALETTES[curse?'curse':mod.unit]??PALETTES.g,rank:RARITY[rarity]??1,curse,job:Boolean(mod.job),ability:Boolean(mod.ability),mark:h%4096,facet:(h>>>12)%3};
}
export function stoneArtwork(id,mod){
 const d=stoneDesign(id,mod),[base,light,dark]=d.palette;
 const pips=Array.from({length:d.rank},(_,i)=>'<circle cx="'+(27+(i-(d.rank-1)/2)*5)+'" cy="55" r="1.6" fill="'+(d.rank===5?'#a46b25':'#345451')+'"/>').join('');
 const marks=Array.from({length:12},(_,i)=>{const angle=(i*30-90)*Math.PI/180,x=27+20*Math.cos(angle),y=27+20*Math.sin(angle);return d.mark&(1<<i)?'<circle cx="'+x.toFixed(2)+'" cy="'+y.toFixed(2)+'" r="0.85" fill="'+light+'"/>':'';}).join('');
 const facet=['M10 14L25 9 16 24 9 34Z','M38 12L45 24 39 39 34 30Z','M13 39L24 44 38 40 29 47 17 46Z'][d.facet];
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 54 59" class="stone-art" aria-hidden="true" focusable="false"><path d="'+d.shape+'" fill="'+base+'" stroke="'+dark+'" stroke-width="2" stroke-linejoin="round"/><path d="'+facet+'" fill="'+light+'" opacity=".42"/><path d="M27 10L44 27 27 44 10 27Z" fill="'+dark+'" opacity=".34"/><path d="'+d.glyph+'" fill="none" stroke="'+light+'" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'+marks+(d.curse?'<path d="M39 7L34 17 40 23 35 31 43 41" fill="none" stroke="#492c39" stroke-width="2.2"/>':'')+(d.job?'<path d="M4 8L9 2 14 8 9 14Z" fill="#e9cc88" stroke="#514637"/>':'')+(d.ability?'<path d="M43 3L46 8 51 9 47 13 48 18 43 15 38 18 39 13 35 9 40 8Z" fill="#f1dfb1" stroke="#514637"/>':'')+(d.rank===6?'<path d="M27 1L31 8 27 14 23 8ZM27 45L31 50 27 54 23 50ZM2 27L8 23 13 27 8 31ZM41 27L46 23 52 27 46 31Z" fill="#fff3b0" stroke="#b487dc"/><circle cx="27" cy="27" r="24" fill="none" stroke="#d9b5ff" stroke-width="1.5" stroke-dasharray="2 3"/>':'')+pips+'</svg>';
}
