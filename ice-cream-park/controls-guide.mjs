// This is shared by first-use onboarding and the always-available help tabs.
export const CONTROL_GUIDES={
 standard:{title:'Play in 3D',intro:'Move around the park, then build your ice cream route.',rows:[
  ['orbit','Look around','Drag to turn. Pinch or scroll to zoom. Two-finger drag or right-drag to pan. Use the camera button to reset your view.'],
  ['place','Place an Ice Cream Stand','Pick a flavor. Mouse: hover over an empty grass tile and click. Touch: tap a tile to preview, then tap it again to build.'],
  ['move','Move a stand','Tap or click a stand, then tap or click an empty grass tile. Tap another ready, movable stand to swap. While placing a new stand, choose a movable stand to replace it. Its full cost is refunded toward the new stand. Fixed stands cannot be replaced. Moving or swapping is free. During production, both wait for their trigger beat in the next segment.'],
  ['hold','Change its pattern','Hold a flavor button before building, or a stand on the board. Alternate patterns cost $2 extra. In the campaign they unlock at Level 7. Tap outside the picker to cancel.'],
  ['double','Sell a stand','Double tap or double click a movable stand to sell it for its full cost.'],
  ['play','Make ice cream','Press Start Order. Playback speed cycles 1×, 2× and 4× beside the camera. Stop keeps your layout and money. Pause freezes the game and input. AUTO speeds up travel when nothing else can affect the cones.'],
 ]},
 flat:{title:'Play in 2D',intro:'Look down on the park. Tap or click tiles to build your ice cream route.',rows:[
  ['orbit','Look around','Drag to pan. Scroll or pinch to zoom. Tap the camera button to fit the whole park again.'],
  ['place','Place an Ice Cream Stand','Pick a flavor, then click an empty grass tile. On touchscreens, tap a tile to preview, then tap again to build.'],
  ['move','Move a stand','Tap a stand, then select empty grass. Tap another ready, movable stand to swap. While placing a new stand, choose a movable stand to replace it. Its full cost is refunded toward the new stand. Fixed stands cannot be replaced. Moving or swapping is free. During production, both wait for their trigger beat in the next segment.'],
  ['hold','Change its pattern','Hold a flavor button or a stand to see patterns. Alternate patterns cost $2 extra (campaign Level 7). Tap outside to cancel.'],
  ['double','Sell a stand','Double tap or double click a movable stand to sell it for its full cost.'],
  ['play','Make ice cream','Press Start Order. Playback speed cycles 1×, 2× and 4× beside the camera. Stop keeps your layout and money. Pause freezes the game and input. AUTO speeds up travel when nothing else can affect the cones. Tap 3D beside AR between orders.'],
 ]},
 ar:{title:'Play in AR',intro:'Your phone becomes the camera. Aim with the dot in the middle of the screen.',rows:[
  ['scan','Find a surface','Choose surface or image tracking. Scan a textured, well-lit table or point at the printed target. Tap outside the buttons when the green ring appears.'],
  ['orbit','Look around','Move your phone or walk around the park. The camera button lets you place it again.'],
  ['place','Place an Ice Cream Stand','Pick a flavor. Aim the center dot at an empty grass tile to preview, then tap anywhere outside the buttons.'],
  ['move','Move a stand','Aim at the stand and tap. Aim at empty grass and tap again. Aim at another ready, movable stand and tap to swap. While placing a new stand, aim at a movable stand and tap to replace it. Its full cost is refunded toward the new stand. Fixed stands cannot be replaced. Moving or swapping is free. During production, both wait for their trigger beat in the next segment.'],
  ['hold','Change its pattern','Hold a flavor button before building, or aim at a placed stand and hold the screen. Alternate patterns cost $2 extra. In the campaign they unlock at Level 7. Tap outside the picker to cancel.'],
  ['double','Sell a stand','Aim at a movable stand and double tap outside the buttons to sell it for its full cost.'],
  ['play','Make ice cream','Press Start Order. Playback speed cycles 1×, 2× and 4× beside the camera. Stop keeps your layout and money. Pause freezes the game and input. AUTO speeds up travel when nothing else can affect the cones. Tap AR again to leave AR.'],
 ]}
};
// Independent of campaign saves: an existing player still sees the new controls once.
export const CONTROLS_KEY='ice-cream-park-controls-v1';
export function loadControlGuide(storage){try{const s=JSON.parse(storage?.getItem(CONTROLS_KEY));return {standard:s?.standard===true,ar:s?.ar===true};}catch{return {standard:false,ar:false};}}
export function markControlGuide(storage,state,mode){if(!CONTROL_GUIDES[mode])return state;const next={...state,[mode]:true};try{storage?.setItem(CONTROLS_KEY,JSON.stringify(next));}catch{}return next;}
