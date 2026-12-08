import * as T from '../ice-cream-park/vendor/three.module.js';
import {markerReplay} from '../shared/ar/marker-replay.mjs';
// Run from repository root: node tools/ar-replay.mjs [recording.json] [report.json]
import {readFileSync,writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {dirname,resolve} from 'node:path';
import {parseSensorRecording} from '../shared/ar/recording.mjs';
import {replayRecording} from '../shared/ar/replay.mjs';
export async function loadEngine(){
 const file=fileURLToPath(new URL('../shared/ar/vendor/viro/slam/tinyvio-slam.js',import.meta.url)),m={exports:{}};
 // Load the pinned, unmodified Emscripten CommonJS-compatible artifact.
 new Function('require','module','exports','__filename','__dirname',readFileSync(file,'utf8'))(createRequire(file),m,m.exports,file,dirname(file));
 return m.exports({wasmBinary:readFileSync(file.replace('.js','.wasm'))});
}
import {syntheticRecording} from '../shared/ar/synthetic-recording.mjs';
export {syntheticRecording};
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const input=process.argv[2],output=process.argv[3];
 const {recording,frame}=input?.endsWith('.arrec')?parseSensorRecording(readFileSync(input)):input?{recording:JSON.parse(readFileSync(input,'utf8')),frame:f=>new Uint8Array(readFileSync(resolve(dirname(input),f.file)))}:syntheticRecording();
 const marker=markerReplay(T,recording),result=await replayRecording(await loadEngine(),recording,frame,{onFrame:(...args)=>marker?.observe(...args)});if(marker)result.report.markerReplay=marker.summary();console.log(JSON.stringify(result.report,null,2));if(output)writeFileSync(output,JSON.stringify(result,null,2));
}
