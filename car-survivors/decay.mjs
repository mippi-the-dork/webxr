// Deterministic streetlight flicker used by the authored renderer.
export function lampFlicker(index,time){if(index%5!==2)return 1;const phase=((time+index*1.371)%8+8)%8;if(phase<.28)return .18+.22*Math.abs(Math.sin(phase*54));if(phase>4.1&&phase<4.25)return .38;return 1}
