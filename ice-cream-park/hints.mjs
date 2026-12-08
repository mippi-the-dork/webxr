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
 'Two flavors on the same beat cancel if they reach the same cone.',
 'The position of a stand matters just as much as its beat.',
 'A slow cone can stay inside one stand’s reach through two trigger beats.',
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
 'A two-tile reach can catch a cone that skips nearby tile centers.',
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
 if(board.birds?.length)return 'Empty cones do not have scoops to be spoiled.';
 if(board.logs?.length)return 'A log removes only the top scoop.';
 if(order.inputs?.length>1)return 'Compare the incoming stack, speed and entry beat of each cone.';
 if(board.fixtures?.length)return 'Make use of a fixed stand, or deliberately undo its effect.';
 if(order.pace===.5)return 'Slow cones can collect more than once from a stand.';
 if(order.pace===2)return 'Fast cones travel two tiles between beats.';
 if(order.recipe.includes('cherry'))return 'A Cherry stops additional flavors from being added.';
 return 'Follow the path flashes and think about the order of the scoops.';
}

// Three levels of help: rule, authored nudge, and a general way to investigate.
// No solution layouts, tile coordinates, or future cone positions are consulted.
const TOPIC_HINTS={
 timing:['A stand triggers once every four beats.','Watch the repeating beat numbers. Compare the stand’s trigger beat with the part of the path inside its pattern.'],
 stack:['OUT reads left to right, from bottom scoop to top scoop.','Compare the first required scoop with the first action in a rejected cone’s history. Think about the sequence of stands along the route.'],
 slow:['A slow cone travels half a tile per beat.','Look at how many triggers a cone experiences while inside one pattern. Consider whether a wider or narrower reach helps.'],
 fast:['A fast cone travels two tiles per beat.','Watch which tiles the cone crosses between triggers. Try a different part of the path or a different pattern if unlocked.'],
 cherry:['A Cherry blocks any additional scoops.','Decide when the recipe should become protected. Check whether other stands or hazards act before or after that point.'],
 conflict:['Ice Cream Stands targeting the same cone on the same beat cancel.','Compare the coverage of stands in the same beat group. A cone can collect both flavors only at separate triggers.'],
 loaded:['IN shows the cone and its starting scoops. A cone icon alone means empty.','Compare IN with OUT from bottom to top. Identify what is already correct and what actually needs to change.'],
 remove:['The Unscooper removes only the top layer.','Think about which layer must be exposed before the removal. Check the sequence of additions and removals.'],
 fixed:['Fixed stands cannot be moved or sold.','Start by observing what the fixed stand does to each cone. Decide whether that action helps or needs to be corrected later.'],
 pattern:['A pattern changes reach, not the trigger beat.','Inspect a stand’s pattern options. Consider whether it needs wider, narrower, or differently positioned coverage.'],
 log:['Logs remove one top layer as a cone crosses.','Inspect the stack before and after the log. Consider which layer can be replaced after the hazard.'],
 bird:['Birds spoil only the top layer on a drop tile.','Check a rejected cone’s history for bird encounters. An empty cone is safe, but a spoiled scoop must be removed.'],
 mixed:['Different cone types may need different recipes.','Read each numbered recipe separately. Compare the histories of two different cone types to find where their needs diverge.'],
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
 if(board.birds?.length)return 'bird';
 if(board.logs?.length)return 'log';
 if(order.inputs?.some(c=>c.route==='choice'||c.route===1))return 'lane';
 if(order.inputs?.length>1)return 'mixed';
 if(board.fixtures?.length)return 'fixed';
 if(order.pace===.5)return 'slow';if(order.pace===2)return 'fast';
 if(order.pre||order.inputs?.some(c=>c.stack?.length))return 'loaded';
 if(order.recipe.includes('cherry'))return 'cherry';
 return 'timing';
}
export function progressiveHints(game,order,board){
 const [observation,direction]=TOPIC_HINTS[hintTopic(game,order,board)],application=orderHint(game,order,board);
 return [{label:'Observation',text:observation},{label:'Apply the rule',text:application},{label:'Where to look',text:direction}];
}
