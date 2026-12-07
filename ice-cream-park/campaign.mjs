// Level layouts and order goals are authored independently.
// Board dimensions grow with the campaign; paths are cardinal waypoints.
const order=(recipe,count=3,pace=1,extra={})=>({recipe:recipe.split(' '),count,pace,gap:4,required:count===2?2:count-1,par:recipe.split(' ').length+1,...extra});
const input=(stack,pace=1,extra={})=>({stack:stack?stack.split(' '):[],pace,...extra});
export const LEVEL_DEFS=[
 {name:'Sundae School',money:4,width:8,height:6,path:[[-3,-2],[2,-2],[2,1]],obstacles:[[0,0]],fixtures:[],orders:[
  order('mango',2,1,{idea:'Place a cart where a cone meets its flash.',par:1,cartPar:1}),order('mango apple',3,1,{idea:'Scoops must arrive in the right order.',par:2,cartPar:2}),order('apple mango',3,1,{idea:'The same flavors can make a different order.',par:2,cartPar:2}),order('mango mango apple',3,.5,{idea:'A slow cone can collect two scoops from one cart.',par:3,cartPar:2}),order('mango apple blueberry',3,1,{idea:'Combine all three timing groups.',par:3,cartPar:3})]},
 {name:'Cherry on Top',money:5,width:8,height:6,path:[[-3,1],[2,1],[2,-2],[-3,-2]],obstacles:[[-1,0]],fixtures:[],orders:[
  order('mango cherry',3,1,{pre:'mango',idea:'Top a cone that already has a scoop.',par:1,cartPar:1}),order('mango blueberry cherry',3,1,{idea:'Add the Cherry after the flavors.',par:3,cartPar:3}),order('mango cherry',4,1,{inputs:[input(''),input('mango cherry')],idea:'The finished cones must stay finished. A Cherry blocks later scoops.',par:2,cartPar:2}),order('mango mango cherry',3,.5,{idea:'Slow cones can stay in range for two activations.',par:3,cartPar:2}),order('apple blueberry cherry',3,2,{idea:'Fast cones travel two tiles each beat.',par:3,cartPar:3})]},
 {name:'Berry Beat Junction',money:5,width:10,height:7,path:[[-4,-2],[3,-2],[3,0],[-2,0]],obstacles:[[0,-3],[0,1]],fixtures:[],orders:[
  order('mango blackberry',3,1,{idea:'Separate two flavors that fire together.',par:3,cartPar:2}),order('blackberry mango',3,1,{idea:'Reverse the timing with position.',par:3,cartPar:2}),order('mango blackberry apple',3,.5,{idea:'Avoid overlap as slow cones travel.',par:4,cartPar:3}),order('mango apple blackberry',3,2,{idea:'Reach different tiles at the same beat.',par:4,cartPar:3}),order('mango blueberry blackberry cherry',4,1,{inputs:[input('',1),input('',2,{recipe:['mango','blackberry','cherry']})],idea:'Different-speed cones need different flavors on the same route.',par:6,cartPar:5})]},
 {name:'Fruit Loop',money:6,width:10,height:8,path:[[3,-3],[-4,-3],[-4,0],[3,0]],obstacles:[[0,-1],[-2,1],[2,1]],fixtures:[],orders:[
  order('strawberry tangerine',3,1,{idea:'Pair both newly unlocked flavors.',par:4,cartPar:2}),order('mango tangerine apple',3,2,{idea:'Plan for a fast cone.',par:4,cartPar:3}),order('blueberry strawberry cherry',3,.5,{idea:'Do not scoop twice by accident.',par:4,cartPar:3}),order('mango blackberry tangerine cherry',3,1,{idea:'Keep same-beat carts apart.',par:6,cartPar:4}),order('mango apple tangerine blackberry cherry',4,1,{inputs:[input('mango'),input('mango',2,{recipe:['mango','apple','cherry']})],idea:'Build on the incoming scoop.',par:6,cartPar:4})]},
 {name:'Scoop Salvage',money:6,width:12,height:8,path:[[-5,2],[4,2],[4,-2],[-4,-2],[-4,0],[-2,0]],obstacles:[[-2,3],[1,1],[3,-3],[-3,-3],[5,0]],fixtures:[],orders:[
  order('blackberry apple',3,1,{pre:'mango',idea:'Remove the wrong incoming flavor first.',par:5,cartPar:3}),order('mango cherry',4,1,{inputs:[input('mango apple'),input('mango blueberry'),input('mango mango')],idea:'Different wrong toppings can be removed the same way.',par:3,cartPar:2}),order('mango strawberry',4,.5,{inputs:[input('mango blueberry',.5),input('mango',2)],idea:'Remove a wrong scoop from slow cones but leave fast cones alone.',par:5,cartPar:3}),order('mango apple',4,1,{inputs:[input('mango'),input('mango cherry'),input('mango strawberry')],idea:'Remove a cap without losing the scoop beneath it.',par:5,cartPar:3}),order('mango apple blueberry cherry',4,1,{inputs:[input(''),input('mango cherry',1,{recipe:['mango','cherry']})],idea:'Serve two recipes without ruining the finished cone.',par:5,cartPar:4})]},
 {name:'Mango Mainstay',money:6,width:12,height:9,path:[[4,3],[-5,3],[-5,-3],[4,-3]],obstacles:[[-3,2],[0,-2],[2,1],[3,-4],[-3,-1]],fixtures:[{"x":4,"z":4,"type":"mango"}],orders:[
  order('mango strawberry blueberry',4,1,{inputs:[input(''),input('',2,{recipe:['mango','blueberry']})],idea:'Use the fixed Mango cart at two speeds.',par:3,cartPar:2}),order('apple blackberry cherry',3,1,{idea:'Remove or cancel the fixed Mango scoop.',par:5,cartPar:4}),order('mango mango apple cherry',3,.5,{idea:'Use the fixture more than once.',par:4,cartPar:3}),order('mango strawberry tangerine blackberry cherry',3,2,{idea:'Plan around the fixture at high speed.',par:7,cartPar:4}),order('mango blackberry apple blueberry strawberry cherry',4,1,{inputs:[input(''),input('mango cherry',1,{recipe:['mango','cherry']})],idea:'Combine all timing groups without spoiling a capped cone.',par:7,cartPar:5})]},
 {name:'Apple Patch',money:6,width:13,height:9,path:[[-5,-3],[4,-3],[4,3],[-4,3],[-4,0],[1,0]],obstacles:[[-2,-2],[0,-4],[2,2],[-2,1],[5,1]],fixtures:[{"x":-4,"z":-4,"type":"apple"}],lots:[[-4,-4],[-6,-4],[-1,-4],[-2,-1],[4,-4],[6,-2],[-6,0],[2,0],[6,2],[-5,3],[4,4]],orders:[
  order('apple blueberry',3,1,{idea:'Choose the cart reach that fits.',par:3,cartPar:1}),order('apple blackberry cherry',4,1,{inputs:[input(''),input('',2,{recipe:['apple','cherry']})],idea:'Use narrow coverage for different-speed cones.',par:5,cartPar:2}),order('apple strawberry mango',3,.5,{idea:'A narrow pattern can remove a repeat.',par:5,cartPar:2}),order('apple tangerine blackberry cherry',4,2,{inputs:[input('',2),input('',1,{recipe:['apple','blackberry','cherry']})],idea:'A longer reach can catch a fast cone.',par:7,cartPar:3}),order('mango apple blueberry cherry',3,1,{idea:'Work around the fixed Apple cart.',par:6,cartPar:3})]},
 {name:'Rocky Road',money:6,width:14,height:9,path:[[5,-2],[-3,-2],[-3,1],[3,1],[3,3],[-5,3]],obstacles:[[2,-3],[-1,-1],[0,0],[4,2],[-2,4]],fixtures:[{"x":2,"z":-1,"type":"reclaim"}],logs:[{route:0,s:10}],lots:[[-2,0],[-4,-3],[1,0],[-2,-3],[-3,-3],[-2,-1],[-1,-3],[2,0],[-6,2],[-1,0],[-1,2],[2,-1],[5,-3],[4,-1],[3,0],[-4,2],[0,2]],orders:[
  order('mango apple',3,1,{inputs:[input('mango blueberry')],idea:'The log knocks the top scoop off. Replace it after the log.',par:2,cartPar:2}),order('mango mango',4,2,{inputs:[input('mango',2),input('mango blueberry',1,{recipe:['mango']})],idea:'A narrow Cherry pattern protects only the fast cones from the log.',par:4,cartPar:2}),order('mango tangerine',3,.5,{idea:'Use repeated scoops to survive the log.',par:4,cartPar:2}),order('apple blueberry mango cherry',4,1,{inputs:[input(''),input('mango')],idea:'Make different starting cones match.',par:5,cartPar:4}),order('blackberry strawberry tangerine apple cherry',3,1,{idea:'Build a five-scoop recipe after the log without clashing.',par:8,cartPar:5})]},
 {name:'Birds & Berries',money:7,width:16,height:10,path:[[-6,3],[5,3],[5,0],[-4,0],[-4,-3],[5,-3]],obstacles:[[-2,2],[1,1],[6,2],[0,-2],[-2,-4]],fixtures:[{"x":-4,"z":4,"type":"blueberry"}],birds:[{route:0,phase:2,period:4,drops:[18,26]}],lots:[[4,1],[-4,-4],[4,2],[0,-4],[-7,2],[-2,4],[4,-4],[-3,-4],[-5,-4],[-2,-1],[-6,2],[-1,-4],[-4,4],[5,4],[5,-1],[-3,1],[1,-1],[2,-4]],orders:[
  order('blueberry mango',3,1,{idea:'Keep the fixed Blueberry or replace the ruined scoop.',par:3,cartPar:2}),order('blueberry apple cherry',4,1,{inputs:[input('',1),input('',1,{phase:3})],idea:'The bird drops on the same tiles at predictable beats.',par:5,cartPar:4}),order('blueberry blackberry',4,1,{inputs:[input('',1),input('',2,{recipe:['blueberry','blackberry','strawberry']}),input('',1,{phase:3})],idea:'Aim Strawberry only at the fast cones.',par:9,cartPar:4}),order('blueberry cherry',3,2,{phase:2,idea:'Cones enter one beat later on this order.',par:5,cartPar:3}),order('mango apple strawberry cherry',3,1,{idea:'Remove the fixed Blueberry, then replace it.',par:7,cartPar:5})]},
 {name:'Double Dip Drive',money:6,width:16,height:10,path:[[-6,-4],[6,-4],[6,-2],[-6,-2]],obstacles:[[0,0],[-2,0],[2,0]],fixtures:[{"x":-6,"z":-5,"type":"mango"}],extraPaths:[[[-6,1],[5,1],[5,3],[-5,3]]],logs:[{route:1,s:10}],birds:[{route:0,phase:3,period:4,drops:[16,20]}],lots:[[-6,-3],[-4,-1],[-7,-3],[-5,-3],[6,1],[-5,2],[-4,-3],[0,-3],[-3,2],[-6,-5],[-4,2],[3,-3],[5,-3],[4,2],[0,2],[-6,0],[-1,0]],orders:[
  order('mango apple',4,1,{inputs:[input('',1,{route:'choice'})],idea:'Choose a lane before starting.',par:3,cartPar:2}),order('mango blueberry',4,1,{inputs:[input('',1,{route:0}),input('',1,{route:1})],idea:'Serve both lanes.',par:4,cartPar:4}),order('apple mango',4,1,{inputs:[input('',1,{route:0}),input('mango blueberry',2,{route:1,recipe:['mango']})],idea:'Reach the upper lane without affecting the lower lane.',par:4,cartPar:2}),order('mango apple',4,1,{inputs:[input('',1,{route:0}),input('',1,{route:1,recipe:['mango','blueberry']})],idea:'Each exit needs a different flavor.',par:5,cartPar:4}),order('mango apple',4,1,{inputs:[input('',1,{route:0}),input('mango blueberry',2,{route:1,phase:2,recipe:['mango','blueberry','cherry']})],idea:'Combine lanes, speeds, recipes and timing.',par:4,cartPar:3})]}
];

// The first screen teaches only what is available now; help accumulates these lessons.
export const LEVEL_LESSONS=[
 {title:'Make ice cream!',steps:[
  'Pick a flavor, then preview and place it on a light grass tile.',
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
  'Carts on stone bases are fixed.',
  'You cannot move, sell, or upgrade them.'
 ]},
 {title:'New scoop patterns',steps:[
  'Tall grass is protected. Only light, marked plots can hold carts.',
  'Hold a cart button to choose its pattern before building. Or hold a cart on the board.',
  'Pick a new pattern for $2.',
  'The dot is the machine. Colored squares show where it works.'
 ]},
 {title:'Tight turns',steps:[
  'Build only on marked plots. A log knocks the top scoop off.',
  'Put a spare scoop on top, or add the right scoop after the log.'
 ]},
 {title:'Blueberry station',steps:[
  'A bird flies backwards along the path on its own beat.',
  'White droppings ruin the top scoop. Remove it with the Unscooper.',
  'White feather marks show the drop tiles.'
 ]},
 {title:'The final level',steps:[
  'Some orders use two paths or different recipes.',
  'Check which cone goes to which exit.'
 ]}
];
