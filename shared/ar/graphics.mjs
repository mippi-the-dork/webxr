// One listener per canvas, shared across sessions. A restored context does not
// make an old tracking session safe: clients must explicitly start a new one.
const states=new WeakMap();
export function graphicsState(renderer,canvas=renderer?.domElement){
 if(!canvas||typeof canvas!=='object')return {revision:0,lost:!!renderer?.getContext?.()?.isContextLost?.()};
 let state=states.get(canvas);
 if(!state){
  state={revision:0,lost:false};
  canvas.addEventListener?.('webglcontextlost',e=>{e.preventDefault();state.revision++;state.lost=true;});
  canvas.addEventListener?.('webglcontextrestored',()=>{state.lost=false;});
  states.set(canvas,state);
 }
 return {revision:state.revision,lost:state.lost||!!renderer?.getContext?.()?.isContextLost?.()};
}
