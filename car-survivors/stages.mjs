export const stages=[
{id:'dead-end',name:'Dead End Drive',desc:'Balanced introductory boulevard',duration:1800,pressure:1,weights:[1,1,1,1],palette:[0x29292c,0x36383e,0x5c5149],unlock:0},
{id:'scrap-city',name:'Scrap City',desc:'Heavy convoys, debris fields and intermittent hot zones',duration:1800,pressure:1.15,weights:[.8,.6,2,1],palette:[0x332b28,0x3c3839,0x665044],unlock:180},
{id:'terminal',name:'Terminal Velocity',desc:'Fast pursuit, boost strips and signal interference',duration:1800,pressure:1.2,weights:[.6,2,.5,1.8],palette:[0x202a35,0x303c48,0x465565],unlock:300},
{id:'gridlock',name:'Gridlock',desc:'Dense traffic, oil spills and disrupted Nitro',duration:1800,pressure:1.35,weights:[1.5,1,1.4,1.2],palette:[0x29282f,0x36343d,0x514b55],unlock:600},
{id:'training',name:'Training Circuit',desc:'Ten-minute practice circuit with boost strips',duration:600,pressure:.65,weights:[2,.7,.4,.5],palette:[0x343438,0x48474c,0x655a50],unlock:0},
{id:'final',name:'The Final Circuit',desc:'Combined specialist waves and hazardous road sectors',duration:1800,pressure:1.6,weights:[.5,1,1.8,2],palette:[0x332426,0x382e33,0x62413f],unlock:1800}
];
export const modes=[
{id:'normal',name:'Standard',clock:1,speed:1,threat:0,endless:false,slots:6,unlock:0},
{id:'rush',name:'Accelerated Clock',clock:2,speed:1,threat:0,endless:false,slots:6,unlock:180},
{id:'high-speed',name:'High-Speed',clock:1,speed:1.5,threat:.15,endless:false,slots:6,unlock:300},
{id:'inverted',name:'Inverted Difficulty',clock:1,speed:1,threat:.8,endless:false,slots:6,unlock:600},
{id:'endless',name:'Endless',clock:1,speed:1,threat:0,endless:true,slots:6,unlock:1800},
{id:'solo',name:'Single Weapon',clock:1,speed:1,threat:0,endless:false,slots:1,unlock:300}
];
export function stageById(id){return stages.find(x=>x.id===id)||stages[0]}
export function modeById(id){return modes.find(x=>x.id===id)||modes[0]}
export function available(p,item){return p.best>=item.unlock}
export function rulesFor(stageId,modeId){const stage=stageById(stageId),mode=modeById(modeId);return {stage:stage.id,mode:mode.id,duration:stage.duration,pressure:stage.pressure,weights:stage.weights,clock:mode.clock,speed:mode.speed,threat:mode.threat,endless:mode.endless,slots:mode.slots}}
export function circuitTime(s){return s.rules.endless?s.time%s.rules.duration:Math.min(s.time,s.rules.duration)}
export function cycleIndex(s){return s.rules.endless?Math.floor(s.time/s.rules.duration):0}
export function stageColor(s,i){return '#'+stageById(s.rules.stage).palette[i].toString(16).padStart(6,'0')}
