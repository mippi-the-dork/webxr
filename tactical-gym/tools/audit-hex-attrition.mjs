// Controlled attrition trajectories; damage is injected, not predicted player behavior.
import {newExpedition,settleBattle,rewardOptions,chooseReward,campOptions,campPreview,chooseCamp,routeOptions,enterNode} from '../hex-expedition.mjs';
import {fileURLToPath} from 'node:url';
const heroes=['v','r','g'],total=hp=>heroes.reduce((n,k)=>n+hp[k],0);
export function attritionStudy(seed,length,damage,policy){
 const r=newExpedition(seed,null,length),rows=[];
 for(let i=0;i<length;i++){
  const entry={...r.hp};
  for(const u of r.battle.units)if(u.team==='player')u.hp=Math.max(0,u.hp-damage[u.id]);
  if(!r.battle.units.some(u=>u.team==='player'&&u.hp>0)){rows.push({stage:i+1,node:r.node,entry,exhausted:true});break;}
  r.battle.outcome='victory';if(!settleBattle(r))throw Error('Settlement');
  const post={...r.hp},offers=rewardOptions(r),stone=offers.find(x=>!['skip','recover'].includes(x));
  const reward=policy==='recovery'&&offers.includes('recover')?'recover':policy==='build'&&stone?stone:'skip';
  if(!chooseReward(r,reward))throw Error('Reward');
  const recovered={...r.hp},camps=campOptions(r);let camp=null;
  if(camps.length){
   camp=policy==='skip'?'leave':camps.filter(c=>/^(rescue|rest)-/.test(c.id)).sort((a,b)=>total(campPreview(r,b.id).hp)-total(campPreview(r,a.id).hp)||a.id.localeCompare(b.id))[0]?.id??'leave';
   if(!chooseCamp(r,camp))throw Error('Camp');
  }
  rows.push({stage:i+1,node:r.node,boss:i%4===3,entry,post,recovered,departure:{...r.hp},reward,camp,stones:r.modifiers.length});
  if(r.status==='victory')break;
  const routes=routeOptions(r);if(!routes.length||!enterNode(r,routes[0]))throw Error('Route');
 }
 return {seed,length,damage,policy,status:r.status,rows};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 for(const length of [12,24,36])for(const seed of [1,43,211])for(const damage of [{v:3,r:2,g:2},{v:5,r:3,g:4},{v:2,r:2,g:7}])for(const policy of ['skip','build','recovery']){
 const a=attritionStudy(seed,length,damage,policy);console.log(JSON.stringify({...a,rows:a.rows.filter(x=>x.boss||x.exhausted)}));
 }
}
