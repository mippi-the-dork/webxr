// Bounded deterministic search using only public combat commands. A miss is not a proof of impossibility.
import {alive,copy,unit,unitActions,targets,act,endRound,distance,clearLine,actionSpec,CLASSES,checkpoint} from './hex-combat.mjs';
export function combatKey(s){return JSON.stringify([s.round,s.phase,s.outcome,s.guard,s.objective?.held,s.objective?.visited,s.combo??{},s.braced??{},s.slowed??{},s.units.map(u=>[u.id,u.pos,u.hp,u.ap,u.face,u.reserve??0,u.baseAP??2,u.reserveCapacity??1]),s.tiles.map(t=>[t.h,t.surface,t.wall,t.immutable])]);}
export function score(s,policy='baseline'){
 const preserve=policy==='preserve';
 if(s.outcome==='victory')return 100000-s.round*(preserve?1:10)+alive(s).filter(u=>u.team==='player').reduce((n,u)=>n+u.hp*(preserve?8:1)+(preserve?70:0),0);
 if(s.outcome==='defeat')return -100000;
 const friends=alive(s).filter(u=>u.team==='player'),foes=alive(s).filter(u=>u.team==='enemy'),o=s.objective;
 let n=friends.reduce((n,u)=>n+u.hp*(preserve?12:5)+(preserve?85:14)+u.ap*.8,0)-foes.reduce((n,u)=>n+u.hp*(preserve?6:9)+20,0)-s.round*2;
 for(const u of friends){const nearest=Math.min(10,...foes.map(v=>distance(s,u.pos,v.pos)));if(u.kind==='vanguard')n-=nearest*2.2;else if(u.kind==='ranger')n+=foes.some(v=>distance(s,u.pos,v.pos)<=actionSpec(s,u.id,'shoot').range&&clearLine(s,u.pos,v.pos))?5:-nearest*.8;n+=s.tiles[u.pos].h*1.4;}
 if(['construct','demolish'].includes(o?.kind)){for(const p of o.zone)n-=Math.max(0,o.kind==='construct'?o.height-s.tiles[p].h:s.tiles[p].h-o.height)*35;const g=unit(s,'g');if(g?.hp)n-=Math.min(...o.zone.map(p=>distance(s,g.pos,p)))*4;}
 if(o?.kind==='patrol'){n+=(o.visited?.length??0)*90;for(const p of o.zone.filter(p=>!o.visited?.includes(p)))n-=Math.min(...friends.map(u=>distance(s,u.pos,p)))*12;}
 if(o?.kind==='rescue')n-=Math.min(...o.zone.map(p=>distance(s,unit(s,'g').pos,p)))*14;
 if(o?.kind==='assassinate')n-=unit(s,o.target).hp*20;
 if(o?.kind==='rallypoint')for(const u of friends)n-=Math.min(...o.zone.map(p=>distance(s,u.pos,p)))*16;
 if(o?.kind==='dominion'){n+=o.held*70;for(const p of o.zone)n-=Math.min(...friends.map(u=>distance(s,u.pos,p)))*14;}
 if(o?.kind==='escort'){const u=unit(s,o.escort);n-=Math.min(...o.zone.map(p=>distance(s,u.pos,p)))*18;}
 if(o?.kind==='capture'){n+=o.held*70;for(const p of o.zone){if(friends.some(u=>u.pos===p))n+=28;if(foes.some(u=>u.pos===p))n-=24;}n-=Math.min(...friends.flatMap(u=>o.zone.map(p=>distance(s,u.pos,p))))*5;}
 if(o?.kind==='defend'||o?.kind==='survive'){n+=s.round*30;if(preserve)for(const u of friends){const near=Math.min(10,...foes.map(v=>distance(s,u.pos,v.pos)));n+=near*3;}}
 if(preserve&&o?.kind==='defend')for(const v of foes)n+=Math.min(...o.zone.map(p=>distance(s,v.pos,p)))*4;
 return n;
}
export function commands(s){if(s.outcome||s.phase!=='player')return [];const out=[{kind:'end'}];for(const u of alive(s).filter(u=>u.team==='player'&&u.ap>0))for(const action of unitActions(s,u.id))for(const target of targets(s,u.id,action))out.push({kind:'act',id:u.id,action,target});return out;}
export function applyCommand(s,c){if(c.kind==='end')return endRound(s);if(c.kind==='act')return act(s,c.id,c.action,c.target).ok;return false;}
export function replay(initial,steps){const s=checkpoint(initial);for(const [i,c] of steps.entries()){if(s.outcome||!applyCommand(s,c))throw Error('Illegal replay command '+i); }return s;}
export function plan(initial,{width=8,maxDepth=32,maxNodes=12000,policy='baseline',allowAction=()=>true}={}){
 if(!Number.isInteger(width)||width<1||!Number.isInteger(maxDepth)||maxDepth<0||!Number.isInteger(maxNodes)||maxNodes<1)throw Error('Invalid search budget');
 if(!['baseline','preserve'].includes(policy))throw Error('Invalid planner policy');
 const root=checkpoint(initial);let frontier=[{state:root,steps:[],value:score(root,policy)}],best=frontier[0],nodes=0,depth=0;const seen=new Set([combatKey(root)]);
 const result=(entry,status)=>({status,nodes,depth,steps:entry.steps,score:entry.value,outcome:entry.state.outcome,round:entry.state.round,hp:Object.fromEntries(entry.state.units.map(u=>[u.id,u.hp]))});
 if(root.outcome==='victory')return result(best,'victory');
 for(depth=1;depth<=maxDepth&&frontier.length&&nodes<maxNodes;depth++){const next=[];for(const entry of frontier){for(const c of commands(entry.state)){if(c.kind==='act'&&!allowAction(entry.state,c))continue;if(nodes>=maxNodes)break;nodes++;const state=checkpoint(entry.state);if(!applyCommand(state,c))continue;state.undo=null;const key=combatKey(state);if(seen.has(key))continue;seen.add(key);const candidate={state,steps:[...entry.steps,c],value:score(state,policy)};if(candidate.value>best.value)best=candidate;if(state.outcome==='victory'&&policy==='baseline')return result(candidate,'victory');if(!state.outcome)next.push(candidate);}if(nodes>=maxNodes)break;}next.sort((a,b)=>b.value-a.value);frontier=next.slice(0,width);}
 return result(best,best.state.outcome==='victory'?'victory':'not-found');
}
