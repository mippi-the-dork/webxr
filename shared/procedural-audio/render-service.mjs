import {PCMCache} from './pcm-cache.mjs';
import {listPresets} from './index.mjs';
const defaultFactory=()=>new Worker(new URL('./render-worker.mjs',import.meta.url),{type:'module'});
// A single worker keeps synthesis memory and CPU bounded. Requests never render on the main thread.
export function createRenderService({maxBytes=32*1024*1024,maxPending=64,timeoutMs=30000,workerFactory=defaultFactory}={}){
  if(!Number.isInteger(maxPending)||maxPending<1||!Number.isFinite(timeoutMs)||timeoutMs<=0)throw new RangeError('Invalid queue limits');
  const cache=new PCMCache(maxBytes),known=new Set(listPresets().map(a=>a.relPath)),pending=new Map(),queue=[];
  let worker=null,current=null,timer=null,seq=0,closed=false,hits=0,misses=0,completed=0,failed=0;
  const terminate=()=>{if(worker){worker.terminate();worker=null}};
  function finish(error,result){
    const q=current;if(!q)return;
    clearTimeout(timer);timer=null;current=null;pending.delete(q.path);
    if(error){failed++;q.reject(error)}else{completed++;cache.set(q.path,result);q.resolve(result)}
    pump();
  }
  function broken(error){terminate();finish(error)}
  function pump(){
    if(closed||current||!queue.length)return;
    queue.sort((a,b)=>b.priority-a.priority||a.id-b.id);current=queue.shift();
    try{
      if(!worker){
        const w=workerFactory();worker=w;
        w.onmessage=({data})=>{
          if(worker!==w||!current||data.id!==current.id)return;
          if(data.error){finish(new Error(data.error));return}
          const r=data.result;
          if(!r||!Array.isArray(r.channels)||!r.channels.length||!r.channels.every(c=>c instanceof Float32Array)||r.meta?.relPath!==current.path){broken(new Error('Invalid worker result'));return}
          finish(null,r);
        };
        w.onerror=e=>{if(worker===w){e.preventDefault?.();broken(new Error(e.message||'Audio worker failed'))}};
        w.onmessageerror=()=>{if(worker===w)broken(new Error('Audio worker message failed'))};
      }
      timer=setTimeout(()=>broken(new Error('Audio generation timed out')),timeoutMs);
      worker.postMessage({id:current.id,path:current.path});
    }catch(e){broken(e)}
  }
  function request(path,priority=0){
    if(closed)return Promise.reject(new Error('Audio renderer closed'));
    if(!known.has(path))return Promise.reject(new RangeError('Unknown audio preset: '+path));
    const hit=cache.get(path);if(hit){hits++;return Promise.resolve(hit)}
    const existing=pending.get(path);
    if(existing){existing.priority=Math.max(existing.priority,Number.isFinite(priority)?priority:0);return existing.promise}
    if(pending.size>=maxPending)return Promise.reject(new Error('Audio generation queue full'));
    misses++;let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b});
    const q={id:++seq,path,priority:Number.isFinite(priority)?priority:0,promise,resolve,reject};
    pending.set(path,q);queue.push(q);pump();return promise;
  }
  async function preload(paths,priority=-10){
    // Sequential submission avoids filling the interactive queue or retaining every PCM result.
    const results=[];for(const path of new Set(paths)){try{await request(path,priority);results.push({path,ok:true})}catch(e){results.push({path,ok:false,error:String(e.message||e)})}}return results;
  }
  function close(){
    if(closed)return;closed=true;clearTimeout(timer);terminate();
    for(const q of pending.values())q.reject(new Error('Audio renderer closed'));
    pending.clear();queue.length=0;current=null;cache.clear();
  }
  return {request,preload,peek:path=>cache.get(path),clear:()=>cache.clear(),close,stats:()=>({...cache.stats(),pending:pending.size,queued:queue.length,hits,misses,completed,failed,closed})};
}
