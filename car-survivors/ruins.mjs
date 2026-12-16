// Cosmetic fuel flame layout.
export function flamePoints(z,time){const out=[];for(let i=0;i<7;i++){const a=i*2.399963+(z.x+z.z)*.13,r=z.radius*Math.sqrt((i+.5)/7)*.83,t=(time*1.7+i*.173)%1;out.push({x:z.x+Math.cos(a)*r,z:z.z+Math.sin(a)*r,y:.25+t*.75,size:z.radius*(.22+.17*Math.sin(t*Math.PI)),alpha:Math.sin(t*Math.PI),color:t<.35?0xffc46c:0xf45c21})}return out}
