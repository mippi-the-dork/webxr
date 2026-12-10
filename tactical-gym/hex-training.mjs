import {hexDisk} from './hex.mjs';
import {createState,CLASSES,MAX_AP} from './hex-combat.mjs';
export const LESSONS=[
 {id:'lesson-strike',name:'1 · Move and strike',brief:'Vanguard has 2 AP. Move beside the enemy, then Strike from the side or rear.'},
 {id:'lesson-shove',name:'2 · Use the drop',brief:'The shield blocks frontal strikes. Shove the enemy downhill to bypass it.'},
 {id:'lesson-height',name:'3 · Open a firing lane',brief:'The ridge blocks the Ranger’s shot. Raise the Ranger’s tile with the Geomancer, then fire twice.'}
];
export function lessonState(id){
 if(!LESSONS.some(l=>l.id===id))throw Error('Unknown lesson');
 const cells=hexDisk(2).map(coord=>({coord,h:0}));
 const at=(q,r)=>cells.findIndex(c=>c.coord[0]===q&&c.coord[1]===r);
 const height=(q,r,h)=>cells[at(q,r)].h=h;
 const make=(id,kind,team,q,r,face,hp=CLASSES[kind].hp)=>({id,kind,team,pos:at(q,r),face,hp,ap:MAX_AP});
 let units;
 if(id==='lesson-strike')units=[make('v','vanguard','player',-2,0,0),make('b','bulwark','enemy',0,0,3,3)];
 else if(id==='lesson-shove'){height(-1,0,1);height(0,0,1);height(1,0,-2);units=[make('v','vanguard','player',-1,0,0),make('b','bulwark','enemy',0,0,3,3)];}
 else{height(0,0,1);units=[make('r','ranger','player',-1,0,0),make('g','geomancer','player',-1,1,0),make('m','marksman','enemy',1,0,3,6)];}
 return createState(cells,units,{encounter:id});
}
