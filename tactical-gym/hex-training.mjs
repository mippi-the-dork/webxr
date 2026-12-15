import {hexDisk} from './hex.mjs';
import {createState,CLASSES,MAX_AP} from './hex-combat.mjs';
export const LESSONS=[
 {id:'lesson-strike',name:'1 · Move and strike',brief:'Vanguard has 2 AP. Move beside the enemy, then Strike from the side or rear.'},
 {id:'lesson-shove',name:'2 · Use the drop',brief:'The shield blocks frontal strikes. Shove the enemy downhill to bypass it.'},
 {id:'lesson-height',name:'3 · Open a firing lane',brief:'The ridge blocks the Ranger’s shot. Raise the Ranger’s tile with the Geomancer, then fire twice.'},
 {id:'lesson-reserve',name:'4 · Save for next turn',brief:'Keep unused AP to carry one into the next turn. Defeat the enemy using your increased action budget.'},
 {id:'lesson-facing',name:'5 · Break the shield',brief:'Compare the frontal and rear damage previews. Strike the Bulwark from behind.'},
 {id:'lesson-guard',name:'6 · Protect your ally',brief:'The Guardian Stone unlocks Guard. Protect the wounded Ranger before the enemy phase, then finish the attacker.'},
 {id:'lesson-earthworks',name:'7 · Build the earthworks',brief:'Raise both marked tiles to height +1. Victory depends on terrain, not eliminating enemies.'},
 {id:'lesson-extract',name:'8 · Reach the exit',brief:'Move the Geomancer onto the marked exit. Fight only if it helps you reach your destination.'},
 {id:'lesson-lunge',name:'9 · Beyond sword reach',brief:'The Lancer Stone unlocks Lunge, an attack that reaches two hexes. Defeat the enemy without approaching.'},
 {id:'lesson-combined',name:'10 · Coordinate the squad',brief:'The Ranger opens the enemy’s rear with Flare; the Vanguard follows with Strike.'},
 {id:'lesson-melee-access',name:'11 · Raise an ally',brief:'Raise the Vanguard’s tile to reach an elevated enemy, then Strike.'},
 {id:'lesson-shove-shot',name:'12 · Displace and shoot',brief:'Shove the enemy toward the Ranger, then Shoot for bonus damage.'}
];
export function lessonState(id){
 if(!LESSONS.some(l=>l.id===id))throw Error('Unknown lesson');
 const cells=hexDisk(2).map(coord=>({coord,h:0}));
 const at=(q,r)=>cells.findIndex(c=>c.coord[0]===q&&c.coord[1]===r);
 const height=(q,r,h)=>cells[at(q,r)].h=h;
 const make=(id,kind,team,q,r,face,hp=CLASSES[kind].hp)=>({id,kind,team,pos:at(q,r),face,hp,ap:MAX_AP});
 let units,modifiers=[],objective=null;
 if(id==='lesson-strike')units=[make('v','vanguard','player',-2,0,0),make('b','bulwark','enemy',0,0,3,3)];
 else if(id==='lesson-shove'){height(-1,0,1);height(0,0,1);height(1,0,-2);units=[make('v','vanguard','player',-1,0,0),make('b','bulwark','enemy',0,0,3,3)];}
 else if(id==='lesson-height'){height(0,0,1);units=[make('r','ranger','player',-1,0,0),make('g','geomancer','player',-1,1,0),make('m','marksman','enemy',1,0,3,6)];}
 else if(id==='lesson-reserve'){units=[make('r','ranger','player',-2,0,0),make('m','marksman','enemy',2,0,3,6)];height(0,0,2);height(1,0,2);height(2,0,2);}
 else if(id==='lesson-facing'){units=[make('v','vanguard','player',1,0,3),make('b','bulwark','enemy',0,0,3,3)];}
 else if(id==='lesson-guard'){modifiers=['guardian'];units=[make('v','vanguard','player',-1,0,0),make('r','ranger','player',0,-1,0,4),make('m','marksman','enemy',1,-1,3,3)];}
 else if(id==='lesson-earthworks'){units=[make('g','geomancer','player',-1,0,0),make('b','bulwark','enemy',2,0,3)];objective={kind:'construct',zone:[at(0,0),at(0,-1)],height:1,limit:3,held:0};}
 else if(id==='lesson-extract'){units=[make('g','geomancer','player',-1,0,0),make('b','bulwark','enemy',1,-1,3)];objective={kind:'escort',zone:[at(0,0)],escort:'g',limit:3,held:0};}
 else if(id==='lesson-lunge'){modifiers=['lancer'];units=[make('v','vanguard','player',-1,0,0),make('m','marksman','enemy',1,0,3,3)];}
 else if(id==='lesson-combined'){modifiers=['ability-flare'];units=[make('v','vanguard','player',1,0,3),make('r','ranger','player',-2,0,0),make('b','bulwark','enemy',0,0,0,3)];}
 else if(id==='lesson-melee-access'){height(0,0,2);units=[make('v','vanguard','player',-1,0,0),make('g','geomancer','player',-1,1,0),make('m','marksman','enemy',0,0,3,3)];}
 else if(id==='lesson-shove-shot'){units=[make('v','vanguard','player',-1,0,0),make('r','ranger','player',0,1,0),make('m','marksman','enemy',0,0,3,5)];}
 return createState(cells,units,{encounter:id,modifiers,objective});
}
