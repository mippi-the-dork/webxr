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
  ui('#palette','Watch the four beats','The four groups activate in order, then repeat. Mango activates on Beat 1.'),
  start,
  {target:{eventTile:true},title:'One scoop!',body:'Mango activated while the cone was in reach. A stand only serves cones in its pattern on its own beat.',action:'observe',event:'process'},
  finish
 ],
 coverage:[
  tile(-3,2,'Select this stand','It is too far from the path. Select it to see its reach.','tile',{inspect:true}),
  tile(-3,1,'Move closer','Move the stand to this grass plot. Moving costs nothing.','tile',{type:'mango',empty:[-3,2]}),
  start,
  finish
 ],
 stack:[
  ui('#order-panel','Read from bottom to top','Mango must be added before Apple. The order of scoops matters.'),
  tile(1,1,'Select Mango','Select the Mango Stand so we can swap the two stands.','tile',{inspect:true}),
  tile(-2,-1,'Swap the stands','Tap Apple to swap the two stands. Position determines which cone each stand reaches on its beat.','tile',{type:'mango'}),
  start,
  finish
 ]
};
export function loadTutorial(storage){try{const x=JSON.parse(storage?.getItem(TUTORIAL_KEY));return {done:Array.isArray(x?.done)?x.done.filter(id=>Object.hasOwn(GUIDED_LESSONS,id)):[],skipped:x?.skipped===true};}catch{return {done:[],skipped:false};}}
export function saveTutorial(storage,state){try{storage?.setItem(TUTORIAL_KEY,JSON.stringify(state));return !!storage;}catch{return false;}}
export function pendingLesson(state,wave,records={}){if(state.skipped)return null;for(const [id,at] of [['timing',0],['coverage',0],['stack',1]]){if(wave>=at&&!records[at]&&!state.done.includes(id))return id;}return null;}
export function makeTutorial(id){if(!Object.hasOwn(GUIDED_LESSONS,id))return null;return {id,index:0,observed:false,eventTile:null};}
export const tutorialStep=t=>t?GUIDED_LESSONS[t.id]?.[t.index]??null:null;
export function advanceTutorial(t,action){if(tutorialStep(t)?.action!==action)return false;t.index++;return true;}
export function recordTutorialEvent(t,event){if(!t||t.observed||event.kind!=='process'||event.type!=='mango'||!event.changed)return false;t.observed=true;t.eventTile=event.tile;return true;}
