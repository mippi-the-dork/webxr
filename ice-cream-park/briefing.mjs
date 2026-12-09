// Order-specific teaching, independent of layouts, solutions and player progress.
import {WAVES,ORDERS_PER_LEVEL} from './sim.mjs?v=20261208-25';
import {modifiersFor} from './modifier-guide.mjs?v=20261209-practice2';

// Each entry was reviewed against the actual incoming cones, recipe and park.
const FOCUS=[
 // Sundae School
 'Match Mango’s beat 1 to a cone inside its highlighted pattern.',
 'Apple triggers on beat 2. This order wants Mango underneath Apple.',
 'Same flavors, different stack! This time Apple goes underneath Mango.',
 'The ½× badge means half a tile per beat. The cones land on the same beat as before, but move a shorter distance. A stand may serve them again four beats later.',
 'Blueberry triggers on beat 3. Combine the three flavors in the ticket’s order.',
 // Cherry on Top
 'The cones arrive with Mango already on them. Add the Cherry topping on beat 4.',
 'A Cherry needs a scoop underneath and blocks any further scoops. Finish the flavors before topping.',
 'Some cones arrive empty; others are already finished. The same layout must serve both types.',
 'Half-speed cones may collect a flavor more than once before they are topped.',
 'The 2× badge means two tiles per beat. The cones land on the beat as before, but travel farther between landings.',
 // Berry Beat Junction
 'Mango and Blackberry both trigger on beat 1. They need separate chances to serve the same cone.',
 'Reverse the two beat-1 flavors. The position of each stand matters as much as its beat.',
 'Half-speed cones spend longer in reach. Watch for overlapping beat-1 patterns.',
 'Double-speed cones travel farther between triggers. Keep the two beat-1 flavors from clashing.',
 'Normal and fast cones have different recipes. Compare their speeds and requested stacks.',
 // Fruit Loop
 'Strawberry joins Apple on beat 2; Tangerine joins Blueberry on beat 3.',
 'The fast cones skip tile centers between beats. Consider the trigger beats of all three flavors.',
 'These slow cones can receive an extra scoop if they remain in a pattern through another trigger.',
 'Keep an eye on Mango and Blackberry: both trigger on beat 1.',
 'Both cone types enter with Mango, but their speeds and requested toppings differ.',
 // Scoop Salvage
 'The incoming Mango is not part of the requested stack. The Unscooper removes the top layer.',
 'Different incoming stacks share the same bottom scoop. Check what each type needs removed.',
 'The slow cone enters with an extra Blueberry; the fast cone enters with Mango only. Both need the same OUT stack.',
 'The incoming top layer varies. Even a Cherry can be removed by the Unscooper.',
 'Some cones need the full four-layer recipe; the preloaded, capped cones are already finished.',
 // Mango Mainstay
 'The fixed Mango stand is part of the park. Normal and fast cones have different recipes.',
 'The fixed Mango triggers normally, even though Mango is not requested on this ticket.',
 'A half-speed cone may collect from the fixed Mango more than once.',
 'Double-speed cones still encounter the fixed stand. Compare the requested stack with its beat.',
 'One cone type needs the full recipe; the other already has a Cherry-topped Mango.',
 // Apple Patch
 'The fixed Apple and marked build plots limit your options. A different pattern is needed to pass without moving stands during production. Patterns change reach, not trigger beat.',
 'The two speeds need different stacks. Narrower patterns can help distinguish them.',
 'Slow cones may receive repeated scoops. Changing a pattern changes how long the cone stays in reach.',
 'Fast and normal cones need different stacks. A longer pattern reaches farther from its stand.',
 'Plan around the fixed Apple and the limited build plots. Check the order of all four layers.',
 // Rocky Road
 'The log removes the top scoop once as each cone crosses it. If crossing happens on a beat, the log acts first.',
 'Both cone types cross the log, but they enter with different stacks and speeds.',
 'Slow cones have more time in reach, but the log still removes one top layer.',
 'The two incoming stacks differ, yet both must match the same recipe after crossing the log.',
 'All five layers must be correct at OUT. Remember that the log can remove a scoop you wanted to keep.',
 // Birds & Berries
 'Bird droppings spoil the top scoop at marked tiles. A spoiled scoop must be removed.',
 'Compare the Beat labels: some cones enter on Beat 3 instead of Beat 1. They reach the bird’s drop tiles at different times.',
 'These three cone types vary in speed, recipe or entry beat. Check each numbered recipe.',
 'The speed badge is 2× and the entrance label says Beat 2. Empty cones are safe from bird droppings.',
 'The fixed Blueberry is not requested. Watch for its trigger as well as bird droppings.',
 // Double Dip Drive
 'Choose Path A or Path B before starting. Each path has its own hazards and stands in reach.',
 'This time the paths are assigned: some cones travel on A, others on B. Serve both.',
 'Path A gets normal, empty cones; Path B gets fast, preloaded cones with a different recipe.',
 'Cones on different paths need different stacks. Read the numbered recipes and their colored entry arrows.',
 'Compare each recipe’s IN, OUT, speed, entry beat and path. Each cone type has its own recipe.'
];
export function campaignBriefing(wave,seen=[],{replay=false,includeLevel=false}={}){
 if(!Number.isInteger(wave)||!WAVES[wave])return null;
 const level=Math.floor(wave/ORDERS_PER_LEVEL),order=wave%ORDERS_PER_LEVEL,active=modifiersFor(WAVES[wave]);
 const previous=new Set(WAVES.slice(0,wave).flatMap(modifiersFor)),first=active.filter(k=>!previous.has(k));
 // First use is always taught, even if a later order was visited via a picker.
 // Reopening the briefing shows full illustrations for the current order only.
 const detailed=active.filter(k=>replay||first.includes(k)||!seen.includes(k));
 return {level,order,focus:FOCUS[wave],active,first,detailed,reminders:active.filter(k=>!detailed.includes(k)),levelLesson:order===0||includeLevel||replay,
  practice:order===0?['timing','cherry','clash','clash','unscoop','fixed','patterns','hazard','bird','lanes'][level]:wave===1||wave===2?'stack':first.includes('slow')?'speed':first.includes('fast')?'fast':first.includes('shifted')?'entry-beat':wave===6?'cherry-empty':wave===43?'bird-empty':null};
}
