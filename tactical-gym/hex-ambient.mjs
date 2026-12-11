// Low-amplitude deterministic water motion. No simulation state or RNG.
export function waterRipple(seconds,index){const p=seconds*.9+index*1.618;return {scale:1+.12*Math.sin(p),opacity:.18+.08*Math.cos(p),rotation:p*.12};}
export function ambientAllowed(visible,reduced,animating,previewing){return visible&&!reduced&&!animating&&!previewing;}
