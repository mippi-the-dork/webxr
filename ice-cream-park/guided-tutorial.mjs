// Guided Sundae School: declarative steps; the game owns all actual actions.
export const TUTORIAL_KEY='scoop-loop-guided-v1';
const ui=(selector,title,body,action='continue')=>({target:{selector},title,body,action});
const tile=(x,z,title,body,action,expect={})=>({target:{x,z},title,body,action,expect});
const start=ui('#start','Start the order','Watch the cones move and the stands work.','start');
const finish=ui('#start','Great work!','Both cones matched OUT. Continue to your next lesson.','finish');
export const GUIDED_LESSONS={
 timing:[
  ui('#order-panel','Read the order','IN shows what arrives. OUT shows what each cone must look like when it leaves.'),
  ui('[data-type="mango"]','Choose Mango','A Mango Stand adds a mango scoop when it activates. Select it.','palette'),
  tile(-2,1,'Build here','Grass holds stands. This plot reaches the entrance tile on Beat 1.','tile',{type:'mango'}),
  ui('.palette-shell','Watch the four beats','Watch the four beat groups flash in order. Mango activates only on Beat 1.'),
  {target:{coverage:[-2,1]},title:'This is the stand’s reach',body:'The outlined path tiles are where Mango can serve a cone. A cone outside these tiles gets nothing, even on Beat 1.',action:'continue'},
  start,
  {target:{eventTile:true},title:'One scoop!',body:'Mango activated while the cone was in reach. A stand only serves cones in its pattern on its own beat.',action:'observe',event:'process'},
  finish
 ],
 coverage:[
  tile(-3,2,'Select this stand','It is too far from the path. Select it to see its reach.','tile',{inspect:true}),
  tile(-3,1,'Move closer','Move the stand to this grass plot. Moving costs nothing.','tile',{type:'mango',empty:[-3,2]}),
  {target:{coverage:[-3,1]},title:'Now the stand reaches the path',body:'Moving changes which path tiles the stand can reach. It still activates on Beat 1.',action:'continue'},
  start,
  finish
 ],
 stack:[
  ui('#order-panel','Read from bottom to top','Mango must be added before Apple. The order of scoops matters.'),
  tile(1,1,'Select Mango','Select the Mango Stand so we can swap the two stands.','tile',{inspect:true}),
  tile(-2,-1,'Swap the stands','Tap Apple to swap the two stands. Position determines which cone each stand reaches on its beat.','tile',{type:'mango'}),
  start,
  {target:{eventTile:true},title:'Mango goes first',body:'Mango was added on Beat 1. Apple must come later, on Beat 2.',action:'observe',event:'process',type:'mango'},
  finish
 ],
 speed:[
  ui('#order-panel','Half-speed cones','The ½× label means these cones travel half a tile each beat. They can remain in reach longer.'),
  tile(-3,1,'Select Mango','This stand adds only one scoop in its current position.','tile',{inspect:true}),
  tile(-2,1,'Move Mango here','Move it one tile so the cone is in reach on two Beat 1 activations.','tile',{type:'mango',empty:[-3,1]}),
  {target:{coverage:[-2,1]},title:'Same beat, longer in reach',body:'The cone moves more slowly, not the stand. Mango still activates every four beats.',action:'continue'},
  start,finish
 ],
 cherry:[
  ui('#order-panel','Finish with a Cherry','These cones already have Mango at IN. Add a Cherry before the fixed Mango stand can add another scoop.'),
  tile(3,1,'Select Cherry','Cherry activates on Beat 4. Its current position is too late.','tile',{inspect:true}),
  tile(0,1,'Move Cherry here','This position lets Cherry cap the cone before the next Mango trigger.','tile',{type:'cherry',empty:[3,1]}),
  start,
  {target:{eventTile:true},title:'The Cherry protects the scoop',body:'The Cherry is now on top. Further stands cannot add scoops while the Cherry remains.',action:'observe',event:'process',type:'cherry'},
  finish
 ],
 fast:[
  ui('#order-panel','Double-speed cones','A 2× cone moves two tiles each beat. It can skip a tile that a normal cone would reach.'),
  tile(-3,1,'Select Apple','Apple activates on Beat 2. The fast cone has already moved past this stand’s reach.','tile',{inspect:true}),
  tile(-1,1,'Move Apple here','Move the stand to reach the cone on Beat 2.','tile',{type:'apple',empty:[-3,1]}),
  start,
  {target:{eventTile:true},title:'Caught it!',body:'The faster cone reached this pattern on Beat 2. The stand’s timing has not changed.',action:'observe',event:'process',type:'apple'},
  finish
 ],
 clash:[
  ui('.palette-shell','Two stands, one beat','Mango and Blackberry both activate on Beat 1. If both target the same cone on that beat, neither adds a scoop.'),
  tile(-3,-1,'Select Blackberry','Its coverage overlaps Mango’s coverage at the entrance.','tile',{inspect:true}),
  tile(1,1,'Separate their reach','Move Blackberry farther along the path so each flavor gets its own turn.','tile',{type:'blackberry',empty:[-3,-1]}),
  start,
  {target:{eventTile:true},title:'Mango first','Only Mango reaches this cone on this Beat 1. Blackberry can serve it on a later Beat 1.',action:'observe',event:'process',type:'mango'},
  finish
 ],
 unscoop:[
  ui('#order-panel','Remove the extra scoop','These cones arrive with Mango and Apple. OUT wants only Mango.'),
  tile(-3,1,'Select the Unscooper','The Unscooper removes the top scoop on Beat 4. It cannot remove a scoop underneath another.','tile',{inspect:true}),
  tile(0,1,'Move it here','Place its reach where the cone will be on Beat 4.','tile',{type:'reclaim',empty:[-3,1]}),
  start,
  {target:{eventTile:true},title:'Apple removed','The top scoop is gone. Mango underneath stays in place.',action:'observe',event:'process',type:'reclaim'},
  finish
 ],
 'cherry-empty':[
  ui('#order-panel','A Cherry needs a scoop','These cones arrive empty. A Cherry cannot be placed on an empty cone.'),
  tile(-1,1,'Select Cherry','This stand activates too early, before Mango is added.','tile',{inspect:true}),
  tile(3,1,'Move Cherry later','Let the fixed Mango stand serve first, then add the Cherry.','tile',{type:'cherry',empty:[-1,1]}),
  start,
  {target:{eventTile:true},title:'Now the Cherry can stick',body:'There is already Mango beneath the Cherry, so the topping succeeds.',action:'observe',event:'process',type:'cherry'},
  finish
 ],
 fixed:[
  {target:{coverage:[-3,1]},title:'A stand belongs to the park',body:'The stone base identifies a fixed stand. It serves cones normally but cannot be moved, sold or upgraded.',action:'continue'},
  tile(0,1,'Select your Apple stand','Work around the fixed Mango stand. Only your own stands can be changed.','tile',{inspect:true}),
  tile(-2,-1,'Move Apple here','Mango serves first, then Apple finishes the recipe.','tile',{type:'apple',empty:[0,1]}),
  start,finish
 ],
 patterns:[
  tile(-3,2,'Hold the Mango stand','Hold this stand to open its pattern options. On a keyboard, select this tile and press U.','hold'),
  ui('#pattern-picker [data-pattern="north"]','Choose the north pattern','Use the compass to extend reach north toward the path. This costs $2 and does not change the activation beat.','pattern'),
  {target:{coverage:[-3,2]},title:'Reach farther',body:'The upgraded stand can now reach the path without moving. It still activates on Beat 1.',action:'continue'},
  start,finish
 ],
 hazard:[
  {target:{x:1,z:0},title:'Watch out for logs',body:'A log knocks off the top scoop once when a cone crosses it. Hazards act before stands on the same beat.',action:'continue'},
  tile(-3,1,'Select Mango','Adding Mango too early means the log removes it.','tile',{inspect:true}),
  tile(1,1,'Move Mango here','Let the log remove Apple first. Mango can then serve on that same beat.','tile',{type:'mango',empty:[-3,1]}),
  start,
  {target:{eventTile:true},title:'Hazard first, scoop second',body:'The log removed Apple and Mango replaced it on this beat. Look at the new stack.',action:'observe',event:'process',type:'mango'},
  finish
 ],
 bird:[
  ui('#park-features','Bird launch timing','Birds launch on their listed beat and travel toward the entrance. Droppings spoil the top scoop at marked tiles.'),
  tile(-3,1,'Select the Unscooper','A spoiled scoop must be removed, not covered up.','tile',{inspect:true}),
  tile(0,1,'Move the Unscooper here','Remove the spoiled scoop after the drop, before the fixed Mango stand serves.','tile',{type:'reclaim',empty:[-3,1]}),
  start,
  {target:{eventTile:true},title:'A spoiled scoop',body:'The bird has spoiled Mango. Watch the Unscooper remove it before the next stand adds a fresh scoop.',action:'observe',event:'hazard',hazard:'bird'},
  finish
 ],
 'entry-beat':[
  ui('#order-panel','Check the entry beat','These cones enter on Beat 3, not Beat 1. Stand activation beats do not change.'),
  tile(-3,1,'Select Mango','The cone has moved away by the time Mango activates.','tile',{inspect:true}),
  tile(-1,1,'Catch the shifted timing','Move Mango to the tile where the cone will be on Beat 1.','tile',{type:'mango',empty:[-3,1]}),
  start,
  {target:{eventTile:true},title:'Same stand, different entry',body:'Mango served on Beat 1, two beats after the cone entered on Beat 3.',action:'observe',event:'process',type:'mango'},
  finish
 ],
 'bird-empty':[
  ui('#park-features','Empty cones are safe','A bird cannot spoil a scoop that does not exist. We can use this to our advantage.'),
  tile(-3,1,'Select Mango','Adding a scoop before the bird drop exposes it to spoilage.','tile',{inspect:true}),
  tile(1,1,'Move Mango to the drop tile','The bird acts first. Leave the cone empty until Mango activates.','tile',{type:'mango',empty:[-3,1]}),
  start,
  {target:{eventTile:true},title:'Nothing to spoil',body:'The cone was empty when the bird acted. Mango then added a clean scoop.',action:'observe',event:'process',type:'mango'},
  finish
 ],
 lanes:[
  {target:{coverage:[-3,-3]},title:'One stand, two paths',body:'The fixed Mango stand reaches only Path B. Cones on Path A will miss it.',action:'continue'},
  ui('#route-b','Choose Path B','Select Path B to send the cones through the stand’s coverage.','route'),
  start,finish
 ]
};
export function loadTutorial(storage){try{const x=JSON.parse(storage?.getItem(TUTORIAL_KEY));return {done:Array.isArray(x?.done)?x.done.filter(id=>Object.hasOwn(GUIDED_LESSONS,id)):[],skipped:x?.skipped===true};}catch{return {done:[],skipped:false};}}
export function saveTutorial(storage,state){try{storage?.setItem(TUTORIAL_KEY,JSON.stringify(state));return !!storage;}catch{return false;}}
export function pendingLesson(state,wave,records={}){if(state.skipped)return null;for(const [id,at] of [['timing',0],['coverage',0],['stack',1],['speed',3],['cherry',5],['cherry-empty',6],['fast',9],['clash',10],['unscoop',20],['fixed',25],['patterns',30],['hazard',35],['bird',40],['entry-beat',41],['bird-empty',43],['lanes',45]]){if(wave>=at&&!records[at]&&!state.done.includes(id))return id;}return null;}
export function makeTutorial(id){if(!Object.hasOwn(GUIDED_LESSONS,id))return null;return {id,index:0,observed:false,eventTile:null};}
export const tutorialStep=t=>t?GUIDED_LESSONS[t.id]?.[t.index]??null:null;
export function advanceTutorial(t,action){if(tutorialStep(t)?.action!==action)return false;t.index++;return true;}
export function recordTutorialEvent(t,event){const st=tutorialStep(t);if(!t||t.observed||st?.action!=='observe'||event.kind!==st.event||(st.event==='hazard'?event.hazard!==st.hazard:event.type!==(st.type||'mango'))||!event.changed)return false;t.observed=true;t.eventTile=event.tile;return true;}
