// Research fixtures only: never used by production campaigns or saves.
import {battleFor,newExpedition} from '../expedition.mjs';
import {key,unit,validSave} from '../sim.mjs';
import {fight} from './campaign-audit.mjs';
export function variantBoard(node,variant){
 const s=battleFor(node,newExpedition(1,12).hp,[],12);
 if(variant==='control')return s;
 if(node==='warden'&&variant==='approach'){
  // Provide an additional flank approach, while retaining boss HP and armor.
  s.tiles[key(1,3)].h=0;
  s.tiles[key(1,2)].h=0;
 }else if(node==='warden'&&variant==='formation'){
  // Separate supporting enemies from the immediate approach, retaining all enemies.
  unit(s,'b2').pos=key(4,4);
 }else if(node==='defend'&&variant==='choke'){
  // Make an existing gate approach susceptible to a two-level terrain barrier.
  s.tiles[key(3,4)].h=2;
 }else if(node==='defend'&&variant==='position'){
  // Put Vanguard on the central approach rather than directly behind it.
  unit(s,'v').pos=key(3,4);
 }else throw Error('Unknown variant '+node+'/'+variant);
 if(!validSave(s))throw Error('Invalid experimental board '+node+'/'+variant);
 return s;
}
export function studyVariants(node,seed=1,width=8){
 const variants=node==='warden'?['control','approach','formation']:['control','choke','position'];
 return variants.flatMap(variant=>['systemic','progress'].map(policy=>({node,variant,policy,seed,...fight(variantBoard(node,variant),{seed,width,policy,rounds:12})})));
}
if(process.argv[1]?.endsWith('encounter-variants.mjs'))console.log(JSON.stringify(studyVariants(process.argv[2],Number(process.argv[3]??1),Number(process.argv[4]??8))));
