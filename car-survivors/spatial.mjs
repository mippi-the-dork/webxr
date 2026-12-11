export class SpatialGrid {
 constructor(size=5){this.size=size;this.cells=new Map()}
 rebuild(items){this.cells.clear();for(const e of items){const k=this.key(e.x,e.z);if(!this.cells.has(k))this.cells.set(k,[]);this.cells.get(k).push(e)}}
 key(x,z){return Math.floor(x/this.size)+','+Math.floor(z/this.size)}
 *near(x,z,r){for(let i=Math.floor((x-r)/this.size);i<=Math.floor((x+r)/this.size);i++)for(let j=Math.floor((z-r)/this.size);j<=Math.floor((z+r)/this.size);j++)for(const e of this.cells.get(i+','+j)||[])yield e}
}
