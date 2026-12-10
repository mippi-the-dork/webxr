import {encounterState} from '../hex-encounters.mjs';
import {plan,replay} from '../hex-planner.mjs';
const [hero='v',encounter='titan']=process.argv.slice(2);
for(const variant of ['default','tempo','reserve']){
 const mods=variant==='default'?[]:[variant+'-'+hero],s=encounterState(encounter,null,mods);
 const options={width:10,maxNodes:24000,maxDepth:64,policy:'preserve'};
 const result=plan(s,options),final=replay(s,result.steps);
 if(final.outcome!==result.outcome)throw Error('Replay mismatch');
 const party=final.units.filter(u=>u.team==='player');
 console.log(JSON.stringify({hero,encounter,variant,options,status:result.status,hp:party.reduce((n,u)=>n+u.hp,0),survivors:party.filter(u=>u.hp>0).length,round:final.round,nodes:result.nodes,steps:result.steps}));
}
