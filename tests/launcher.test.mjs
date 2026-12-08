import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const root=new URL('../',import.meta.url),read=name=>readFileSync(new URL(name,root));
const html=read('index.html').toString(),css=read('launcher.css').toString();
assert.match(html,/<title>WebXR Playground<\/title>/);
assert.match(html,/name="viewport" content="width=device-width/);
assert.match(html,/<a href="\.\/ice-cream-park\/" class="play-button"/);
assert.match(html,/class="game-visual" aria-label="Play Scoop Loop"/);
assert.match(html,/<h3 class="game-title"><img class="game-logo" src="\.\/assets\/scoop-loop-logo\.svg\?v=5" width="587" height="482" alt="Scoop Loop"><\/h3>/);
const logo=read('assets/scoop-loop-logo.svg').toString();
assert.match(logo,/viewBox="0 0 587\.3 482\.4"/);
assert.match(logo,/version="1.1"/);
assert.match(logo,/<path\b/);
assert.doesNotMatch(logo,/<(?:text|image|script|foreignObject)\b/,'Logo must remain standalone vector outlines');
for(const [,reference] of logo.matchAll(/(?:xlink:href|href)="([^"]+)"/g)){
 assert.ok(reference.startsWith('#'),'Logo references must be local');
 assert.ok(logo.includes('id="'+reference.slice(1)+'"'),'Logo reference must resolve: '+reference);
}
assert.ok(logo.length<60000,'Keep the vector logo lightweight');
assert.match(css,/\.game-logo\{[^}]*height:auto/);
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
