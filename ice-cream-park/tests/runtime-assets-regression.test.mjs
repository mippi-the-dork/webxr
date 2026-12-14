import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,statSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
const assets=join(root,'assets');
function walk(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(join(dir,e.name)):[join(dir,e.name)]);}
test('runtime model catalog has real GLB files with complete headers',()=>{
 const flavors=['mango','blackberry','apple','strawberry','blueberry','tangerine','cherry','reclaim'];
 const files=[
 ...flavors.map(t=>'carts/'+(t==='reclaim'?'unscooper':t)+'.glb'),
 ...['tree','statue','picnic','fountain','fallenlog','fixture-plinth','bird','shrub','flowers','tallgrass'].map(t=>'props/'+t+'.glb'),
 ...['entrance','exit'].flatMap(t=>[1,2,3].map(n=>'props/'+t+'-arch-'+n+'.glb')),
 ...['standard','express','cluster','preloaded'].map(t=>'cones/'+t+'.glb'),
 ...flavors.filter(t=>t!=='reclaim').map(t=>'cones/scoops/'+t+'.glb'),
 'terrain/kit.glb','terrain/pebble-paver.glb'];
 for(const file of files){
  const data=readFileSync(join(assets,'models',file));
  assert.ok(data.length>=20,file);assert.equal(data.toString('ascii',0,4),'glTF',file);
  assert.equal(data.readUInt32LE(4),2,file);assert.equal(data.readUInt32LE(8),data.length,file);
 }
});
test('seven normal soundtrack arrangements have at least one compressed runtime format',()=>{
 const missingVariants=[];
 for(let track=1;track<=7;track++){
  const name='Scoop_Loop_Arrangement_'+String(track).padStart(2,'0');
  const available=suffix=>['ogg','mp3'].some(ext=>{const p=join(assets,'music',name+suffix+'.'+ext);return existsSync(p)&&statSync(p).size>1024;});
  assert.ok(available(''),'missing compressed soundtrack '+name);
  for(const speed of [2,4])if(!available('_'+speed+'x'))missingVariants.push(name+'_'+speed+'x');
 }
 console.log('Optional accelerated soundtrack variants absent:',JSON.stringify(missingVariants));
});
test('music folder excludes WAV masters and oversized individual runtime assets',()=>{
 const files=walk(join(assets,'music'));
 assert.deepEqual(files.filter(p=>/\.wav$/i.test(p)),[],'keep source masters outside deployed music folder');
 for(const file of files)assert.ok(statSync(file).size<=16*1024*1024,'oversized music asset: '+file);
});
