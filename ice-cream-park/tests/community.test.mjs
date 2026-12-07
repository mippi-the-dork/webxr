import assert from 'node:assert/strict';
import {newPark,sharedFragment,readShared,proofLayout} from '../creative-core.mjs';
import {encodeLevel,decodeLevel,validateLevel} from '../level-codec.mjs';
import {fresh,build,boardFor,start,step,next,mastery} from '../sim.mjs?v=20261207-4';
import {remixPark,creditText,visitPark,finishPark,passportEntry,loadPassport,compareRuns,runSummary,parseParkLink,canonicalFragment,parkURL,remixURL,shareResultText,PASSPORT_KEY,MAX_PARKS} from '../community.mjs';
const level=validateLevel({...newPark(),name:'Sunny Park',creator:'Mippi',orders:[newPark().orders[0],newPark().orders[0]]});
const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)},base='https://example.com/webxr/ice-cream-park/?testPark=1&view=2d';
const fragment=sharedFragment(level);let g=fresh(0,level);const tile=boardFor(g).tiles.find(t=>t.x===-3&&t.z===-1);
assert.ok(build(g,tile.id,'mango'));const proof=[],results=[];
for(let i=0;i<2;i++){assert.ok(start(g));for(let n=0;n<500&&g.phase==='run';n++)step(g,1);assert.equal(g.correct,2);proof.push(proofLayout(g));results.push({correct:g.correct,total:2,mastery:mastery(g)});if(i===0)assert.ok(next(g));}
assert.equal(g.attempts,2);assert.equal(g.phase,'won');
const verified=sharedFragment(level,proof),park=readShared(verified);
assert.ok(park.verification.perfect);
assert.ok(visitPark(storage,park,verified).saved);assert.equal(passportEntry(storage,level).visits,1);
const win=finishPark(storage,park,verified,results,g.attempts);assert.ok(win.newBest&&win.saved);assert.equal(win.summary.medals,8);assert.equal(passportEntry(storage,level).completions,1);
visitPark(storage,readShared(fragment),fragment);
assert.equal(passportEntry(storage,level).fragment,verified);assert.equal(loadPassport(storage).length,1);
assert.ok(!finishPark(storage,park,verified,results,4).newBest);assert.equal(passportEntry(storage,level).best.attempts,2);
assert.equal(passportEntry(storage,level).completions,2);
assert.equal(runSummary(level,[results[0]],2),null);assert.equal(runSummary(level,[undefined,results[1]],2),null);assert.equal(runSummary(level,results,1),null);
assert.ok(compareRuns(win.summary,{...win.summary,attempts:3})>0);
assert.ok(shareResultText(level,win.summary).includes('4/4 cones accepted'));
assert.ok(!finishPark({getItem(){throw Error()},setItem(){throw Error()}},park,verified,results,2).saved);
assert.equal(parseParkLink(parkURL(base,verified)).fragment,verified);assert.equal(parseParkLink(encodeLevel(level)).park.level.name,level.name);assert.equal(canonicalFragment(readShared(fragment+'&proof=bad'),fragment+'&proof=bad'),fragment);
assert.equal(parkURL(base,verified,'2d').split('#')[0],'https://example.com/webxr/ice-cream-park/?view=2d');assert.ok(remixURL(base,verified).includes('creative.html?remix=1#level='));assert.ok(!remixURL(base,verified).includes('proof='));
const remix=remixPark(level);assert.equal(remix.creator,undefined);assert.equal(remix.name,'Sunny Park Remix');assert.equal(creditText(remix),'Remix of Sunny Park by Mippi');assert.deepEqual(decodeLevel(encodeLevel(remix)),remix);assert.deepEqual(remixPark({...remix,creator:'Another'}).remixOf,remix.remixOf);assert.equal(level.creator,'Mippi');assert.throws(()=>validateLevel({...remix,remixOf:{name:'<img>'}}));
for(let i=0;i<MAX_PARKS+2;i++){const l=validateLevel({...level,name:'Park '+i});visitPark(storage,{level:l,verification:null},sharedFragment(l));}
assert.equal(loadPassport(storage).length,MAX_PARKS);assert.equal(loadPassport(storage)[0].name,'Park '+(MAX_PARKS+1));map.set(PASSPORT_KEY,'bad');assert.deepEqual(loadPassport(storage),[]);
console.log('Community park passport, shared/draft identity, real-run personal bests, retries, local storage fallback, remix lineage, links, and bounded history passed.');
