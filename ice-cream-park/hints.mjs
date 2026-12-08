// One authored nudge per order, pointing to a rule rather than a placement.
export const CAMPAIGN_HINTS=[
 'A cone needs to be inside the yellow outline when Mango flashes.',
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
 'Slow cones can be served more than once by overlapping coverage.',
 'A fast cone only visits every other tile center on a beat.',
 'Fast and normal cones do not reach the same tiles on the same beat.',
 'Strawberry triggers on beat two; Tangerine triggers on beat three.',
 'Think about how far a fast cone travels between flavor beats.',
 'A slow cone can pick up extra scoops if a stand covers too much path.',
 'Same-beat flavors need separate opportunities to serve a cone.',
 'The incoming Mango is already the bottom scoop.',
 'The Unscooper removes only the top scoop.',
 'Different flavors on top can all be removed by the same stand.',
 'Slow and fast cones need not meet the same Unscooper.',
 'The Unscooper can remove a Cherry as well as an ordinary scoop.',
 'A finished Cherry cone cannot accept extra scoops.',
 'A fixed stand can serve both fast and normal cones.',
 'Fixed stands obey the same cancellation and removal rules as movable stands.',
 'A slow cone may meet the same fixed stand twice.',
 'At double speed, a cone moves two tiles between each beat.',
 'A Cherry protects the scoops underneath it from additional flavors.',
 'A narrower or longer pattern can reach a tile the default pattern misses.',
 'A smaller coverage pattern can separate fast cones from normal ones.',
 'Narrow reach can prevent repeated scoops on slow cones.',
 'A two-tile reach can catch a cone that skips nearby tile centers.',
 'Notice which scoop the fixed stand places before adding your own.',
 'A log always removes the top scoop, even if it is a Cherry.',
 'The log removes only one scoop; the order of the layers matters.',
 'Slow cones have extra opportunities to collect replacement scoops.',
 'Two different starting stacks can become the same stack after removal.',
 'A log can remove a scoop you intended to keep.',
 'A spoiled scoop must be removed, not covered up.',
 'Cones entering on different beats meet the bird at different times.',
 'Fast cones and normal cones can pass through the same area on different beats.',
 'Empty cones do not have scoops to be spoiled.',
 'A fixed stand is not necessarily adding a flavor the recipe needs.',
 'A selectable lane changes which stands the cones encounter.',
 'Stands can serve either lane if their coverage reaches it.',
 'A shared stand might reach both lanes but only trigger when one cone is there.',
 'Different exits can require different recipes.',
 'Think about each incoming cone’s lane, speed and entry beat separately.'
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
