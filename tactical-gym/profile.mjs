// Local horizontal progression; no combat stat bonuses.
export const PROFILE_KEY='webxr-tactical-profile-v1';
export const UNLOCKS={
 mastery_warden:{name:'Iron Warden mastery',description:'Defeat Iron Warden within four rounds with all heroes alive.',boss:'warden',mastery:true},
 mastery_oracle:{name:'Storm Oracle mastery',description:'Defeat Storm Oracle within four rounds with all heroes alive.',boss:'oracle',mastery:true},
 mastery_titan:{name:'Stone Titan mastery',description:'Defeat Stone Titan within four rounds with all heroes alive.',boss:'titan',mastery:true},
 mastery_ford:{name:'Shallow Ford mastery',description:'Complete Shallow Ford within four rounds with all heroes alive.',boss:'ford',mastery:true},
 mastery_quarry:{name:'Quarry mastery',description:'Complete Abandoned Quarry within four rounds with all heroes alive.',boss:'quarry',mastery:true},
 mastery_citadel:{name:'Citadel mastery',description:'Complete Citadel Approach within four rounds with all heroes alive.',boss:'citadel',mastery:true},
 berserker:{name:'Berserker training',description:'Win Spillway to unlock Berserker as a starting job.',boss:'spillway',job:'berserker'},
 warlord:{name:'Warlord training',description:'Win Redoubt to unlock Warlord as a starting job.',boss:'redoubt',job:'warlord'},
 scout:{name:'Scout training',description:'Win Switchback to unlock Scout as a starting job.',boss:'switchback',job:'scout'},
 trapper:{name:'Trapper training',description:'Win Shallow Ford to unlock Trapper as a starting job.',boss:'ford',job:'trapper'},
 elementalist:{name:'Elementalist training',description:'Win Abandoned Quarry to unlock Elementalist as a starting job.',boss:'quarry',job:'elementalist'},
 runesmith:{name:'Runesmith training',description:'Win Citadel Approach to unlock Runesmith as a starting job.',boss:'citadel',job:'runesmith'},
 guardian:{name:'Guardian training',description:'After defeating the Iron Warden, Guardian becomes a selectable starting Job Stone.',boss:'warden',job:'guardian'},
 sniper:{name:'Sniper training',description:'After defeating the Storm Oracle, Sniper becomes a selectable starting Job Stone.',boss:'oracle',job:'sniper'},
 earthshaper:{name:'Earthshaper training',description:'After defeating the Stone Titan, Earthshaper becomes a selectable starting Job Stone.',boss:'titan',job:'earthshaper'}
};
export function freshProfile(){return {version:1,runs:{},encounters:{},unlocks:[]};}
export function validProfile(p){return p?.version===1&&p.runs&&typeof p.runs==='object'&&!Array.isArray(p.runs)&&p.encounters&&typeof p.encounters==='object'&&!Array.isArray(p.encounters)&&Array.isArray(p.unlocks)&&p.unlocks.every(x=>Object.hasOwn(UNLOCKS,x));}
export function recordExpedition(p,r){
 if(!validProfile(p)||!r)return false;
 const id=String(r.catalog??1)+':'+r.seed,previous=p.runs[id]??{count:0,status:'battle'};
 for(let i=previous.count;i<r.history.length;i++){const h=r.history[i],entry=p.encounters[h.node]??{wins:0,losses:0,bestRounds:null};if(h.outcome==='victory'){entry.wins++;entry.bestRounds=entry.bestRounds===null?h.round:Math.min(entry.bestRounds,h.round);for(const [key,u] of Object.entries(UNLOCKS))if(h.node===u.boss&&(!u.mastery||h.mastery===true)&&!p.unlocks.includes(key))p.unlocks.push(key);}else entry.losses++;p.encounters[h.node]=entry;}
 p.runs[id]={count:Math.max(previous.count,r.history.length),status:r.status};return true;
}
export const startingJobs=p=>p.unlocks.map(id=>UNLOCKS[id]?.job).filter(Boolean);
export function profileStats(p){const runs=Object.values(p.runs);return {runs:runs.length,wins:runs.filter(r=>r.status==='victory').length,battles:Object.values(p.encounters).reduce((n,e)=>n+e.wins,0)};}
