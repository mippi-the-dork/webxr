// Pure presentation data. Forecasts and animation never mutate or drive combat.
import {copy,beginEnemy,enemyAction,unit,unitName,alive,coords,fixture,key,reachable} from './sim.mjs';
export function forecastPhase(s){
 if(s.phase!=='player'||s.outcome)return null;
 const next=copy(s);next.events=[];beginEnemy(next);
 const steps=[];
 while(next.phase==='enemy'&&!next.outcome){
  const start=next.events.length,result=enemyAction(next);
  if(!result)continue;
  const events=next.events.slice(start),action=events.find(e=>e.type==='action'),actor=unit(s,result.id);
  steps.push({id:actor.id,name:unitName(actor),action:result.action,target:action?.target??null,events});
 }
 const damage=s.units.filter(u=>u.team==='player'&&u.hp>0).map(u=>{
  const hits=steps.flatMap(step=>step.events.filter(e=>e.type==='damage'&&e.id===u.id).map(e=>({source:step.id,name:step.name,action:step.action,amount:e.amount,breakdown:e.breakdown??[]})));
  return {id:u.id,pos:u.pos,name:unitName(u),amount:u.hp-unit(next,u.id).hp,fallen:unit(next,u.id).hp===0,remaining:unit(next,u.id).hp,hits};
 }).filter(u=>u.amount>0);
 return {steps,damage,outcome:next.outcome,reason:next.resultReason??null};
}
export function combatCues(before,after,events){
 const actions=events.filter(e=>e.type==='action'),action=actions.at(-1),actor=action?unit(before,action.id):null;
 const moves=after.units.filter(u=>unit(before,u.id).hp>0&&(unit(before,u.id).pos!==u.pos||before.tiles[unit(before,u.id).pos].h!==after.tiles[u.pos].h)).map(u=>({id:u.id,from:unit(before,u.id).pos,to:u.pos,fromHeight:before.tiles[unit(before,u.id).pos].h,toHeight:after.tiles[u.pos].h,pushed:events.some(e=>e.type==='push'&&e.id===u.id),fallen:u.hp===0,kind:u.kind,team:u.team,face:u.face,role:u.role}));
 for(const m of moves){const original=unit(before,m.id);const path=actor?.id===m.id&&['move','reposition'].includes(action?.action)?reachable(before,original,action.action).get(m.to):null;
 m.path=[m.from,...(path??[m.to])].map((pos,i,a)=>({pos,height:i===a.length-1?m.toHeight:before.tiles[pos].h}));}
 const terrain=after.tiles.flatMap((t,i)=>t.h!==before.tiles[i].h?[{pos:i,from:before.tiles[i].h,to:t.h}]:[]);
 const hits=before.units.filter(u=>u.hp>unit(after,u.id).hp).map(u=>({id:u.id,pos:unit(after,u.id).pos,amount:u.hp-unit(after,u.id).hp,fallen:unit(after,u.id).hp===0}));
 const shot=['shoot','snipe','pebble'].includes(action?.action)?{from:actor.pos,to:action.target,sourceHeight:before.tiles[actor.pos].h,targetHeight:before.tiles[action.target].h}:null;
 const strike=['strike','cleave','bulwark'].includes(action?.action)?{id:actor.id,from:actor.pos,to:action.target}:null;
 const guard=events.find(e=>e.type==='guard'&&e.target!==undefined)?.target??null;
 const gesture=actor?{id:actor.id,action:action.action,from:actor.pos,to:action.target,face:unit(after,actor.id).face}:null;
 const defeated=before.units.filter(u=>u.hp>0&&unit(after,u.id).hp===0).map(u=>({...u,pos:unit(after,u.id).pos,face:unit(after,u.id).face}));
 return {moves,terrain,hits,shot,strike,guard,gesture,defeated,outcome:before.outcome!==after.outcome?after.outcome:null};
}
// Classify consequences, not ability names. Presentation never changes simulation.
export function combatMoment(before,after,events){
 const hits=events.filter(e=>e.type==='damage'),types=new Set(events.map(e=>e.type));
 const defeated=before.units.filter(u=>u.hp>0&&unit(after,u.id).hp===0);
 const enemyDeaths=defeated.filter(u=>u.team==='enemy');
 const boss=enemyDeaths.find(u=>['warden','oracle','titan'].includes(u.role));
 const environmental=['fall','edge','collision'].find(t=>types.has(t));
 const damaged=new Set(hits.filter(e=>e.amount>0).map(e=>e.id));
 const reductions=hits.flatMap(e=>e.breakdown??[]).filter(x=>x.amount<0&&x.label!=='Excess damage');
 const elevation=hits.some(e=>(e.breakdown??[]).some(x=>x.amount>0&&/high ground/i.test(x.label)));
 const actor=unit(before,events.find(e=>e.type==='action')?.id);
 const survival=after.units.find(u=>u.team==='player'&&u.hp===1&&unit(before,u.id).hp>1);
 if(after.outcome&&!before.outcome&&after.outcome==='victory'&&boss)return {tier:4,title:unitName(boss)+' defeated',kind:'boss'};
 if(boss)return {tier:3,title:unitName(boss)+' defeated',kind:'boss'};
 if(environmental&&enemyDeaths.length&&actor?.team==='player')return {tier:3,title:'Environmental elimination',kind:'environment'};
 if(damaged.size>1)return {tier:3,title:'Multi-target impact',kind:'multi'};
 if(environmental)return {tier:2,title:environmental==='fall'?'Fall damage':environmental==='edge'?'Edge impact':'Collision',kind:'environment'};
 if(reductions.length)return {tier:2,title:reductions.map(x=>x.label).filter((x,i,a)=>a.indexOf(x)===i).join(' + '),kind:'defense'};
 if(survival)return {tier:2,title:unitName(survival)+' narrowly survives',kind:'survival'};
 if(elevation)return {tier:2,title:'Elevation advantage',kind:'height'};
 if(types.has('heal'))return {tier:2,title:'Health restored',kind:'support'};
 if(types.has('guard'))return {tier:2,title:'Guard established',kind:'defense'};
 return {tier:1,title:'',kind:'routine'};
}
export const LESSONS=[
 {id:'lesson-strike',name:'1 · Move and strike',brief:'Vanguard has 2 AP. Move beside the enemy, then Strike from the side or rear.'},
 {id:'lesson-shove',name:'2 · Use the drop',brief:'The shield blocks frontal strikes. Shove the enemy downhill to bypass it.'},
 {id:'lesson-height',name:'3 · Open a firing lane',brief:'The ridge blocks the Ranger’s shot. Raise the Ranger’s tile with the Geomancer, then fire twice.'}
];
export function lessonState(id){
 if(!LESSONS.some(l=>l.id===id))throw Error('Unknown lesson');
 let s;
 if(id==='lesson-strike'){
  s=fixture('ledge');for(const t of s.tiles){t.h=0;t.wall=false;t.immutable=false;t.surface='grass';}
  Object.assign(unit(s,'v'),{pos:key(1,4),face:1});Object.assign(unit(s,'b'),{pos:key(3,4),hp:3,face:0});
 }else if(id==='lesson-shove'){s=fixture('ledge');unit(s,'b').hp=3;}
 else s=fixture('ridge');
 s.encounter=id;return s;
}

// Encounter-specific guidance, not scripted solutions. No campaign state changes.
export const ENCOUNTER_GUIDANCE={
 ridge:{focus:'Coordinate the squad',hint:'Switch heroes freely before ending the phase. Use elevation to open a shot or create a downhill shove.',mastery:'Try combining actions from different heroes before the enemy responds.'},
 defend:{focus:'Control access',hint:'Protect the gold gate tile. Blocking access and displacing enemies can matter more than damage.',mastery:'Keep the gate safe while preserving squad health.'},
 capture:{focus:'Control contested space',hint:'Occupy a gold stone and keep enemies off both stones. Inspect movement routes and use Shove to clear occupied positions.',mastery:'Secure the stones for two consecutive enemy phases.'},
 escort:{focus:'Construct a safe route',hint:'The Geomancer must reach the gold exit. Modify elevations to create a route while the other heroes protect it.',mastery:'Advance the courier without leaving the squad exposed.'},
 survive:{focus:'Manage exposure',hint:'You only need one hero to survive three enemy phases. Block firing lanes, retreat or eliminate dangerous enemies.',mastery:'Preserve the entire squad if possible.'},
 ford:{focus:'Choose approach lanes',hint:'Mud slows ordinary movement. Inspect alternative routes and use the Ranger’s Reposition when appropriate.',mastery:'Combine movement and terrain changes to avoid unnecessary exposure.'},
 watchtower:{focus:'Challenge high ground',hint:'Inspect the elevated Marksman and nearby cover. Create firing access without exposing the entire squad.',mastery:'Neutralize the firing position through coordinated actions.'},
 orchard:{focus:'Avoid isolated heroes',hint:'The obstacles divide the approach lanes. Keep the squad close enough to support each other.',mastery:'Use cover and focus attacks rather than fighting separate battles.'},
 spillway:{focus:'Weaponize elevation',hint:'Inspect downhill landing tiles and preview Shove. Lower terrain to create a more favorable landing.',mastery:'Create an environmental damage opportunity before committing to a direct attack.'},
 warden:{focus:'Break the formation',hint:'The Warden gains extra frontal protection from adjacent allies. Separate the formation, flank it or eliminate its support.',mastery:'Use displacement, facing and squad sequencing to bypass the protection.'},
 oracle:{focus:'Neutralize elevation',hint:'The Oracle deals extra damage from higher ground. Inspect enemy reach and use terrain changes to reduce exposure.',mastery:'Create a safe firing position before committing to an attack.'},
 titan:{focus:'Control landing positions',hint:'The Titan is especially dangerous when shoving. Inspect ledges, obstacles and the enemy-phase forecast.',mastery:'Preserve safe positions while creating openings for coordinated attacks.'}
};
export function encounterGuidance(node){return ENCOUNTER_GUIDANCE[node]??null;}
