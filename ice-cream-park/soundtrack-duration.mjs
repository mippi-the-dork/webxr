// Some compressed audio decoders expose encoder padding at the end of a loop.
// Accept at most 100 ms of trailing padding, never a meaningfully short master.
// Playback still loops at the authored duration rather than the padded duration.
export function usableSoundtrackDuration(actual,expected){return Number.isFinite(actual)&&Number.isFinite(expected)&&expected>0&&actual>=expected-.001&&actual<=expected+.1;}
