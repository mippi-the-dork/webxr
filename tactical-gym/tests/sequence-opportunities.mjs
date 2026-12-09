// Bounded three-action probe: movement, terrain setup, then allied attack.
// Compare against the same board after movement alone, not the original board.
import {alive,unitActions,targets,previewAction,copy,act} from '../sim.mjs';
import {battleFor,newExpedition} from '../expedition.mjs';
const attacks=['strike','shoot','shove','snipe','pebble','cleave','bulwark'];
const movement=['move','reposition','leap'];
const terrain=['raise','lower','terraform','excavate','bog'];
const players=s=>alive(s).filter(u=>u.team==='player');
const legal=(s,actions)=>players(s).flatMap(u=>unitActions(s,u.id).filter(a=>actions.includes(a)).flatMap(a=>targets(s,u.id,a).map(p=>[u.id,a,p])));
function apply(s,step){const n=copy(s);if(!act(n,...step).ok)throw Error('Illegal sequence');return n;}
export function sequenceOpportunities(node){
 const start=battleFor(node,newExpedition(1,12).hp,[],12);
 const examples=[],unique=new Set();let setups=0,improved=0,newAttacks=0;
 for(const move of legal(start,movement)){
  const positioned=apply(start,move);if(positioned.outcome)continue;
  for(const change of legal(positioned,terrain)){
   const prepared=apply(positioned,change);if(prepared.outcome)continue;
   setups++;
   for(const follow of legal(prepared,attacks)){
    if(follow[0]===change[0])continue;
    const p=previewAction(prepared,...follow),b=previewAction(positioned,...follow);
    if(p.targetDamage<=0||b.ok&&p.targetDamage<=b.targetDamage)continue;
    const k=JSON.stringify([move,change,follow]);if(unique.has(k))continue;unique.add(k);
    if(!b.ok)newAttacks++;else improved++;
    if(examples.length<12)examples.push({move,change,follow,damage:p.targetDamage,baseline:b.ok?b.targetDamage:null});
   }
  }
 }
 return {node,setups,newAttacks,improved,total:unique.size,examples};
}
if(process.argv[1]?.endsWith('sequence-opportunities.mjs'))console.log(JSON.stringify(sequenceOpportunities(process.argv[2]??'watchtower')));
