import {orderTeachingFacts} from './modifier-guide.mjs?v=20261208-teach2';
// One authored nudge per order, pointing to a rule rather than a placement.
export const CAMPAIGN_HINTS=[
 'Mango adds a scoop only if the cone is in its highlighted reach on beat 1.',
 'The first scoop must be placed before the second one.',
 'Flavors can trigger in a different order as the cone reaches another section.',
 'Slow cones spend longer inside a stand’s reach.',
 'Each flavor triggers at a different beat.',
 'A cone that arrives with Mango only needs its topping.',
 'A Cherry stops further scoops from being added.',
 'A finished cone with a Cherry is protected from other flavors.',
 'One stand can serve the same slow cone more than once.',
 'Fast cones move two tiles between beats.',
 'Two stands on the same beat cancel if they reach the same cone, even if one would do nothing.',
 'The position of a stand matters just as much as its beat.',
 'A slow cone can stay inside one stand’s reach until it triggers again four beats later.',
 'A fast cone only visits every other tile center on a beat.',
 'Fast and normal cones do not reach the same tiles on the same beat.',
 'Strawberry triggers on beat two; Tangerine triggers on beat three.',
 'Think about how far a fast cone travels between flavor beats.',
 'A slow cone can pick up extra scoops if a stand covers too much path.',
 'Same-beat flavors need separate opportunities to serve a cone.',
 'The incoming Mango is already the bottom scoop.',
 'The Unscooper removes only the top scoop.',
 'Different flavors on top can all be removed by the same stand.',
 'Only one incoming stack has a scoop that needs removing.',
 'The Unscooper can remove a Cherry as well as an ordinary scoop.',
 'A finished Cherry cone cannot accept extra scoops.',
 'A fixed stand can serve both fast and normal cones.',
 'Fixed stands obey the same cancellation and removal rules as movable stands.',
 'A slow cone may meet the same fixed stand twice.',
 'At double speed, a cone moves two tiles between each beat.',
 'A Cherry protects the scoops underneath it from additional flavors.',
 'To pass without editing during production, you need a different pattern.',
 'A smaller coverage pattern can separate fast cones from normal ones.',
 'Narrow reach can prevent repeated scoops on slow cones.',
 'A longer reach may catch a fast cone that skips nearby tile centers.',
 'Notice which scoop the fixed stand places before adding your own.',
 'A log always removes the top scoop, even if it is a Cherry.',
 'The log takes the top layer. A disposable topping can protect the scoop beneath it.',
 'Slow cones have extra opportunities to collect replacement scoops.',
 'Two different starting stacks can become the same stack after removal.',
 'A log can remove a scoop you intended to keep.',
 'A spoiled scoop must be removed, not covered up.',
 'Cones entering on different beats meet the bird at different times.',
 'Fast cones and normal cones can pass through the same area on different beats.',
 'Empty cones do not have scoops to be spoiled.',
 'A fixed stand is not necessarily adding a flavor the recipe needs.',
 'Choosing Path A or B changes which Ice Cream Stands the cones encounter.',
 'Stands can serve either path if their pattern reaches it.',
 'A stand can serve both paths if a cone is in its pattern when it triggers.',
 'Different exits can require different recipes.',
 'Compare each cone type’s IN, OUT, speed, entry beat and path.'
];
export const ORDER_OF_OPERATIONS=[
 ['Move and cross logs','Cones move continuously. Crossing a log removes the top scoop immediately.'],
 ['Spawn and drop','On a beat, new cones enter first, then bird droppings spoil any top scoop they hit. Empty cones are unaffected.'],
 ['Trigger Ice Cream Stands','Hazards trigger first. All stands due on that beat then choose their targets. Two or more stands targeting the same cone cancel, even if one would have done nothing. Otherwise the single stand acts.'],
 ['Check the exit','An arriving cone is checked against its exact recipe. If arrival lands on a beat, its final stand action happens first.']
];
export function orderHint(game,order,board){
 if(!game.customLevel&&game.wave>=50&&order.idea)return order.idea;
 if(!game.customLevel)return CAMPAIGN_HINTS[game.wave]||'Follow the path flashes and match the stand timing.';
 if(order.idea)return order.idea;
 const topic=hintTopic(game,order,board);
 return ({bird:'Empty cones do not have scoops to be spoiled. Watch when birds reach their marked drop tiles.',log:'A log removes the top scoop once per cone as it crosses.',lane:'Check the path label and entry arrow on each recipe before building.',shifted:'Compare each entry beat with the stands’ trigger beats.',mixed:'Compare each numbered IN, OUT, speed and entry beat separately.',fixed:'Fixed stands trigger normally. Observe whether their actions help the recipe.',slow:'Slow cones can collect more than once from a stand.',fast:'Fast cones travel two tiles between beats.',remove:'Compare IN and OUT from the bottom up. An unwanted top layer may need removing.',loaded:'Keep the starting scoops that already match OUT.',cherry:'A Cherry blocks additional scoops, but hazards and the Unscooper can still affect it.',timing:'Think about the order of the scoops and the stand’s reach when it triggers.'})[topic];
}

// Three levels of help: rule, authored nudge, and a general way to investigate.
// No solution layouts, tile coordinates, or future cone positions are consulted.
const TOPIC_HINTS={
 timing:['A stand triggers once every four beats.','Watch the repeating beat numbers. Compare the stand’s trigger beat with the part of the path inside its pattern.'],
 stack:['OUT reads left to right, from bottom scoop to top scoop.','After a run, compare the required stack with the cone’s history. Think about the sequence of stands along the route.'],
 slow:['A slow cone travels half a tile per beat.','Look at how many triggers a cone experiences while inside one pattern. Consider whether a wider or narrower reach helps.'],
 fast:['A fast cone travels two tiles per beat.','Watch which tiles the cone crosses between triggers. Try a different part of the path or a different pattern if unlocked.'],
 cherry:['A Cherry blocks additional scoops, not removal or hazards.','Decide when the recipe should become protected. Check whether other stands or hazards act before or after that point.'],
 conflict:['Ice Cream Stands targeting the same cone on the same beat cancel.','Compare the coverage of stands in the same beat group. A cone can collect both flavors only at separate triggers.'],
 loaded:['IN shows the cone and its starting scoops. A cone icon alone means empty.','Compare IN with OUT from bottom to top. Identify what is already correct and what actually needs to change.'],
 remove:['The Unscooper removes only the top layer.','Think about which layer must be exposed before the removal. Check the sequence of additions and removals.'],
 fixed:['Fixed stands cannot be moved, sold or upgraded.','Start by observing what the fixed stand does to each cone. Decide whether that action helps or needs to be corrected later.'],
 pattern:['A pattern changes reach, not the trigger beat.','Inspect a stand’s pattern options. Consider whether it needs wider, narrower, or differently positioned coverage.'],
 log:['Logs remove one top layer as a cone crosses.','Inspect the stack before and after the log. Consider which layer can be replaced after the hazard.'],
 bird:['Birds spoil only the top layer on a drop tile.','After a run, check a cone’s history for bird encounters. An empty cone is safe, but a spoiled scoop must be removed.'],
 mixed:['Different cone types may need different recipes.','Read each numbered recipe separately. After a run, compare two types’ histories to see where their needs diverge.'],
 lane:['Each cone follows its assigned path.','Check the colored entry arrow and path label on each recipe. Check whether the same stands need to reach both paths or serve them separately.'],
 shifted:['Entry beat affects which stands a cone encounters.','Compare the Beat label and speed badge for each type. Path tile flashes follow 1× cones entering on Beat 1.']
};
const campaignTopics=[
 'timing','stack','stack','slow','timing','loaded','cherry','cherry','slow','fast',
 'conflict','timing','slow','fast','mixed','conflict','fast','slow','conflict','loaded',
 'remove','remove','mixed','remove','cherry','fixed','fixed','slow','fast','cherry',
 'pattern','pattern','slow','fast','fixed','log','log','log','mixed','log',
 'bird','shifted','fast','bird','fixed','lane','lane','lane','lane','mixed'
];
function hintTopic(game,order,board){
 if(!game.customLevel&&game.wave<50)return campaignTopics[game.wave]||'timing';
 const f=orderTeachingFacts(order);
 if(board.birds?.length)return 'bird';
 if(board.logs?.length)return 'log';
 if(f.lane)return 'lane';
 if(f.shifted)return 'shifted';
 if(f.removal)return 'remove';
 if(f.mixed)return 'mixed';
 if(board.fixtures?.length)return 'fixed';
 if(f.slow)return 'slow';if(f.fast)return 'fast';
 if(f.loaded)return 'loaded';
 if(f.cherry)return 'cherry';
 return 'timing';
}
export function progressiveHints(game,order,board){
 const [observation,direction]=TOPIC_HINTS[hintTopic(game,order,board)],application=orderHint(game,order,board);
 return [{label:'Remember the rule',text:observation},{label:'Think about this order',text:application},{label:'Where to look',text:direction}];
}
