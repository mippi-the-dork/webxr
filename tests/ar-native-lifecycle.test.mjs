import test from 'node:test';
import assert from 'node:assert/strict';
import {NativeProvider,readNativeFrame} from '../shared/ar/native.mjs';
import {ManagedProvider} from '../shared/ar/lifecycle.mjs';
const defer=()=>{let resolve,reject;const promise=new Promise((r,j)=>{resolve=r;reject=j;});return {promise,resolve,reject};};
const tick=()=>new Promise(r=>setImmediate(r));
class Session extends EventTarget{
 constructor(){super();this.ends=0;this.hits=0;this.hit={cancel:()=>this.hits++};}
 async end(){this.ends++;this.dispatchEvent(new Event('end'));}
 async requestReferenceSpace(){return {};}
 async requestHitTestSource(){return this.hit;}
}
const setup=(s,request=async()=>s,setSession=async()=>{})=>{let ends=0;const renderer={xr:{enabled:false,setReferenceSpaceType(){},setSession,getReferenceSpace:()=>({})}},raw=new NativeProvider({renderer,overlay:{},xr:{requestSession:request},onEnd:()=>ends++});return {raw,renderer,ends:()=>ends};};
test('native permission cancellation releases a late grant before renderer setup',async()=>{
 const grant=defer(),s=new Session();let bound=0;const {raw,renderer}=setup(s,()=>grant.promise,async()=>bound++),p=new ManagedProvider(raw),startup=p.start();await p.stop();await assert.rejects(startup,{name:'AbortError'});grant.resolve(s);await tick();assert.equal(s.ends,1);assert.equal(bound,0);assert.equal(renderer.xr.enabled,false);assert.equal(p.state,'stopped');
});
test('native external end while creating hit source cancels the late source',async()=>{
 const s=new Session(),hit=defer();s.requestHitTestSource=()=>hit.promise;const {raw,renderer,ends}=setup(s),start=raw.start();await tick();s.dispatchEvent(new Event('end'));hit.resolve(s.hit);await assert.rejects(start,{name:'AbortError'});assert.equal(s.hits,1);assert.equal(ends(),1);assert.equal(renderer.xr.enabled,false);assert.equal(raw.sample().tracking,'searching');
});
test('native renderer rejection and normal/concurrent shutdown are bounded',async()=>{
 const bad=new Session(),{raw:failed}=setup(bad,undefined,async()=>{throw Error('renderer rejected')});await assert.rejects(failed.start(),/renderer rejected/);assert.equal(bad.ends,1);
 const s=new Session(),{raw,renderer}=setup(s);await raw.start();assert.equal(renderer.xr.enabled,true);await Promise.all([raw.stop(),raw.stop()]);assert.equal(s.ends,1);assert.equal(s.hits,1);assert.equal(renderer.xr.enabled,false);
});
test('native invalid or expired frame is fail closed',()=>{
 const id=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],pose=matrix=>({getViewerPose:()=>({transform:{matrix}})});
 assert.equal(readNativeFrame(pose(id),{}).tracking,'tracking');const invalid=[...id];invalid[0]=2;assert.equal(readNativeFrame(pose(invalid),{}).tracking,'searching');
 assert.equal(readNativeFrame({getViewerPose(){throw new DOMException('expired','InvalidStateError');}},{}).tracking,'searching');
});
test('native cancel during renderer setup ends the session immediately',async()=>{
 const s=new Session(),binding=defer();const {raw}=setup(s,undefined,()=>binding.promise),p=new ManagedProvider(raw),startup=p.start();await tick();await p.stop();await assert.rejects(startup,{name:'AbortError'});assert.equal(s.ends,1);binding.resolve();await tick();assert.equal(p.state,'stopped');
});
test('native graphics loss rejects a late permission grant and ends an active session',async()=>{
 const grant=defer(),s=new Session();let bound=0;const {raw,renderer}=setup(s,()=>grant.promise,async()=>bound++);renderer.domElement=new EventTarget();
 const started=raw.start();renderer.domElement.dispatchEvent(new Event('webglcontextlost',{cancelable:true}));renderer.domElement.dispatchEvent(new Event('webglcontextrestored'));grant.resolve(s);
 await assert.rejects(started,/Graphics context lost/);assert.equal(s.ends,1);assert.equal(bound,0);
 const active=new Session(),{raw:provider,renderer:r}=setup(active);r.domElement=new EventTarget();assert.equal(provider.sample().tracking,'searching');await provider.start();
 r.domElement.dispatchEvent(new Event('webglcontextlost',{cancelable:true}));assert.equal(provider.sample().tracking,'restart required');await tick();assert.equal(active.ends,1);assert.equal(active.hits,1);assert.equal(provider.sample().tracking,'restart required');
});
