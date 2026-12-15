// Tactical preview primitives from the combat engine's actual prediction.
const LABEL_PRIORITY={lethal:0,hazard:1,damage:2,revive:3,heal:4,refund:4,guard:4,raise:5,lower:5,surface:5,terrain:5,landing:6,elevation:7,target:8};
export function tacticalPreview(s,id,mode,target,p){const actor=s.units.find(u=>u.id===id),travel=['move','reposition','climb','leap','dash'].includes(mode),ranged=['shoot','snipe','pebble','volley','pinning','tether','flare','scatter','siphon'].includes(mode),lines=[],sites=new Map(),labelKinds=new Map();const site=(pos,kind,label)=>{if(Number.isInteger(pos)&&s.tiles[pos]){const a=sites.get(pos)??{pos,kinds:[],labels:[]};if(!a.kinds.includes(kind))a.kinds.push(kind);if(label&&!a.labels.includes(label)){a.labels.push(label);labelKinds.set(pos+':'+label,kind);}sites.set(pos,a);}};
 if(p.path.length>1){for(let i=1;i<p.path.length;i++){const from=p.path[i-1],to=p.path[i],delta=s.tiles[to].h-s.tiles[from].h;lines.push({from,to,kind:travel?'move':ranged?'ranged':'attack',delta:travel?delta:0});if(travel&&delta)site(to,'elevation',(delta>0?'+':'')+delta+' level');}}
 for(const m of p.moves){if(s.units.find(u=>u.id===m.id)?.hp===0)continue;if(m.id!==id||!travel){lines.push({from:m.from,to:m.to,kind:'displace',delta:s.tiles[m.to].h-s.tiles[m.from].h});const drop=s.tiles[m.from].h-s.tiles[m.to].h;site(m.to,'landing',drop>1?'Landing · drop '+drop:'Landing');}}
 const damage=new Map();for(const d of p.details){const unit=s.units.find(u=>u.id===d.id);if(!unit)continue;const pos=p.moves.find(m=>m.id===d.id)?.to??unit.pos,entry=damage.get(pos)??{amount:0,units:new Map()};entry.amount+=d.amount;const previous=entry.units.get(d.id)??{hp:unit.hp,amount:0};previous.amount+=d.amount;entry.units.set(d.id,previous);damage.set(pos,entry);}
 for(const [pos,d] of damage){for(const [id,v] of d.units){const u=s.units.find(x=>x.id===id),friendly=!!actor?.team&&u.team===actor.team;site(pos,'damage',(friendly?'Ally ':'')+'−'+v.amount+' HP');if(v.amount>=v.hp)site(pos,'lethal',friendly?'Ally falls':'Defeat predicted');}}
 for(const t of p.terrain){
  const delta=t.to-t.from;
  if(delta)site(t.pos,delta>0?'raise':'lower',(delta>0?'Raise +':'Lower ')+delta+' · '+t.from+' → '+t.to);
  if(t.fromSurface!==t.toSurface)site(t.pos,'surface',t.fromSurface+' → '+t.toSurface);
  site(t.pos,'terrain',!delta&&t.fromSurface===t.toSurface?(t.wall?'Wall created':s.tiles[t.pos].wall&&!t.wall?'Wall removed':'Terrain change'):'');
 }
 for(const e of p.impacts){if(e.type==='fall')site(e.target??target,'hazard','Fall');if(e.type==='collision'||e.type==='edge'){const victim=s.units.find(u=>u.id===e.id);site(victim?.pos??target,'hazard',e.type==='collision'?'Blocked push':'Edge impact');}}
 // Support consequences come from the same simulated events as damage.
 for(const e of p.impacts){
  const u=s.units.find(v=>v.id===e.id),pos=e.target??u?.pos;
  if(e.type==='heal'&&e.amount>0){
   if(u?.hp===0)site(pos,'revive','Revive · '+e.amount+' HP');
   else site(pos,'heal','+'+e.amount+' HP');
   if(mode==='intercede'&&actor)site(actor.pos,'hazard','Transfer −'+e.amount+' HP');
  }
  if(e.type==='refund'&&e.amount>0)site(pos,'refund','+'+e.amount+' AP');
  if(e.type==='guard'&&['guard','brace'].includes(mode))site(pos,'guard',mode==='brace'?'Braced':'Guarded');
 }
 const lanes=new Map();
 for(const l of p.laneChanges??[]){const kind=l.kind==='opened'?'opened':'closed',key=[l.from,l.to,kind,l.team].join(':');if(!lanes.has(key))lanes.set(key,{from:l.from,to:l.to,kind,delta:0,team:l.team});}
 for(const l of lanes.values())lines.push(l);
 site(target,'target',travel?'Destination':'');
 // Keep consequences intact, but show urgent ones first and omit redundant location captions.
 for(const a of sites.values()){
  const rank=label=>LABEL_PRIORITY[labelKinds.get(a.pos+':'+label)]??9;
  a.labels=a.labels.filter(label=>!(label==='Destination'&&a.labels.length>1)&&!(label==='Landing'&&a.kinds.includes('hazard'))).sort((aLabel,bLabel)=>rank(aLabel)-rank(bLabel));
 }
 return {lines:lines.filter(l=>l.from!==l.to),sites:[...sites.values()]};}
export const PREVIEW_COLORS={move:0x6ec5ff,ranged:0xffdf9c,attack:0xffae74,displace:0xff927e,opened:0x8be0b1,closed:0xb9a6d3};

// Shape, weight and pattern distinguish previews without relying on hue alone.
export function previewSiteStyle(site){const k=site.kinds;return k.includes('lethal')?{kind:'lethal',color:0xff927e,radius:30,width:4,dash:'3 3',sides:6}:k.includes('hazard')?{kind:'hazard',color:0xffac74,radius:29,width:3,dash:'6 3',sides:6}:k.includes('damage')?{kind:'damage',color:0xff927e,radius:26,width:3,dash:'',sides:24}:k.includes('revive')?{kind:'revive',color:0xffdf9c,radius:30,width:4,dash:'3 2',sides:6}:k.includes('heal')||k.includes('refund')||k.includes('guard')?{kind:'support',color:0x8be0b1,radius:28,width:3,dash:'',sides:8}:k.includes('raise')?{kind:'terrain',color:0xe6c3ff,radius:29,width:3,dash:'',sides:6}:k.includes('lower')?{kind:'terrain',color:0xb49be8,radius:29,width:2,dash:'4 3',sides:6}:k.includes('terrain')?{kind:'terrain',color:0xd7b1ff,radius:29,width:2,dash:'4 3',sides:6}:k.includes('landing')?{kind:'landing',color:0xffc4a1,radius:26,width:2,dash:'2 3',sides:6}:{kind:'target',color:0x6ec5ff,radius:27,width:2,dash:'',sides:6};}
export function previewLineStyle(kind){return {color:PREVIEW_COLORS[kind]??0xffdf9c,width:kind==='displace'?4:kind==='opened'||kind==='closed'?2:3,dash:kind==='displace'?'7 4':kind==='closed'?'3 5':kind==='opened'?'2 4':'',arrow:kind!=='closed'};}
export function previewPolygon(x,y,r,sides){return Array.from({length:sides},(_,i)=>{const a=i*Math.PI*2/sides-Math.PI/2;return (x+Math.cos(a)*r)+','+(y+Math.sin(a)*r);}).join(' ');}
