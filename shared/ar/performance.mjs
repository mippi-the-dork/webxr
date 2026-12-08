// Bounded window of actual processing calls, not repeated renderer polls.
// A budget is a provisional screening target, never device certification.
export class ProcessingWindow{
 constructor({limit=120,budgetMs=20}={}){this.limit=limit;this.budgetMs=budgetMs;this.values=[];this.cursor=0;this.count=0;this.overBudget=0;this.maxMs=0;this.cached=null;this.cachedAt=-Infinity;}
 add(ms){if(!Number.isFinite(ms)||ms<0)return;this.count++;if(ms>this.budgetMs)this.overBudget++;this.maxMs=Math.max(this.maxMs,ms);if(this.values.length<this.limit)this.values.push(ms);else{this.values[this.cursor]=ms;this.cursor=(this.cursor+1)%this.limit;}}
 snapshot(now=performance.now()){if(!this.cached||now-this.cachedAt>=500){const a=[...this.values].sort((x,y)=>x-y);this.cached={calls:this.count,windowSamples:a.length,p50Ms:a.length?a[Math.floor(.5*(a.length-1))]:null,p95Ms:a.length?a[Math.floor(.95*(a.length-1))]:null,maxMs:this.count?this.maxMs:null,budgetMs:this.budgetMs,overBudget:this.overBudget};this.cachedAt=now;}return this.cached;}
}
