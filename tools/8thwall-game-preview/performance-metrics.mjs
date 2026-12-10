// Application callback timing only. No camera frames, poses or engine internals.
export function createMetrics(){
 let last=null,count=0,sum=0,max=0,slow=0,readySince=null,lostSince=null,losses=0,recovered=0,longest=0,readyMs=0,first=null;
 const bins=new Uint32Array(501);
 return {
  frame(now){if(!Number.isFinite(now))return;if(last!==null&&now>last){const dt=now-last;count++;sum+=dt;max=Math.max(max,dt);if(dt>1000/30)slow++;bins[Math.min(500,Math.ceil(dt))]++;}last=now;},
  pause(){last=null;},
  readiness(ready,now){if(!Number.isFinite(now))return;if(ready){if(readySince!==null)return;if(first===null)first=now;if(lostSince!==null){longest=Math.max(longest,now-lostSince);recovered++;lostSince=null;}readySince=now;}else if(readySince!==null){readyMs+=Math.max(0,now-readySince);readySince=null;lostSince=now;losses++;}},
  snapshot(now){let n=0,p95=null;for(let i=0;i<bins.length&&count;i++){n+=bins[i];if(n>=Math.ceil(count*.95)){p95=i===500?'500+':i;break;}}return {callbackIntervals:count,meanCallbackHz:sum?Math.round(count*10000/sum)/10:null,p95CallbackIntervalMs:p95,maxCallbackIntervalMs:count?Math.round(max*10)/10:null,intervalsOver33ms:slow,readyMs:Math.round(readyMs+(readySince===null?0:Math.max(0,now-readySince))),trackingLosses:losses,recoveries:recovered,longestCompletedInterruptionMs:recovered?Math.round(longest):null,ongoingInterruptionMs:lostSince===null?null:Math.round(Math.max(0,now-lostSince)),firstReadyAtMs:first,physicalPerformanceValidated:false};}
 };
}
