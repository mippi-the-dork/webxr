// Usage: node tactical-gym/tools/analyze-hex.mjs [encounter|all] [node budget] [beam width]
import {ENCOUNTERS,encounterState} from '../hex-encounters.mjs';
import {plan,replay} from '../hex-planner.mjs';
const [id='all',budget='4000',width='6']=process.argv.slice(2);
const ids=id==='all'?Object.keys(ENCOUNTERS):[id];for(const key of ids){const s=encounterState(key);const result=plan(s,{maxNodes:Number(budget),width:Number(width),maxDepth:48});const final=replay(s,result.steps);if(final.outcome!==result.outcome)throw Error('Replay mismatch '+key);console.log(JSON.stringify({encounter:key,...result}));}
