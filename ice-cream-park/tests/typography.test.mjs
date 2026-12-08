import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const file=name=>readFileSync(new URL('../'+name,import.meta.url));
const css=file('typography.css').toString();
for(const [name,weight] of [['Chewy-400',400],['BalsamiqSans-400',400],['BalsamiqSans-700',700]]){
 assert.ok(css.includes(name+'.woff2'));
 const font=file('assets/fonts/'+name+'.woff2');
 assert.equal(font.subarray(0,4).toString(),'wOF2');
 assert.equal(font.readUInt32BE(8),font.length);
 assert.match(css,new RegExp(name+'\\.woff2.*font-weight:'+weight));
}
assert.match(file('assets/fonts/Chewy-LICENSE.txt').toString(),/Apache License/);
assert.match(file('assets/fonts/BalsamiqSans-OFL.txt').toString(),/SIL Open Font License/);
for(const page of ['index.html','creative.html'])assert.match(file(page).toString(),/typography\.css\?v=20261208-37/);
assert.match(css,/--park-body-font:"Balsamiq Sans"/);
assert.match(css,/--park-display-font:Chewy/);
console.log('Local display and UI typefaces, weights, licenses and cache versions passed.');
