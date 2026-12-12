// Visual-only miniature landmarks. All geometry stays outside the playable road.
const themes={
'dead-end':{kind:'shop',color:0x75604e,accent:0x997b5b},
'scrap-city':{kind:'scrap',color:0x68504a,accent:0xa46b45},
terminal:{kind:'hangar',color:0x526879,accent:0x8296a5},
gridlock:{kind:'station',color:0x655c72,accent:0x8b8196},
training:{kind:'pavilion',color:0x6c755b,accent:0x9b9870},
final:{kind:'bunker',color:0x65444a,accent:0x9a6257}};
const cache=new Map();
export function landmarks(stage){if(cache.has(stage))return cache.get(stage);const theme=themes[stage]||themes['dead-end'],out=[];const add=(angle,radius,t,y,w,h,d,color,kind='block')=>out.push(Object.freeze({angle,radius,t,y,w,h,d,color,kind}));for(let i=0;i<8;i++){const a=(i+.22)*Math.PI/4,r=69;const base=(t,y,w,h,d,color=theme.color,kind='block')=>add(a,r,t,y,w,h,d,color,kind);switch(theme.kind){case 'shop':base(0,.3,5,.6,3);base(0,1.65,3.8,2.1,2.5);base(0,2.85,4.4,.3,3,theme.accent);for(const x of [-1.2,1.2])base(x,1.6,.7,.9,2.65,0x403a3b);break;case 'scrap':for(let j=0;j<3;j++){base(-1.8+j*1.8,.65,1.6,1.3,2.2,j%2?theme.accent:theme.color);base(-1.8+j*1.8,1.55,1.35,.5,1.9,0x51494a)}base(0,.15,6,.3,4,0x514b46);break;case 'hangar':base(0,1.6,5.6,3.2,4.2);base(0,3.35,6,.3,4.6,theme.accent);base(0,1.2,3.5,2.4,4.35,0x323e49);for(const x of [-2.3,2.3])base(x,3.7,.2,.7,.2,theme.accent);break;case 'station':base(0,.35,5.5,.7,4);for(const x of [-2,2])base(x,1.6,.25,2.5,.25);base(0,3,5.8,.35,4.2,theme.accent);base(0,1.4,2,1.4,1.6,0x49434f);break;case 'pavilion':base(0,.2,5,.4,4);for(const x of [-1.8,1.8]){base(x,1.35,.25,2.3,2.9);base(x,.6,1.1,.2,1.8,theme.accent)}base(0,2.65,5.3,.3,4.3,theme.accent);break;case 'bunker':base(0,1.25,5.4,2.5,4.2);base(0,2.7,5.8,.4,4.6,theme.accent);base(0,1.15,1.6,.6,4.35,0x30282e);for(const x of [-2,2])base(x,3.1,.65,.5,.65,0x484047,'tank');break;}}const result=Object.freeze(out);cache.set(stage,result);return result}
