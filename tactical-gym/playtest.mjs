// Opt-in session-local observations. No network, identity, storage or simulation dependencies.
export const PLAYTEST_LIMIT=2500;
export function boardSummary(s){
 return {round:s.round,phase:s.phase,outcome:s.outcome??null,units:s.units.map(u=>({id:u.id,hp:u.hp,ap:u.ap,pos:u.pos,face:u.face})),tiles:s.tiles.map(t=>[t.h,t.surface,t.wall?1:0]),objective:s.objective?JSON.parse(JSON.stringify(s.objective)):null,modifiers:[...(s.modifiers??[])]};
}
export function createRecorder(limit=PLAYTEST_LIMIT,clock=()=>performance.now()){
 let active=false,events=[],dropped=0,sequence=0,started=0,elapsed=0;
 const clone=x=>JSON.parse(JSON.stringify(x));
 return {
  get active(){return active;},
  start(){if(!active){started=clock();active=true;}},stop(){if(active){elapsed+=Math.max(0,clock()-started);active=false;}},
  clear(){events=[];dropped=0;sequence=0;active=false;elapsed=0;started=0;},
  record(type,context={},data={}){
   if(!active)return false;
   const event=clone({sequence:++sequence,elapsedMs:Math.round(elapsed+Math.max(0,clock()-started)),type,context,data});
   if(events.length>=limit){dropped++;const index=type==='preview'?-1:events.findIndex(e=>e.type==='preview');if(index<0)return false;events.splice(index,1);}
   events.push(event);return true;
  },
  report(){return clone({version:1,active,limit,dropped,events});}
 };
}

// Descriptive observations, not inferred player intent or causal tactical success.
export function analyzeRecording(report){
 const totals={actions:0,previews:0,invalid:0,undo:0,terrain:0,shoves:0,switches:0,forecast:0,inspection:0,unusedAP:0,terrainThenAttack:0,rewards:0,victories:0,defeats:0};
 const encounters=[],heroActions={},rewardChoices=[];
 let current=null,terrainHero=null;const attempts=new Map();
 const start=e=>{const c=e.context??{};current={scenario:c.scenario??null,node:c.node??null,stage:c.stage??null,seed:c.seed??null,attempt:c.attempt??null,actions:0,terrain:0,invalid:0,undo:0,outcome:null};encounters.push(current);if(c.scenario==='expedition'&&c.seed!=null&&c.stage!=null)attempts.set(c.seed+':'+c.stage,current);terrainHero=null;};
 for(const e of report.events??[]){
  const d=e.data??{},c=e.context??{};
  if(['session-start','encounter-open','restored','reset','expedition-start'].includes(e.type)){current=null;terrainHero=null;if(e.type==='expedition-start')attempts.clear();if(e.type==='encounter-open'){current=attempts.get(c.seed+':'+c.stage)??null;if(!current)start(e);else current.attempt=c.attempt??null;}continue;}
  if(!current||current.node!==c.node||current.stage!==(c.stage??null)||current.seed!==(c.seed??null)||current.scenario!==(c.scenario??null)){current=c.scenario==='expedition'?attempts.get(c.seed+':'+c.stage)??null:null;if(!current)start(e);terrainHero=null;}
  switch(e.type){
   case 'action':{
    totals.actions++;current.actions++;heroActions[d.hero]=(heroActions[d.hero]??0)+1;
    if(['raise','lower','terraform','excavate','bog'].includes(d.action)){totals.terrain++;current.terrain++;terrainHero=d.hero;}
    else if(terrainHero&&terrainHero!==d.hero&&['shoot','snipe','strike','shove','cleave','pebble','bulwark'].includes(d.action)){totals.terrainThenAttack++;terrainHero=null;}
    if(d.action==='shove')totals.shoves++;
    break;
   }
   case 'preview':totals.previews++;break;
   case 'invalid':totals.invalid++;current.invalid++;break;
   case 'undo':totals.undo++;current.undo++;terrainHero=null;break;
   case 'select':if(d.from!==d.to)totals.switches++;break;
   case 'forecast':if(d.enabled)totals.forecast++;break;
   case 'inspect':totals.inspection++;break;
   case 'end-phase':totals.unusedAP+=(d.board?.units??[]).filter(u=>['v','r','g'].includes(u.id)&&u.hp>0).reduce((n,u)=>n+u.ap,0);terrainHero=null;break;
   case 'reward':totals.rewards++;rewardChoices.push({node:c.node,stage:c.stage,offers:d.offers,choice:d.choice});break;
   case 'outcome':if(!current.outcome){current.outcome=d.outcome;if(d.outcome==='victory')totals.victories++;if(d.outcome==='defeat')totals.defeats++;}break;
  }
 }
 return {totals,heroActions,encounters,rewardChoices,dropped:report.dropped??0,partial:(report.dropped??0)>0};
}
