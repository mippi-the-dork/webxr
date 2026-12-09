// Opt-in session-local observations. No network, identity, storage or simulation dependencies.
export const PLAYTEST_LIMIT=2500;
export function boardSummary(s){
 return {round:s.round,phase:s.phase,outcome:s.outcome??null,units:s.units.map(u=>({id:u.id,hp:u.hp,ap:u.ap,pos:u.pos,face:u.face})),tiles:s.tiles.map(t=>[t.h,t.surface,t.wall?1:0]),objective:s.objective?JSON.parse(JSON.stringify(s.objective)):null,modifiers:[...(s.modifiers??[])]};
}
export function createRecorder(limit=PLAYTEST_LIMIT){
 let active=false,events=[],dropped=0,sequence=0;
 const clone=x=>JSON.parse(JSON.stringify(x));
 return {
  get active(){return active;},
  start(){active=true;},stop(){active=false;},
  clear(){events=[];dropped=0;sequence=0;active=false;},
  record(type,context={},data={}){
   if(!active)return false;
   const event=clone({sequence:++sequence,type,context,data});
   if(events.length>=limit){dropped++;return false;}
   events.push(event);return true;
  },
  report(){return clone({version:1,active,limit,dropped,events});}
 };
}
