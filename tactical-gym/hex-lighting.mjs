// Shared low-cost lighting and material treatment. No shadow-map passes.
export const LIGHT_RIG={sky:0xf9edda,ground:0x617a72,ambient:1.35,key:0xffdfb8,keyIntensity:2.55,fill:0xb9d9ed,fillIntensity:.72};
export function surfaceFinish(kind){return {roughness:kind==='water'?.32:kind==='mud'?.79:kind==='stone'?.88:.96,metalness:0};}
export function miniatureFinish(color){const steel=[0xa6b8bc,0xc4cdce,0xa8b8bd,0xe8e8d9,0x65777b,0x87999a].includes(color),brass=[0xb69a69,0xd9c6a0].includes(color),leather=[0x554332,0x594735].includes(color);return {roughness:steel?.46:brass?.57:leather?.96:.86,metalness:steel?.24:brass?.12:0};}
export function contactShadow(kind){return kind==='board'?{radius:.49,opacity:.48}:kind==='wall'?{radius:.49,opacity:.52}: {radius:.47,opacity:.65};}
