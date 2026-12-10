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
 ]
};
export function loadTutorial(storage){try{const x=JSON.parse(storage?.getItem(TUTORIAL_KEY));return {done:Array.isArray(x?.done)?x.done.filter(id=>Object.hasOwn(GUIDED_LESSONS,id)):[],skipped:x?.skipped===true};}catch{return {done:[],skipped:false};}}
export function saveTutorial(storage,state){try{storage?.setItem(TUTORIAL_KEY,JSON.stringify(state));return !!storage;}catch{return false;}}
export function pendingLesson(state,wave,records={}){if(state.skipped)return null;for(const [id,at] of [['timing',0],['coverage',0],['stack',1],['speed',3],['cherry',5]]){if(wave>=at&&!records[at]&&!state.done.includes(id))return id;}return null;}
export function makeTutorial(id){if(!Object.hasOwn(GUIDED_LESSONS,id))return null;return {id,index:0,observed:false,eventTile:null};}
export const tutorialStep=t=>t?GUIDED_LESSONS[t.id]?.[t.index]??null:null;
export function advanceTutorial(t,action){if(tutorialStep(t)?.action!==action)return false;t.index++;return true;}
export function recordTutorialEvent(t,event){const st=tutorialStep(t);if(!t||t.observed||st?.action!=='observe'||event.kind!==st.event||event.type!==(st.type||'mango')||!event.changed)return false;t.observed=true;t.eventTile=event.tile;return true;}
