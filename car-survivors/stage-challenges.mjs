// One-time stage objectives, evaluated against a single run. Hidden objectives reveal on completion.
export const challenges=[
{id:'first-lap',stage:'dead-end',name:'Road Tested',desc:'Reach level 15 in a single run.',reward:150,test:s=>s.level>=15,progress:s=>s.level/15},
{id:'scrap-ram',stage:'scrap-city',name:'Demolition Derby',desc:'Destroy 25 enemies by ramming in one run.',reward:350,test:s=>s.ramKills>=25,progress:s=>(s.ramKills||0)/25},
{id:'terminal-boost',stage:'terminal',name:'Full Throttle',desc:'Refill 150 Nitro from boost strips in one run.',reward:350,test:s=>s.metrics?.stripNitro>=150,progress:s=>(s.metrics?.stripNitro||0)/150},
{id:'gridlock-clear',stage:'gridlock',name:'Traffic Clearance',desc:'Destroy 100 roadside props in one run.',reward:400,test:s=>s.propsBroken>=100,progress:s=>(s.propsBroken||0)/100},
{id:'training-win',stage:'training',name:'Road License',desc:'Complete the Training Circuit.',reward:150,test:s=>s.victory,progress:s=>Number(!!s.victory)},
{id:'final-active',stage:'final',name:'Unstoppable',desc:'Win with at least 85% of real run time spent driving.',reward:800,test:s=>s.victory&&(s.metrics?.driveSeconds||0)/Math.max(1,s.metrics?.realSeconds||0)>=.85,progress:s=>Number(!!s.victory)},
{id:'silent-running',stage:'dead-end',name:'Silent Running',desc:'Survive 10 minutes without an engine shutdown or crank.',hint:'Keep the engine alive for ten minutes.',secret:true,reward:300,test:s=>s.time>=600&&(s.metrics?.stallSeconds||0)===0,progress:s=>Number(s.time>=600&&(s.metrics?.stallSeconds||0)===0)},
{id:'clean-heat',stage:'scrap-city',name:'Heatproof',desc:'Survive 15 minutes without taking road hazard damage.',hint:'Find a clean route through the scrapyard.',secret:true,reward:450,test:s=>s.time>=900&&(s.metrics?.hazardDamage||0)===0,progress:s=>Number(s.time>=900&&(s.metrics?.hazardDamage||0)===0)}];
export function settleChallenges(p,s){p.challenges??=[];const completed=[];for(const c of challenges){if(c.stage!==s.rules?.stage||p.challenges.includes(c.id)||!c.test(s))continue;p.challenges.push(c.id);completed.push(c)}return completed}
