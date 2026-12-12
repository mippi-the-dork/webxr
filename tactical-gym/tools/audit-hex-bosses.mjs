// Targeted boss study. A bounded search miss is not proof of impossibility.
import {encounterState} from '../hex-encounters.mjs';
import {plan,replay} from '../hex-planner.mjs';
import {CLASSES} from '../hex-combat.mjs';
import {fileURLToPath} from 'node:url';
export const scenarios=[
 {id:'fresh',hp:null,mods:[]},
 {id:'attrition',hp:{v:8,r:6,g:5},mods:[]},
 {id:'casualty',hp:{v:8,r:6,g:0},mods:[]},
 {id:'counterplay',hp:{v:8,r:6,g:5},mods:['ability-clearmud','causewaystone','ridgeweavestone']}
];
export function bossStudy(boss,scenario,policy='baseline',budget={width:16,maxDepth:64,maxNodes:40000}){
 const initial=encounterState(boss,scenario.hp,scenario.mods),result=plan(initial,{...budget,policy}),final=replay(initial,result.steps);
 if(final.outcome!==result.outcome||final.round!==result.round||final.units.some(u=>u.hp!==result.hp[u.id]))throw Error('Replay mismatch');
 const team=s=>Object.fromEntries(s.units.filter(u=>u.team==='player').map(u=>[u.id,u.hp]));
 return {boss,scenario:scenario.id,policy,budget,initialHP:team(initial),finalHP:team(final),stones:scenario.mods,status:result.status,outcome:final.outcome,round:final.round,nodes:result.nodes,steps:result.steps};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const boss=process.argv[2]??'rustwarden',scenario=scenarios.find(s=>s.id===(process.argv[3]??'fresh'));if(!scenario)throw Error('Unknown scenario');
 console.log(JSON.stringify(bossStudy(boss,scenario,process.argv[4]??'baseline')));
}
