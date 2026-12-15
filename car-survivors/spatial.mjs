export class SpatialGrid {
 constructor(size=5){this.size=size;this.cells=new Map()}
 rebuild(items){this.cells.clear();for(const e of items){const k=this.key(e.x,e.z);if(!this.cells.has(k))this.cells.set(k,[]);this.cells.get(k).push(e)}}
 key(x,z){return Math.floor(x/this.size)+','+Math.floor(z/this.size)}
 *near(x,z,r){for(let i=Math.floor((x-r)/this.size);i<=Math.floor((x+r)/this.size);i++)for(let j=Math.floor((z-r)/this.size);j<=Math.floor((z+r)/this.size);j++)for(const e of this.cells.get(i+','+j)||[])yield e}
}

// Road traffic hot path: numeric nested keys and pooled buckets. Preserve
// SpatialGrid's x-major, z-minor cell traversal and insertion order exactly.
export class NumericSpatialGrid {
 constructor(size=5){this.size=size;this.rows=new Map();this.rowPool=[];this.bucketPool=[]}
 rebuild(items){
  for(const row of this.rows.values()){
   for(const bucket of row.values()){bucket.length=0;this.bucketPool.push(bucket)}
   row.clear();this.rowPool.push(row)
  }
  this.rows.clear();
  for(const e of items){
   const x=Math.floor(e.x/this.size),z=Math.floor(e.z/this.size);
   let row=this.rows.get(x);if(!row){row=this.rowPool.pop()||new Map();this.rows.set(x,row)}
   let bucket=row.get(z);if(!bucket){bucket=this.bucketPool.pop()||[];row.set(z,bucket)}
   bucket.push(e)
  }
 }
 *near(x,z,r){
  const x0=Math.floor((x-r)/this.size),x1=Math.floor((x+r)/this.size),z0=Math.floor((z-r)/this.size),z1=Math.floor((z+r)/this.size);
  for(let i=x0;i<=x1;i++){
   const row=this.rows.get(i);if(!row)continue;
   for(let j=z0;j<=z1;j++){const bucket=row.get(j);if(bucket)yield* bucket}
  }
 }
}
