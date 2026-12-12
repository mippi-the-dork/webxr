// Shared low-cost lighting and material treatment. No shadow-map passes.
export const LIGHT_RIG={sky:0xf9edda,ground:0x617a72,ambient:1.35,key:0xffdfb8,keyIntensity:2.55,fill:0xb9d9ed,fillIntensity:.72};
export function surfaceFinish(kind){return {roughness:kind==='water'?.32:kind==='mud'?.79:kind==='stone'?.88:.96,metalness:0};}
export function miniatureFinish(color){return {roughness:[0xa6b8bc,0xc4cdce,0xa8b8bd,0xe8e8d9,0x65777b].includes(color)?.48:.86,metalness:[0xa6b8bc,0xc4cdce,0xa8b8bd,0xe8e8d9,0x65777b].includes(color)?.22:0};}
export function contactShadow(kind){return kind==='board'?{radius:.49,opacity:.48}:kind==='wall'?{radius:.49,opacity:.52}: {radius:.47,opacity:.65};}
