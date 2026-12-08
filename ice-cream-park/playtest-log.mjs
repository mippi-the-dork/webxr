// Opt-in, bounded, local-only aggregate data. No identifiers, layout coordinates,
// URLs, player text, device information, exact timestamps, or automatic uploads.
export const REPORT_KEY='scoop-loop-playtest-report-v1';
const LIMIT=160;
const FIELDS=['visits','planningSeconds','productionSeconds','guideSeconds','attempts','passed','failed','stopped','placements','moves','sales','upgrades','undo','hints1','hints2','hints3','guide','welcome','practice','accepted','rejected','missing','extra','wrong','sequence','spoiled'];
const blank=()=>({version:1,enabled:false,orders:[],lastOrder:null});
const safeKey=/^(campaign|bonus):\d{1,3}$|^park:[0-9a-f]{8}:\d{1,2}$/;
const number=v=>Number.isFinite(v)&&v>=0?Math.min(1e9,v):0;
export function reportOrderKey(game,code=''){
 if(!game.customLevel)return (game.wave>=50?'bonus:':'campaign:')+game.wave;
 let hash=2166136261;for(const c of code)hash=Math.imul(hash^c.charCodeAt(0),16777619);
 return 'park:'+(hash>>>0).toString(16).padStart(8,'0')+':'+game.wave;
}
export function loadPlaytestLog(storage){
 try{const x=JSON.parse(storage?.getItem(REPORT_KEY));if(x?.version!==1||!Array.isArray(x.orders))return blank();
 const seen=new Set(),orders=x.orders.filter(r=>r&&safeKey.test(r.order)&&!seen.has(r.order)&&seen.add(r.order)).slice(0,LIMIT).map(r=>({order:r.order,...Object.fromEntries(FIELDS.map(k=>[k,number(r[k])]))}));
 return {version:1,enabled:x.enabled===true,orders,lastOrder:safeKey.test(x.lastOrder)?x.lastOrder:null};}catch{return blank();}
}
export function createPlaytestLog(storage){
 let data=loadPlaytestLog(storage),dirty=false;
 const flush=()=>{if(!dirty)return true;try{storage?.setItem(REPORT_KEY,JSON.stringify(data));if(!storage)return false;dirty=false;return true;}catch{return false;}};
 const entry=key=>{if(!data.enabled||!safeKey.test(key))return null;let r=data.orders.find(r=>r.order===key);if(!r){r={order:key,...Object.fromEntries(FIELDS.map(k=>[k,0]))};data.orders.push(r);if(data.orders.length>LIMIT)data.orders.shift();}data.lastOrder=key;dirty=true;return r;};
 return {
 get enabled(){return data.enabled;},
 setEnabled(value){data.enabled=!!value;dirty=true;return flush();},
 add(key,field,count=1){if(!FIELDS.includes(field)||!Number.isFinite(count)||count<=0)return;const r=entry(key);if(r)r[field]=number(r[field]+count);},
 flush,clear(){const enabled=data.enabled;data={...blank(),enabled};dirty=true;return flush();},
 snapshot(){return structuredClone({...data,orders:data.orders.map(r=>({...r,planningSeconds:Math.round(r.planningSeconds),productionSeconds:Math.round(r.productionSeconds),guideSeconds:Math.round(r.guideSeconds)}))});}
 };
}
