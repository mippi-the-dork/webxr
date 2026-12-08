import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const root=new URL('../',import.meta.url),read=name=>readFileSync(new URL(name,root));
const html=read('index.html').toString(),css=read('launcher.css').toString();
assert.match(html,/<title>WebXR Playground<\/title>/);
assert.match(html,/name="viewport" content="width=device-width/);
assert.match(html,/<a href="\.\/ice-cream-park\/" class="play-button"/);
assert.match(html,/class="game-visual" aria-label="Play Scoop Loop"/);
assert.match(html,/<h3>Scoop<br> Loop/);
assert.match(html,/<span>Play Scoop Loop<\/span>/);
assert.match(read('ice-cream-park/index.html').toString(),/<title>Scoop Loop<\/title>/);
assert.match(read('ice-cream-park/creative.html').toString(),/<title>Build a Park · Scoop Loop<\/title>/);
assert.doesNotMatch(html,/Ice Cream Park/);
for(const [, target] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
 if(target.startsWith('#'))assert.ok(html.includes('id="'+target.slice(1)+'"'),target);
 else if(target.startsWith('./'))assert.ok(existsSync(new URL(target.split('?')[0].endsWith('/')?target.split('?')[0]+'index.html':target.split('?')[0],root)),target);
}
for(const [,target] of css.matchAll(/url\("([^"]+)"\)/g))assert.ok(existsSync(new URL(target,root)),target);
const cover=read('assets/ice-cream-park-cover.webp');assert.equal(cover.subarray(8,12).toString(),'WEBP');
assert.ok(cover.length<500000,'Keep the static launcher image lightweight');
assert.match(css,/@media\(max-width:720px\)/);
assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);
assert.match(css,/:focus-visible/);
console.log('Launcher links, local artwork/fonts, mobile styling, keyboard focus and motion preference passed.');
