// A view change creates a fresh canvas/context. The one-shot, same-tab handoff
// preserves the actual stable game state, even when persistent saves are disabled
// (creator tests and debug sessions). Never hand off an active production run.
export const VIEW_KEY='ice-cream-park-view',HANDOFF_KEY='ice-cream-park-view-handoff-v1';
export function preferredView(search,storage){
 const view=new URLSearchParams(search).get('view');if(view==='2d'||view==='3d')return view;
 try{return storage?.getItem(VIEW_KEY)==='2d'?'2d':'3d';}catch{return '3d';}
}
export function viewSwitchAllowed(game,{paused=false,ar=false,test=false,pending=false}={}){
 return !!game&&['plan','failed','complete','won'].includes(game.phase)&&!paused&&!ar&&!test&&!pending;
}
export function viewTarget(href,mode){const url=new URL(href);url.searchParams.set('view',mode);return url.href;}
export function saveViewHandoff(storage,target,state,now=Date.now()){
 if(!viewSwitchAllowed(state?.game))return false;
 try{storage.setItem(HANDOFF_KEY,JSON.stringify({target,created:now,state}));return true;}catch{return false;}
}
export function takeViewHandoff(storage,target,now=Date.now()){
 try{const raw=storage.getItem(HANDOFF_KEY);if(!raw)return null;storage.removeItem(HANDOFF_KEY);const h=JSON.parse(raw);
 if(h.target!==target||!Number.isFinite(h.created)||now<h.created||now-h.created>120000||!viewSwitchAllowed(h.state?.game)||!Array.isArray(h.state.game.machines))return null;return h.state;}catch{return null;}
}
