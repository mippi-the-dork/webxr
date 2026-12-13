import {allWeapons} from '../weapon-data.mjs';
const composites=new Set(allWeapons.filter(w=>w.components).map(w=>w.id));
const supplies=new Set(['nitro','repair','scrap','cache','vacuum','freeze','blast','fever']);
export function rewardCue(kind,meta){
 if(kind==='pickup'){const raw=meta?.raw||1;return {key:raw>=20?'reward.xp.large':raw>=5?'reward.xp.medium':'reward.xp',gain:raw>=20?1:.85,rate:1,interval:.15}}
 if(kind==='crate'){const count=meta?.count||1;return {key:count>=5?'reward.crate.legendary':count>=3?'reward.crate.rare':'reward.crate',gain:1,rate:1,interval:.5}}
 if(kind==='evolution')return {key:composites.has(meta?.id)?'reward.evolution.composite':'reward.evolution',gain:1,rate:1,interval:.5};
 if(kind.startsWith('supply-')&&supplies.has(kind.slice(7)))return {key:'reward.supply.'+kind.slice(7),gain:1,rate:1,interval:.3};
 return null;
}
export function progressionCues(s,prev,events){
 const history=s.evolutionHistory||[];
 if(history.length>(prev.evolutions||0))return [{kind:'evolution',meta:{id:history.at(-1)}}];
 if(s.level>prev.level)return [{kind:'level'}];
 const raw=(s.metrics.rawCollected||0)-(prev.xp||0);
 if(raw>0&&!events.some(e=>e.kind==='supply-vacuum'))return [{kind:'pickup',meta:{raw}}];
 return [];
}
