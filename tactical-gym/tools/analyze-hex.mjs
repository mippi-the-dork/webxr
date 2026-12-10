// Usage: node tactical-gym/tools/analyze-hex.mjs [encounter|all] [node budget] [beam width]
import {ENCOUNTERS,encounterState} from '../hex-encounters.mjs';
import {plan,replay,combatKey} from '../hex-planner.mjs';
import {validState,CLASSES} from '../hex-combat.mjs';
const [id='all',budget='4000',width='6']=process.argv.slice(2);
const ids=id==='all'?Object.keys(ENCOUNTERS):[id];
for(const key of ids){
 const s=encounterState(key),options={maxNodes:Number(budget),width:Number(width),maxDepth:64};
 const result=plan(s,options),final=replay(s,result.steps);
 if(!validState(final)||final.outcome!==result.outcome||final.round!==result.round||JSON.stringify(Object.fromEntries(final.units.map(u=>[u.id,u.hp])))!==JSON.stringify(result.hp))throw Error('Replay mismatch '+key);
 const friendly=final.units.filter(u=>u.team==='player'),remaining=friendly.reduce((n,u)=>n+u.hp,0),maximum=friendly.reduce((n,u)=>n+CLASSES[u.kind].hp,0);
 console.log(JSON.stringify({schema:1,encounter:key,options,...result,replayVerified:true,playerSurvivors:friendly.filter(u=>u.hp>0).length,healthRemaining:remaining,healthMaximum:maximum,finalKey:combatKey(final)}));
}
