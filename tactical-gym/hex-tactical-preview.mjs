// Tactical preview primitives from the combat engine's actual prediction.
export function tacticalPreview(s,id,mode,target,p){const actor=s.units.find(u=>u.id===id),travel=['move','reposition','leap','dash'].includes(mode),ranged=['shoot','snipe','pebble','volley','pinning','tether','flare','scatter','siphon'].includes(mode),lines=[],sites=new Map();const site=(pos,kind,label)=>{if(Number.isInteger(pos)&&s.tiles[pos]){const a=sites.get(pos)??{pos,kinds:[],labels:[]};if(!a.kinds.includes(kind))a.kinds.push(kind);if(label&&!a.labels.includes(label))a.labels.push(label);sites.set(pos,a);}};
 if(p.path.length>1){for(let i=1;i<p.path.length;i++){const from=p.path[i-1],to=p.path[i],delta=s.tiles[to].h-s.tiles[from].h;lines.push({from,to,kind:travel?'move':ranged?'ranged':'attack',delta:travel?delta:0});if(travel&&delta)site(to,'elevation',(delta>0?'+':'')+delta+' level');}}
 for(const m of p.moves){if(m.id!==id||!travel){lines.push({from:m.from,to:m.to,kind:'displace',delta:s.tiles[m.to].h-s.tiles[m.from].h});site(m.to,'landing','Landing');}}
 const damage=new Map();for(const d of p.details){const unit=s.units.find(u=>u.id===d.id);if(!unit)continue;const pos=p.moves.find(m=>m.id===d.id)?.to??unit.pos,entry=damage.get(pos)??{amount:0,hp:0};entry.amount+=d.amount;entry.hp+=unit.hp;damage.set(pos,entry);}
 for(const [pos,d] of damage)site(pos,'damage','−'+d.amount+' HP predicted');
 for(const t of p.terrain)site(t.pos,'terrain',t.from!==t.to?t.from+' → '+t.to:t.fromSurface!==t.toSurface?t.toSurface:'Terrain change');
 for(const e of p.impacts){if(e.type==='fall')site(e.target??target,'hazard','Fall');if(e.type==='collision'||e.type==='edge')site(target,'hazard',e.type==='collision'?'Collision':'Edge impact');}
 for(const l of p.laneChanges??[]){lines.push({from:l.from,to:l.to,kind:l.kind==='opened'?'opened':'closed',delta:0,team:l.team});}
 site(target,'target',travel?'Destination':'');return {lines,sites:[...sites.values()]};}
export const PREVIEW_COLORS={move:0x6ec5ff,ranged:0xffdf9c,attack:0xffae74,displace:0xff927e,opened:0x8be0b1,closed:0xb9a6d3};
