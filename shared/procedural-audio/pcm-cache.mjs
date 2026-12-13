// A byte-bounded LRU for generated PCM. Active playback buffers are owned separately.
export class PCMCache {
  constructor(maxBytes=32*1024*1024){
    if(!Number.isSafeInteger(maxBytes)||maxBytes<0)throw new RangeError('Invalid cache budget');
    this.maxBytes=maxBytes;this.bytes=0;this.entries=new Map();this.evictions=0;
  }
  get(key){const e=this.entries.get(key);if(!e)return undefined;this.entries.delete(key);this.entries.set(key,e);return e.value}
  set(key,value){const bytes=value.channels.reduce((n,c)=>n+c.byteLength,0);
    if(bytes>this.maxBytes)return false;
    this.delete(key);
    while(this.bytes+bytes>this.maxBytes&&this.entries.size){this.delete(this.entries.keys().next().value);this.evictions++}
    this.entries.set(key,{value,bytes});this.bytes+=bytes;return true;
  }
  delete(key){const e=this.entries.get(key);if(!e)return false;this.bytes-=e.bytes;return this.entries.delete(key)}
  clear(){this.entries.clear();this.bytes=0}
  stats(){return {bytes:this.bytes,maxBytes:this.maxBytes,entries:this.entries.size,evictions:this.evictions}}
}
