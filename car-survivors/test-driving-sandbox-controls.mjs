import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('./driving-sandbox.html',import.meta.url),'utf8'),js=readFileSync(new URL('./driving-sandbox.mjs',import.meta.url),'utf8');
for(const id of ['simulation','branches','close-approaches','escape-pressure']){assert.ok(!html.includes('id="'+id+'"'));assert.ok(!js.includes("$('"+id+"')"))}
for(const match of js.matchAll(/\$\('([^']+)'\)/g))assert.ok(html.includes('id="'+match[1]+'"'),match[1]);
assert.ok(!js.includes('createNavigationScheduler'));assert.ok(!js.includes('routeLines'));assert.ok(js.includes('return createSandboxFlowNavigation'));assert.ok(js.includes('e.visualYaw=smoothFlowVisualYaw'));
assert.match(html,/id="traffic" checked/);assert.match(html,/id="flow-adaptive-traffic" checked/);assert.match(html,/value="30" selected/);assert.doesNotMatch(html,/id="flow-density" checked/);
assert.match(html,/id="enemy-count"[^>]*value="200"/);
console.log('Flow-only sandbox controls and defaults passed');
