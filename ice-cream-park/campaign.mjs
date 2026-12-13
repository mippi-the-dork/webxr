// Level layouts and order goals are authored independently.
// Board dimensions grow with the campaign; paths are cardinal waypoints.
const order=(recipe,count=3,pace=1,extra={})=>({recipe:recipe.split(' '),count,pace,gap:4,required:count===2?2:count-1,par:recipe.split(' ').length+1,...extra});
const input=(stack,pace=1,extra={})=>({stack:stack?stack.split(' '):[],pace,...extra});
export const LEVEL_DEFS=[
 {name:'Sundae School',money:4,width:8,height:6,path:[[-3,-2],[2,-2],[2,1]],obstacles:[[0,0]],fixtures:[],orders:[
  order('mango',2,1,{idea:'Match the cone position to the trigger beat of the stand.',par:1,cartPar:1}),order('mango apple',3,1,{idea:'Scoops must arrive in the right order.',par:2,cartPar:2}),order('apple mango',3,1,{idea:'The same flavors can make a different order.',par:2,cartPar:2}),order('mango mango apple',3,.5,{idea:'A slow cone can collect two scoops from one stand.',par:3,cartPar:2}),order('mango apple blueberry',3,1,{idea:'Combine all three timing groups.',par:3,cartPar:3})]},
 {name:'Cherry on Top',money:5,width:8,height:6,path:[[-3,1],[2,1],[2,-2],[-3,-2]],obstacles:[[-1,0]],fixtures:[],orders:[
  order('mango cherry',3,1,{pre:'mango',idea:'Top a cone that already has a scoop.',par:1,cartPar:1}),order('mango blueberry cherry',3,1,{idea:'Add the Cherry after the flavors.',par:3,cartPar:3}),order('mango cherry',4,1,{inputs:[input(''),input('mango cherry')],idea:'The finished cones must stay finished. A Cherry blocks later scoops.',par:2,cartPar:2}),order('mango mango cherry',3,.5,{idea:'Slow cones can stay in range for two activations.',par:3,cartPar:2}),order('apple blueberry cherry',3,2,{idea:'Fast cones travel two tiles each beat.',par:3,cartPar:3})]},
 {name:'Berry Beat Junction',money:5,width:10,height:7,path:[[-4,-2],[3,-2],[3,0],[-2,0]],obstacles:[[0,-3],[0,1]],fixtures:[],orders:[
  order('mango blackberry',3,1,{idea:'Separate two flavors that trigger together.',par:3,cartPar:2}),order('blackberry mango',3,1,{idea:'Reverse the timing with position.',par:3,cartPar:2}),order('mango blackberry apple',3,.5,{idea:'Avoid overlap as slow cones travel.',par:4,cartPar:3}),order('mango apple blackberry',3,2,{idea:'Reach different tiles at the same beat.',par:4,cartPar:3}),order('mango blueberry blackberry cherry',4,1,{inputs:[input('',1),input('',2,{recipe:['mango','blackberry','cherry']})],idea:'Different-speed cones need different flavors on the same route.',par:6,cartPar:5})]},
 {name:'Fruit Loop',money:6,width:10,height:8,path:[[3,-3],[-4,-3],[-4,0],[3,0]],obstacles:[[0,-1],[-2,1],[2,1]],fixtures:[],orders:[
  order('strawberry tangerine',3,1,{idea:'Pair both newly unlocked flavors.',par:4,cartPar:2}),order('mango tangerine apple',3,2,{idea:'Plan for a fast cone.',par:4,cartPar:3}),order('blueberry strawberry cherry',3,.5,{idea:'Do not scoop twice by accident.',par:4,cartPar:3}),order('mango blackberry tangerine cherry',3,1,{idea:'Keep same-beat stands apart.',par:6,cartPar:4}),order('mango apple tangerine blackberry cherry',4,1,{inputs:[input('mango'),input('mango',2,{recipe:['mango','apple','cherry']})],idea:'Build on the incoming scoop.',par:6,cartPar:4})]},
 {name:'Scoop Salvage',money:6,width:12,height:8,path:[[-5,2],[4,2],[4,-2],[-4,-2],[-4,0],[-2,0]],obstacles:[[-2,3],[1,1],[3,-3],[-3,-3],[5,0]],fixtures:[],orders:[
  order('blackberry apple',3,1,{pre:'mango',idea:'Remove the wrong incoming flavor first.',par:5,cartPar:3}),order('mango cherry',4,1,{inputs:[input('mango apple'),input('mango blueberry'),input('mango mango')],idea:'Different wrong toppings can be removed the same way.',par:3,cartPar:2}),order('mango strawberry',4,.5,{inputs:[input('mango blueberry',.5),input('mango',2)],idea:'Remove the wrong scoop from the slow cone before adding the requested flavor to both types.',par:5,cartPar:3}),order('mango apple',4,1,{inputs:[input('mango'),input('mango cherry'),input('mango strawberry')],idea:'Remove a cap without losing the scoop beneath it.',par:5,cartPar:3}),order('mango apple blueberry cherry',4,1,{inputs:[input(''),input('mango cherry',1,{recipe:['mango','cherry']})],idea:'Serve two recipes without ruining the finished cone.',par:5,cartPar:4})]},
 {name:'Mango Mainstay',money:6,width:12,height:9,path:[[4,3],[-5,3],[-5,-3],[4,-3]],obstacles:[[-3,2],[0,-2],[2,1],[3,-4],[-3,-1]],fixtures:[{"x":4,"z":4,"type":"mango"}],orders:[
  order('mango strawberry blueberry',4,1,{inputs:[input(''),input('',2,{recipe:['mango','blueberry']})],idea:'Use the fixed Mango stand at two speeds.',par:3,cartPar:2}),order('apple blackberry cherry',3,1,{idea:'Remove or cancel the fixed Mango scoop.',par:5,cartPar:4}),order('mango mango apple cherry',3,.5,{idea:'Use the fixture more than once.',par:4,cartPar:3}),order('mango strawberry tangerine blackberry cherry',3,2,{idea:'Plan around the fixture at high speed.',par:7,cartPar:4}),order('mango blackberry apple blueberry strawberry cherry',4,1,{inputs:[input(''),input('mango cherry',1,{recipe:['mango','cherry']})],idea:'Combine all timing groups without spoiling a capped cone.',par:7,cartPar:5})]},
 {name:'Apple Patch',money:6,width:13,height:9,path:[[-5,-3],[4,-3],[4,3],[-4,3],[-4,0],[1,0]],obstacles:[[-2,-2],[0,-4],[2,2],[-2,1],[5,1]],fixtures:[{"x":-4,"z":-4,"type":"apple"}],lots:[[-4,-4],[-6,-4],[-1,-4],[-2,-1],[4,-4],[6,-2],[-6,0],[2,0],[6,2],[-5,3],[4,4]],orders:[
  order('apple blueberry',3,1,{idea:'A fixed layout needs a different pattern to reach the right tile.',par:3,cartPar:1}),order('apple blackberry cherry',4,1,{inputs:[input(''),input('',2,{recipe:['apple','cherry']})],idea:'Use narrow coverage for different-speed cones.',par:5,cartPar:2}),order('apple strawberry mango',3,.5,{idea:'A narrow pattern can remove a repeat.',par:5,cartPar:2}),order('apple tangerine blackberry cherry',4,2,{inputs:[input('',2),input('',1,{recipe:['apple','blackberry','cherry']})],idea:'A longer reach can catch a fast cone.',par:7,cartPar:3}),order('mango apple blueberry cherry',3,1,{idea:'Work around the fixed Apple stand.',par:6,cartPar:3})]},
 {name:'Rocky Road',money:6,width:14,height:9,path:[[5,-2],[-3,-2],[-3,1],[3,1],[3,3],[-5,3]],obstacles:[[2,-3],[-1,-1],[0,0],[4,2],[-2,4]],fixtures:[{"x":2,"z":-1,"type":"reclaim"}],logs:[{route:0,s:10}],lots:[[-2,0],[-4,-3],[1,0],[-2,-3],[-3,-3],[-2,-1],[-1,-3],[2,0],[-6,2],[-1,0],[-1,2],[2,-1],[5,-3],[4,-1],[3,0],[-4,2],[0,2]],orders:[
  order('mango apple',3,1,{inputs:[input('mango blueberry')],idea:'The log knocks the top scoop off. Replace it after the log.',par:2,cartPar:2}),order('mango mango',4,2,{inputs:[input('mango',2),input('mango blueberry',1,{recipe:['mango']})],idea:'The log removes the top layer, so an extra topping can protect the scoop underneath.',par:4,cartPar:2}),order('mango tangerine',3,.5,{idea:'Use repeated scoops to survive the log.',par:4,cartPar:2}),order('apple blueberry mango cherry',4,1,{inputs:[input(''),input('mango')],idea:'Make different starting cones match.',par:5,cartPar:4}),order('blackberry strawberry tangerine apple cherry',3,1,{idea:'Build a five-scoop recipe after the log without clashing.',par:8,cartPar:5})]},
 {name:'Birds & Berries',money:7,width:16,height:10,path:[[-6,3],[5,3],[5,0],[-4,0],[-4,-3],[5,-3]],obstacles:[[-2,2],[1,1],[6,2],[0,-2],[-2,-4]],fixtures:[{"x":-4,"z":4,"type":"blueberry"}],birds:[{route:0,phase:2,period:4,drops:[18,26]}],lots:[[4,1],[-4,-4],[4,2],[0,-4],[-7,2],[-2,4],[4,-4],[-3,-4],[-5,-4],[-2,-1],[-6,2],[-1,-4],[-4,4],[5,4],[5,-1],[-3,1],[1,-1],[2,-4]],orders:[
  order('blueberry mango',3,1,{idea:'Keep the fixed Blueberry or replace the ruined scoop.',par:3,cartPar:2}),order('blueberry apple cherry',4,1,{inputs:[input('',1),input('',1,{phase:3})],idea:'The bird drops on the same tiles at predictable beats.',par:5,cartPar:4}),order('blueberry blackberry',4,1,{inputs:[input('',1),input('',2,{recipe:['blueberry','blackberry','strawberry']}),input('',1,{phase:3})],idea:'Aim Strawberry only at the fast cones.',par:9,cartPar:4}),order('blueberry cherry',3,2,{phase:2,idea:'Cones enter one beat later on this order.',par:5,cartPar:3}),order('mango apple strawberry cherry',3,1,{idea:'Remove the fixed Blueberry, then replace it.',par:7,cartPar:5})]},
 {name:'Double Dip Drive',money:6,width:16,height:10,path:[[-6,-4],[6,-4],[6,-2],[-6,-2]],obstacles:[[0,0],[-2,0],[2,0]],fixtures:[{"x":-6,"z":-5,"type":"mango"}],extraPaths:[[[-6,1],[5,1],[5,3],[-5,3]]],logs:[{route:1,s:10}],birds:[{route:0,phase:3,period:4,drops:[16,20]}],lots:[[-6,-3],[-4,-1],[-7,-3],[-5,-3],[6,1],[-5,2],[-4,-3],[0,-3],[-3,2],[-6,-5],[-4,2],[3,-3],[5,-3],[4,2],[0,2],[-6,0],[-1,0]],orders:[
  order('mango apple',4,1,{inputs:[input('',1,{route:'choice'})],idea:'Choose a lane before starting.',par:3,cartPar:2}),order('mango blueberry',4,1,{inputs:[input('',1,{route:0}),input('',1,{route:1})],idea:'Serve both lanes.',par:4,cartPar:4}),order('apple mango',4,1,{inputs:[input('',1,{route:0}),input('mango blueberry',2,{route:1,recipe:['mango']})],idea:'Reach the upper lane without affecting the lower lane.',par:4,cartPar:2}),order('mango apple',4,1,{inputs:[input('',1,{route:0}),input('',1,{route:1,recipe:['mango','blueberry']})],idea:'Each exit needs a different flavor.',par:5,cartPar:4}),order('mango apple',4,1,{inputs:[input('',1,{route:0}),input('mango blueberry',2,{route:1,phase:2,recipe:['mango','blueberry','cherry']})],idea:'Combine lanes, speeds, recipes and timing.',par:4,cartPar:3})]}
];

// The first screen teaches only what is available now; help accumulates these lessons.
export const LEVEL_LESSONS=[
 {title:'Welcome to Sundae School!',steps:[
  'Serve cones that match OUT on the ticket. IN is what arrives; NEED is how many must be correct.',
  'Pick an Ice Cream Stand, preview its pattern, and build on light grass.',
  'Start Order sends cones through IN on their entry beat. A stand can add a scoop only when a cone is in reach on its trigger beat.',
  'Two or more stands targeting the same cone on the same beat cancel, even if one would do nothing.',
  'Select a placed stand, then empty grass to move it. Select another ready, movable stand to swap. While placing a new stand, select a movable occupied tile to replace its stand; the old stand is refunded. Select outside the board or press Escape to cancel. Double tap to sell.'
 ]},
 {title:'Cherry on top!',steps:[
  'A Cherry needs at least one scoop underneath it. It blocks new scoops, not hazards or removal.',
  'Look beside the cone icon at IN: any scoops shown are already on the cone.'
 ]},
 {title:'Meet Blackberry!',steps:[
  'Blackberry and Mango both trigger on beat 1.',
  'Two stands targeting the same cone on the same beat cancel each other. Separate their coverage or serve the cone on different four-beat cycles.'
 ]},
 {title:'Two new flavors!',steps:[
  'Strawberry triggers on beat 2 with Apple. Tangerine triggers on beat 3 with Blueberry.',
  'Watch where cones are when each group flashes.'
 ]},
 {title:'Meet the Unscooper!',steps:[
  'The Unscooper triggers on beat 4 and removes one top layer, even a Cherry.',
  'Use it to fix the wrong scoop without losing the ones underneath.'
 ]},
 {title:'Some stands are here to stay',steps:[
  'Ice Cream Stands on stone bases are fixed. They trigger normally, but you cannot move, sell or upgrade them.',
  'Use their scoops or plan how to remove them.'
 ]},
 {title:'Mix up your patterns!',steps:[
  'Only light, marked grass plots are buildable. N, E, S and W on the map match pattern directions.',
  'Hold a flavor button or a player-placed stand to choose a different pattern for $2 extra.',
  'The dot shows the stand; colored tiles show its reach.'
 ]},
 {title:'Rocky Road!',steps:[
  'A log knocks off the top scoop once per cone as it crosses, even a Cherry.',
  'If crossing happens on a beat, the log acts before Ice Cream Stands. Think about which scoop is on top at the log.'
 ]},
 {title:'Watch out for birds!',steps:[
  'Birds fly from OUT toward IN. The white splatters mark where they drop.',
  'Bird droppings spoil the top scoop if a cone is there when they land. Empty cones are safe.',
  'Hazards trigger before Ice Cream Stands. Use the Unscooper to remove spoiled scoops.'
 ]},
 {title:'Double the paths, double the fun!',steps:[
  'Some orders send different cone types along two paths. Each type has its own recipe.',
  'Check each recipe’s speed badge and entry arrow: green is Path A, blue is Path B. Select a path before starting only if the order offers a choice.'
 ]}
];
