import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../main.mjs',import.meta.url),'utf8');
test('HUD refresh does not reset orbit pose',()=>{
 const body=source.slice(source.indexOf('function updateViewFrame(){'),source.indexOf('function fit(){'));
 assert.match(body,/camera.setViewOffset/);assert.doesNotMatch(body,/controls.target|camera.position|flatCamera.reset/);
 assert.match(source,/if\(fitPending\)fit\(\);else if\(framePending\)updateViewFrame\(\)/);
 assert.match(source,/else\{framePending=true;msg\('Review the new order/);
 assert.match(source,/function rebuildBoard\(\).*fitPending=true/);
});