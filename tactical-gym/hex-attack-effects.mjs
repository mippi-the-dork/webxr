// Shared presentation vocabulary for committed actions. No simulation changes.
const families={
 strike:'slash',riposte:'slash',cleave:'sweep',sweep:'sweep',bulwark:'bash',shove:'bash',lunge:'thrust',hook:'hook',
 shoot:'arrow',snipe:'heavyArrow',volley:'volley',scatter:'volley',pinning:'pin',tether:'pin',flare:'flare',pebble:'stone',siphon:'rune',
 breach:'bash',barricade:'rise',causeway:'mud',trenchshot:'mud',equilibrium:'rise',ridgeweave:'rise',washout:'mud',sapperbolt:'bash',secondwind:'rune',gravitywell:'warp',rebirth:'heal',worldhammer:'sink',starfall:'volley',genesis:'rise',raise:'rise',lower:'sink',excavate:'sink',terraform:'rise',bog:'mud',rune:'heal',intercede:'heal',guard:'shield',brace:'shield',challenge:'rune',rally:'rune',leap:'jump',dash:'jump',exchange:'warp',transpose:'warp',move:'walk',reposition:'walk'
};
const styles={
 slash:[0xffddb0,'blade',5],sweep:[0xffbb82,'blade',8],bash:[0xffaa74,'bash',7],thrust:[0xffe3ad,'blade',5],hook:[0xb8d5ed,'chain',5],
 arrow:[0xffdf9c,'bow',4],heavyArrow:[0xffb65e,'bowHeavy',7],volley:[0xffd58a,'bow',6],pin:[0x9cd5be,'bow',5],flare:[0xfff2c0,'chime',5],stone:[0xc1a9e4,'stoneCast',6],rune:[0xc9a4ff,'chime',5],
 rise:[0xe6c291,'earthRise',7],sink:[0xd29a72,'earthSink',7],mud:[0xb69978,'mudCast',5],heal:[0x8fe0b7,'heal',5],shield:[0xa8d5ef,'guard',5],jump:[0xd3e5d9,'jump',3],warp:[0xc9a4ff,'chime',5],walk:[0xd3e5d9,'move',2],generic:[0xffe0a0,null,3]
};
export function actionEffect(action){if(['worldhammer','starfall','genesis','secondwind','gravitywell','rebirth'].includes(action))return {family:families[action],color:action==='worldhammer'?0xffc36e:['starfall','gravitywell'].includes(action)?0xe6c2ff:0xfff1a0,sound:action==='worldhammer'?'earthSink':action==='starfall'?'bowHeavy':styles[families[action]][1],particles:8};const family=families[action]??'generic',[color,sound,particles]=styles[family];return {family,color,sound,particles};}
export function fxTargets(cues){return [...new Set([...(cues.hits??[]).map(h=>h.pos),...(cues.heals??[]).map(h=>h.pos),...(cues.terrain??[]).map(t=>t.pos),...(Number.isInteger(cues.target)?[cues.target]:[])])];}
export function flight(t,arc=0){t=Math.min(1,Math.max(0,t));return {progress:t,lift:Math.sin(Math.PI*t)*arc};}
export function burstParticle(i,count,t,heavy=false){const angle=i/count*Math.PI*2+.37;const r=(heavy?.72:.42)*t;return {x:Math.cos(angle)*r,z:Math.sin(angle)*r,y:Math.sin(Math.PI*t)*(.17+(i%3)*.09),scale:Math.max(0,1-t)};}
