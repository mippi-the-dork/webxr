// Level layouts and order goals are authored independently.
// Each level uses the same tile dimensions; paths are cardinal waypoints.
const order=(recipe,count=3,pace=1,extra={})=>({recipe:recipe.split(' '),count,pace,gap:4,required:count===2?2:count-1,par:recipe.split(' ').length+1,...extra});
const input=(stack,pace=1,extra={})=>({stack:stack?stack.split(' '):[],pace,...extra});
export const LEVEL_DEFS=[
 {name:'First service',money:6,path:[[-5,-3],[5,-3],[5,0],[-5,0],[-5,3],[5,3]],obstacles:[[-3,-1],[-1,-1],[2,-2],[0,1],[3,2],[6,3]],fixtures:[],orders:[
  order('mango',2,1,{idea:'Place a cart where a cone meets its flash.',par:1,cartPar:1}),order('mango apple',3,1,{idea:'Scoops must arrive in the right order.',par:2,cartPar:2}),order('apple mango',3,1,{idea:'The same flavors can make a different order.',par:2,cartPar:2}),order('mango mango apple',3,1,{idea:'A cart may scoop twice on a winding path.',par:3,cartPar:2}),order('mango apple blueberry',3,1,{idea:'Combine all three timings.',par:3,cartPar:3})]},
 {name:'Switchback',money:8,path:[[-5,3],[5,3],[5,1],[-4,1],[-4,-3],[4,-3]],obstacles:[[-2,-2],[1,2],[3,-1],[5,-3],[0,-4]],fixtures:[],orders:[
  order('mango cherry',3,1,{pre:'mango',idea:'Top a cone that already has a scoop.',par:1,cartPar:1}),order('mango blueberry cherry',3,1,{idea:'Add the Cherry after the flavors.',par:3,cartPar:3}),order('mango cherry',4,1,{inputs:[input(''),input('mango cherry')],idea:'The finished cones must stay finished. A Cherry blocks later scoops.',par:2,cartPar:2}),order('mango mango cherry',3,.5,{idea:'Slow cones can stay in range for two activations.',par:3,cartPar:2}),order('blueberry apple cherry',3,1.5,{idea:'Fast cones meet different flashes.',par:3,cartPar:3})]},
 {name:'Compact lanes',money:6,path:[[-5,-3],[3,-3],[3,-1],[-3,-1],[-3,2],[5,2]],obstacles:[[-1,-4],[5,-2],[0,0],[1,3],[-5,1]],fixtures:[],orders:[
  order('mango blackberry',3,1,{idea:'Separate two flavors that fire together.',par:3,cartPar:2}),order('blackberry mango',3,1,{idea:'Reverse the timing with position.',par:3,cartPar:2}),order('mango blackberry apple',3,.5,{idea:'Avoid overlap as slow cones travel.',par:4,cartPar:3}),order('mango apple blackberry',3,1.5,{idea:'Reach different tiles at the same beat.',par:4,cartPar:3}),order('mango blueberry blackberry cherry',3,1,{idea:'Combine shared beats and a topping.',par:5,cartPar:4})]},
 {name:'Crossing lanes',money:8,path:[[5,-3],[-4,-3],[-4,0],[4,0],[4,3],[-5,3]],obstacles:[[0,-2],[-2,1],[2,2],[-5,-1],[0,4]],fixtures:[],orders:[
  order('blackberry strawberry',3,1,{idea:'Use the two new flavor families.',par:4,cartPar:2}),order('mango tangerine apple',3,1.5,{idea:'Plan for a fast cone.',par:4,cartPar:3}),order('blueberry strawberry cherry',3,.5,{idea:'Do not scoop twice by accident.',par:4,cartPar:3}),order('mango blackberry tangerine cherry',3,1,{idea:'Keep same-beat carts apart.',par:6,cartPar:4}),order('mango apple tangerine blackberry cherry',3,1,{pre:'mango',idea:'Build on the incoming scoop.',par:6,cartPar:4})]},
 {name:'Prep route',money:8,path:[[-5,2],[4,2],[4,-2],[-4,-2],[-4,0],[1,0]],obstacles:[[-2,3],[1,1],[3,-3],[-3,-3],[5,0]],fixtures:[],orders:[
  order('blackberry apple',3,1,{pre:'mango',idea:'Remove the wrong incoming flavor first.',par:5,cartPar:3}),order('mango cherry',4,1,{inputs:[input('mango apple'),input('mango blueberry')],idea:'Different wrong toppings can be removed the same way.',par:3,cartPar:2}),order('blackberry mango strawberry',3,.5,{idea:'Remove extra scoops when needed.',par:5,cartPar:3}),order('mango apple',4,1,{inputs:[input('mango'),input('mango cherry')],idea:'Remove a cap without losing the scoop beneath it.',par:5,cartPar:2}),order('mango apple blueberry cherry',3,1,{idea:'Combine adding, removing and protecting.',par:5,cartPar:4})]},
 {name:'Long route',money:9,path:[[5,3],[-5,3],[-5,-3],[5,-3],[5,0],[-2,0]],obstacles:[[-3,2],[0,-2],[2,1],[3,-4],[-3,-1]],fixtures:[{x:5,z:4,type:'mango'}],orders:[
  order('mango strawberry blueberry',3,1,{idea:'Use the fixed Mango cart.',par:3,cartPar:2}),order('apple blackberry cherry',3,1,{idea:'Remove or cancel the fixed Mango scoop.',par:5,cartPar:4}),order('mango mango apple cherry',3,.5,{idea:'Use the fixture more than once.',par:4,cartPar:3}),order('mango strawberry tangerine blackberry cherry',3,1.5,{idea:'Plan around the fixture at high speed.',par:7,cartPar:4}),order('mango blackberry apple blueberry strawberry cherry',3,1,{idea:'Combine all timing groups.',par:7,cartPar:5})]},
 {name:'Apple station',money:9,lots:[[-4,-4],[-6,-4],[-1,-4],[-2,-1],[4,-4],[6,-2],[-6,0],[2,0],[6,2],[-5,3],[4,4]],path:[[-5,-3],[4,-3],[4,3],[-4,3],[-4,0],[1,0]],obstacles:[[-2,-2],[0,-4],[2,2],[-2,1],[5,1]],fixtures:[{x:-4,z:-4,type:'apple'}],orders:[
  order('apple blueberry',3,1,{idea:'Choose the cart reach that fits.',par:3,cartPar:1}),order('apple blackberry cherry',3,1,{idea:'Use narrow coverage to separate actions.',par:5,cartPar:2}),order('apple strawberry mango',3,.5,{idea:'A narrow pattern can remove a repeat.',par:5,cartPar:2}),order('apple tangerine blackberry cherry',3,1.5,{idea:'A longer reach can catch a fast cone.',par:7,cartPar:3}),order('mango apple blueberry cherry',3,1,{idea:'Work around the fixed Apple cart.',par:6,cartPar:3})]},
 {name:'Tight turns',money:10,path:[[5,-2],[-3,-2],[-3,1],[3,1],[3,3],[-5,3]],obstacles:[[2,-3],[-1,-1],[0,0],[4,2],[-2,4]],fixtures:[{x:2,z:-1,type:'reclaim'}],orders:[
  order('blueberry mango apple',3,1,{idea:'Plan around the fixed Unscooper.',par:4,cartPar:3}),order('strawberry blackberry cherry',3,1.5,{idea:'Keep needed scoops away from the Unscooper.',par:5,cartPar:3}),order('mango tangerine mango',3,.5,{idea:'Use the narrow reaches on tight turns.',par:4,cartPar:2}),order('apple blueberry mango cherry',4,1,{inputs:[input(''),input('mango')],idea:'Make different starting cones match.',par:7,cartPar:4}),order('blackberry strawberry tangerine apple cherry',3,1,{idea:'Keep multiple same-beat flavors from clashing.',par:8,cartPar:5})]},
 {name:'Blueberry station',money:10,path:[[-5,3],[3,3],[3,0],[-4,0],[-4,-3],[5,-3]],obstacles:[[-2,2],[1,1],[4,2],[0,-2],[-2,-4]],fixtures:[{x:-3,z:4,type:'blueberry'}],orders:[
  order('blueberry mango',3,1,{idea:'Keep the fixed Blueberry scoop.',par:1,cartPar:1}),order('blueberry apple cherry',3,1,{idea:'Protect the desired stack.',par:2,cartPar:2}),order('blueberry blackberry strawberry',4,1,{inputs:[input('',1),input('',1.5)],idea:'Two cone speeds need the same recipe.',par:6,cartPar:2}),order('blueberry mango tangerine cherry',3,1.5,{phase:2,idea:'Cones enter one beat later on this order.',par:5,cartPar:3}),order('mango apple strawberry cherry',3,1,{idea:'Remove the fixed Blueberry, then replace it.',par:7,cartPar:5})]},
 {name:'Two-lane service',money:12,path:[[-5,-3],[5,-3],[5,-1],[-5,-1]],extraPaths:[[[-5,1],[5,1],[5,3],[-5,3]]],obstacles:[[0,0],[-2,0],[2,0]],fixtures:[],orders:[
  order('mango apple',4,1,{inputs:[input('',1,{route:'choice'})],idea:'Choose a lane before starting.',par:2,cartPar:2}),order('mango blueberry',4,1,{inputs:[input('',1,{route:0}),input('',1,{route:1})],idea:'Serve both lanes.',par:4,cartPar:3}),order('mango cherry',4,1,{inputs:[input('mango',1,{route:0}),input('mango',1.5,{route:1})],idea:'Top cones moving at two speeds.',par:2,cartPar:1}),order('mango apple',4,1,{inputs:[input('',1,{route:0}),input('',1,{route:1,recipe:['mango','blueberry']})],idea:'Each exit needs a different flavor.',par:5,cartPar:3}),order('mango apple cherry',4,1,{inputs:[input('mango',1,{route:0}),input('mango',1.5,{route:1,phase:2,recipe:['mango','blueberry','cherry']})],idea:'Combine lanes, speeds, recipes and timing.',par:10,cartPar:3})]}
];

// The first screen teaches only what is available now; help accumulates these lessons.
export const LEVEL_LESSONS=[
 {title:'Make ice cream!',steps:[
  'Pick a flavor. Tap an empty square to place a machine.',
  'When its colored squares flash, each cone on them gets a scoop.',
  'Match the scoops in the order.',
  'Tap a machine, then an empty square to move it. Double tap to sell it.'
 ]},
 {title:'Cherry',steps:[
  'A Cherry goes on top of a scoop.',
  'No more scoops can go on top of a Cherry.'
 ]},
 {title:'Blackberry',steps:[
  'Blackberry and Mango act at the same time.',
  'If both try to scoop onto the same cone, neither works.'
 ]},
 {title:'Strawberry and Tangerine',steps:[
  'Strawberry acts at the same time as Apple.',
  'Tangerine acts at the same time as Blueberry.'
 ]},
 {title:'Unscooper',steps:[
  'The Unscooper removes the top scoop or Cherry.',
  'Use it to fix cones with the wrong scoops.'
 ]},
 {title:'Fixed machines',steps:[
  'Some machines are already on the board.',
  'You cannot move, sell, or upgrade them.'
 ]},
 {title:'New scoop patterns',steps:[
  'Only marked grass squares can hold carts here.',
  'Hold a machine to see its patterns.',
  'Pick a new pattern for $2.',
  'The dot is the machine. Colored squares show where it works.'
 ]},
 {title:'Tight turns',steps:[
  'One machine can reach more than one part of the path.',
  'Change its pattern to avoid extra scoops.'
 ]},
 {title:'Blueberry station',steps:[
  'A Blueberry machine is already on the board.',
  'Keep its scoops or use the Unscooper to remove them.'
 ]},
 {title:'The final level',steps:[
  'Some orders use two paths or different recipes.',
  'Check which cone goes to which exit.'
 ]}
];
