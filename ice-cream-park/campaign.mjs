// Level layouts and order goals are authored independently.
// Each level uses the same tile dimensions; paths are cardinal waypoints.
const order=(recipe,count=8,pace=1,extra={})=>({recipe:recipe.split(' '),count,pace,gap:4,...extra});
export const LEVEL_DEFS=[
 {name:'First service',money:6,path:[[-5,-3],[5,-3],[5,0],[-5,0],[-5,3],[5,3]],obstacles:[[-3,-1],[-1,-1],[2,-2],[0,1],[3,2],[6,3]],fixtures:[],orders:[
  order('mango apple',6),order('mango apple blueberry',8),order('apple mango apple',8,1.5),order('mango mango apple',10,.5,{gap:8}),order('apple mango',10,1,{pre:'apple'})]},
 {name:'Switchback',money:8,path:[[-5,3],[5,3],[5,1],[-4,1],[-4,-3],[4,-3]],obstacles:[[-2,-2],[1,2],[3,-1],[5,-3],[0,-4]],fixtures:[],orders:[
  order('mango blueberry cherry',8,1,{pre:'mango'}),order('blueberry apple cherry',8),order('mango mango cherry',8,.5,{gap:8}),order('blueberry apple mango cherry',10,1.5),order('apple blueberry mango cherry',10,.5)]},
 {name:'Compact lanes',money:6,path:[[-5,-3],[3,-3],[3,-1],[-3,-1],[-3,2],[5,2]],obstacles:[[-1,-4],[5,-2],[0,0],[1,3],[-5,1]],fixtures:[],orders:[
  order('mango blackberry',8),order('mango blackberry blueberry',8),order('mango blackberry apple',10,.5),order('mango apple blackberry',10,1.5),order('mango blueberry blackberry cherry',12)]},
 {name:'Crossing lanes',money:8,path:[[5,-3],[-4,-3],[-4,0],[4,0],[4,3],[-5,3]],obstacles:[[0,-2],[-2,1],[2,2],[-5,-1],[0,4]],fixtures:[],orders:[
  order('blackberry strawberry',8),order('mango tangerine apple',10,1.5),order('blueberry strawberry cherry',10,.5),order('mango blackberry blueberry cherry',10),order('mango apple tangerine blackberry cherry',12,1,{pre:'mango'})]},
 {name:'Prep route',money:8,path:[[-5,2],[4,2],[4,-2],[-4,-2],[-4,0],[1,0]],obstacles:[[-2,3],[1,1],[3,-3],[-3,-3],[5,0]],fixtures:[],orders:[
  order('blackberry apple',8,1,{pre:'mango'}),order('blackberry blueberry cherry',10),order('blackberry mango strawberry',10,.5),order('blackberry tangerine apple cherry',12,1.5),order('mango apple blueberry cherry',12)]},
 {name:'Long route',money:9,path:[[5,3],[-5,3],[-5,-3],[5,-3],[5,0],[-2,0]],obstacles:[[-3,2],[0,-2],[2,1],[3,-4],[-3,-1]],fixtures:[{x:5,z:4,type:'mango'}],orders:[
  order('mango strawberry blueberry',8),order('mango apple blackberry cherry',10),order('mango mango apple cherry',10,.5,{gap:8}),order('mango strawberry tangerine blackberry cherry',12,1.5),order('mango blackberry apple blueberry strawberry cherry',12)]},
 {name:'Apple station',money:9,path:[[-5,-3],[4,-3],[4,3],[-4,3],[-4,0],[1,0]],obstacles:[[-2,-2],[0,-4],[2,2],[-2,1],[5,1]],fixtures:[{x:-4,z:-4,type:'apple'}],orders:[
  order('apple blueberry',8),order('apple blackberry cherry',10),order('apple strawberry mango',10,.5),order('apple tangerine blackberry cherry',12,1.5),order('mango apple blueberry cherry',12)]},
 {name:'Tight turns',money:10,path:[[5,-2],[-3,-2],[-3,1],[3,1],[3,3],[-5,3]],obstacles:[[2,-3],[-1,-1],[0,0],[4,2],[-2,4]],fixtures:[{x:2,z:-1,type:'reclaim'}],orders:[
  order('blueberry mango apple',10),order('strawberry blackberry cherry',10,1.5),order('mango tangerine mango',12,.5),order('apple blueberry mango cherry',12,1,{mixed:true}),order('blackberry strawberry tangerine apple cherry',14)]},
 {name:'Blueberry station',money:10,path:[[-5,3],[3,3],[3,0],[-4,0],[-4,-3],[5,-3]],obstacles:[[-2,2],[1,1],[4,2],[0,-2],[-2,-4]],fixtures:[{x:-3,z:4,type:'blueberry'}],orders:[
  order('blueberry mango',10),order('blueberry apple cherry',10),order('blueberry blackberry strawberry',12,.5),order('blueberry mango tangerine cherry',12,1.5),order('mango apple strawberry cherry',14)]},
 {name:'Final service',money:12,path:[[5,3],[-4,3],[-4,-3],[4,-3],[4,0],[-1,0]],obstacles:[[1,2],[-2,1],[0,-2],[2,-4],[5,-1],[-5,0]],fixtures:[{x:5,z:4,type:'mango'}],orders:[
  order('mango apple blackberry cherry',10),order('mango strawberry tangerine cherry',12,1.5),order('mango mango blueberry cherry',12,.5,{gap:8}),order('mango apple strawberry blueberry cherry',14),order('apple blackberry strawberry tangerine cherry',16,.5,{mixed:true})]}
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
  'Use everything you have learned.',
  'Finish these five orders to win!'
 ]}
];
