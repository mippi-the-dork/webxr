// Context help is shared by the guide and the two UIs. All copy describes the
// authored rules, not assumptions about the player's current solution.
import {TYPES,PATTERNS,UNLOCK_LEVEL,UPGRADE_COST} from './sim.mjs?v=20261208-25';
const tip=(title,body)=>({title,body});

export const WORKSHOP_GUIDE={
 board:{intro:'Build the route first, then give the player useful places to put stands.',topics:[
  ['Draw a route',['Select Route A and Draw path. Trace adjacent tiles from the entrance to the exit. Trace backward along the end to shorten it; Clear selected route removes only that route.','Leave a free approach tile behind the entrance. Routes cannot overlap each other or their approaches. Drawing a route clears scenery in its way. Use Route B only if your orders need two paths.']],
  ['Terrain and scenery',['Light grass is buildable. Restricted grass and tall grass terrain are not. Scenery occupies a tile; use Erase scenery to remove it.','The small numbers on the path show the four-beat rhythm for a normal-speed cone entering on beat 1. They are not absolute timing for every cone.']],
  ['Board dimensions and preview',['Width and Height change the board size. Remove anything outside the new dimensions before shrinking.','In 3D preview, drag to orbit, right-drag or two-finger drag to pan, and scroll or pinch to zoom. Tap a tile to paint; switch to 2D for continuous strokes.']]
 ]},
 rules:{intro:'Choose the resources, stand types and hazards the player must work with.',topics:[
  ['Money and available stands',['Starting money is the initial player budget, not a mastery requirement. Normally the player earns $1 on completing an order. Independent order budgets are set in Orders.','Choose the stand types the player may purchase. Allow upgrades enables alternate coverage patterns, which cost $2 extra.']],
  ['Stand timing and fixtures',['A stand acts on its assigned beat in each four-beat segment. Mango and Blackberry: 1; Apple and Strawberry: 2; Blueberry and Tangerine: 3; Cherry and Unscooper: 4.','Fixed stands use the same coverage and timing rules, but cannot be moved, swapped, sold or upgraded. They cost the player nothing. Select a fixed stand and pattern, then paint its tile.']],
  ['Logs and birds',['Paint logs on interior path tiles. A log knocks off the top scoop once per cone as it crosses. Empty cones are safe.','Choose Bird drops and tap an interior path tile to create a bird automatically. Tap more path tiles to add drops, or tap a marked tile to remove it. Birds fly from OUT toward IN. The splatter marks where they drop; only a cone there at that beat is affected.','Flight start beat is the first departure beat. Repeat every is the interval between new flights, not between individual drops. Default: 4 beats (one segment). Each bird can have multiple drop tiles.']],
  ['Check the rules',['Make sure the available stands and fixed stands can provide every needed flavor. A hazard or same-beat conflict can spoil otherwise correct recipes. Analysis and playtesting confirm whether a static layout works.']]
 ]},
 orders:{intro:'Define what enters, what leaves, and how many successful cones the player needs.',topics:[
  ['Order requirements',['Cones is the total number served. Need correct is the minimum number accepted; Perfect requires all cones. Spawn gap is the minimum interval between entrances in beats. The selected entry beat can make the actual interval longer.','Each order can have an independent starting budget, which clears player stands. Clear stands before order makes a fresh layout while retaining the normal accumulated budget. Fixtures remain in either case.']],
  ['Recipes and cone modifiers',['IN is the stack that arrives; OUT is the required stack at the exit. Both are arranged bottom to top. Add, remove or reorder scoops to build the recipe.','Speed is movement per beat: ½ tile, 1 tile or 2 tiles, independent of playback speed. Entry beat sets the entrance rhythm, including Beat 1. Players see a green arrow for Path A or blue for Path B. Path can be A, B or Player choice when two routes exist.']],
  ['Mixed cone types and sequences',['Customize each cone to author different inputs, recipes, speeds, entry beats or paths. Select a slot in the entrance sequence; its offset is relative to the first cone.','A shared cone type edits all slots using that type. Make a cone unique to edit only that slot. Repeat pattern copies the first N slots across the remainder of the order. Undo restores previous settings.']],
  ['Mastery targets',['Budget bonus is the maximum peak spending on player stands for the budget medal. Stand bonus is the maximum peak number of player stands for the stand medal. Neither awards extra money.','Full mastery also requires every cone correct and no layout changes during production. These are optional goals, not requirements to pass. Fixed stands do not count. Gold is separate and uses a perfect verified layout as its reference.']],
  ['Hints and iteration',['Add an optional hint that points toward a rule or realization without giving away the exact layout. Playtest this order to try it in the game.']]
 ]},
 share:{intro:'Analyze, playtest and verify the park before sharing it.',topics:[
  ['Analyze a puzzle',['Analyze order searches that order; Analyze park processes all orders. The counter counts distinct legal static layouts, including different tiles and patterns. It caps at 100,000+ passing and 1,000+ full mastery.','Stop analyzing retains confirmed counts, lower bounds and replayable examples. View layout marks example stands in the editor without changing the park. Playtest layout loads that example into the game.','An exhausted zero passing count means no static solution exists. A stopped zero or a quick-search miss does not. Live editing may still allow a passing run.']],
  ['Verify each order',['Playtest an order or the whole park. A successful static layout is recorded for verification; analysis alone does not verify the park. Editing rechecks saved layouts and invalidates outdated analysis counts.','Every order needs at least one passing and one full-mastery analysis example, plus a successful manual playtest of the current park revision. A perfect verified layout also provides the Gold reference: beat either its spending or stand count without exceeding the other.']],
  ['Share your park',['Copy draft link shares the current park even if it is unverified. Copy verified link includes replayable verification layouts. Links contain park data, not file uploads.','Other players can open a shared park without unlocking Build a Park. Confirmed analysis counts are included in shared links, including partial results.']]
 ]}
};

export const WORKSHOP_IDS={
 library:tip('Saved parks','Switch between locally saved drafts. Each draft has its own park, verification and analysis results.'),
 new:tip('New park','Start from an empty board, a starter template or a copy of a campaign or bonus puzzle.'),
 'creator-guide':tip('Build a Park guide','Show or hide the contextual guide, with explanations for the selected editor tab.'),
 duplicate:tip('Duplicate park','Create an independent editable copy; the original stays unchanged.'),
 remove:tip('Delete park','Remove the selected locally saved draft after confirmation.'),
 import:tip('Import park','Paste a shared park link or a valid park code to import a new draft.'),
 'import-btn':tip('Import park','Load the pasted link or code into your local park library.'),
 name:tip('Park name','The name players see when opening your shared park.'),
 creator:tip('Creator','Optional author credit displayed with the park.'),
 width:tip('Board width','Number of columns (6–16). Clear tiles outside the new size before shrinking.'),
 height:tip('Board height','Number of rows (5–10). Clear tiles outside the new size before shrinking.'),
 'view-toggle':tip('Board preview','Switch between 2D painting and 3D preview. Drag to orbit, right-drag or two-finger drag to pan, scroll or pinch to zoom. Tap tiles to paint.'),
 undo:tip('Undo','Restore the previous park edit.'),
 redo:tip('Redo','Reapply the last undone park edit.'),
 'gate-style':tip('Gate appearance','Choose a visual style for the IN and OUT arches. Does not change gameplay.'),
 lane:tip('Route','Choose which route to draw or clear. Route B is optional.'),
 'clear-path':tip('Clear selected route','Remove the selected route and its associated hazards. The other route stays.'),
 money:tip('Starting money','Player starting budget for the park. This is separate from the spending target for mastery.'),
 upgrades:tip('Allow upgrades','Allow the player to use alternate coverage patterns for $2 extra. Fixed stand patterns are authored separately.'),
 'fixture-type':tip('Fixture stand','Choose the stand to paint as a fixed fixture. It acts on its normal beat but cannot be moved, upgraded or sold by players.'),
 'fixture-pattern':tip('Fixture pattern','Choose the coverage shape for a fixed stand. Highlighted squares show its reach.'),
 'pattern-preview':tip('Coverage preview','The dot marks the stand’s tile; colored squares are tiles it can affect.'),
 bird:tip('Selected bird','Choose which bird to paint or edit. Each bird has its own path, flight timing and drop tiles.'),
 'paint-drops':tip('Paint drop tiles','Tap interior route tiles to create a bird or add/remove its splatter-marked drop tiles.'),
 'add-bird':tip('Add another bird','Create a separate bird schedule on the selected path. Paint at least one drop tile before testing. Up to four birds.'),
 'remove-bird':tip('Remove bird','Remove the selected bird and all of its drop tiles.'),
 'add-order':tip('Add order','Append a new order with default cone and mastery settings (up to five orders).'),
 'duplicate-order':tip('Duplicate order','Copy the selected order and its settings into the next slot.'),
 'remove-order':tip('Remove order','Delete the selected order. A park needs at least one order.'),
 'earlier-order':tip('Move order earlier','Move the selected order toward the beginning of the park. This can change its available budget.'),
 'later-order':tip('Move order later','Move the selected order toward the end of the park. This can change its available budget.'),
 'test-current':tip('Playtest this order','Open the selected order in the actual game. A successful static layout is recorded in the workshop.'),
 solve:tip('Analyze park','Analyze every order sequentially. Caps: 100,000+ passing and 1,000+ mastery. Examples are replay-verified, not automatic park verification.'),
 'cancel-solve':tip('Stop analyzing','Stop the active analysis and retain confirmed counts and examples, including prior orders.'),
 'hide-solution':tip('Hide example layout','Remove the example overlay without modifying the park or deleting the analysis.'),
 play:tip('Playtest park','Play all orders using the authored park rules. Successful static layouts can verify orders.'),
 'draft-link':tip('Copy draft link','Share the park without requiring every order to be verified.'),
 'verified-link':tip('Copy verified link','Share the park and its verified static layouts once each order has a passing and mastery analysis example and a successful manual playtest.'),
 'share-output':tip('Share link','Copy this generated URL to share the park. No file upload is necessary.')
};
export const WORKSHOP_FIELDS={
 'Cones':tip('Cone count','Number of cones that enter during this order (1–12).'),
 'Need correct':tip('Required successes','Minimum accepted cones needed to pass. Perfect mastery still requires every cone.'),
 'Spawn gap':tip('Spawn gap','Minimum time between entering cones in beats. The next cone also waits until its assigned entry beat.'),
 'Budget bonus':tip('Spending mastery target','Maximum peak player-stand spending to earn the budget medal. Not starting money or a monetary reward.'),
 'Cart bonus':tip('Stand mastery target','Maximum peak number of player stands to earn the stand medal. Fixed stands do not count.'),
 'Order name (optional)':tip('Order name','Optional name shown to players on the order ticket.'),
 'Independent starting budget':tip('Independent budget','Use an explicit budget for this order. Player stands are always cleared; fixed stands stay.'),
 'Clear carts before order':tip('Clear player stands','Start this order with a fresh player layout. Without an independent budget, normal accumulated money is retained.'),
 'Order money ($)':tip('Order starting money','Explicit budget for this order, even zero. Replaces the normal accumulated budget.'),
 'Speed':tip('Cone speed','Movement per beat: ½× = half a tile, 1× = one tile, 2× = two tiles. Not the game playback speed.'),
 'Entry beat':tip('Entry beat','The beat (1–4) on which this cone may enter. It changes which stands the cone encounters on their trigger beats.'),
 'Path':tip('Cone path','Assign the cone to A or B, or let the player choose a route before production.'),
 'Path (changing clears drops)':tip('Bird path','Which route the bird flies backward along. Changing it clears the current drop tiles.'),
 'Flight start beat':tip('Flight start beat','The first beat (1–4) on which the bird starts from OUT.'),
 'Repeat every (beats)':tip('Repeat interval','Time between starting new bird flights. Four beats = one segment. Drops happen whenever a bird reaches its marked tiles.'),
 'Hint (optional)':tip('Order hint','Describe a useful rule or observation without revealing an exact stand layout.'),
 'Repeat the first':tip('Pattern length','Choose how many initial cone slots form the repeating sequence.')
};
export const WORKSHOP_TOOLS={
 path:tip('Draw path','Paint adjacent tiles to extend the selected route. Trace backward along its end to shorten it.'),
 grass:tip('Buildable grass','Make a tile available for player stands. Cannot overwrite a route or its entrance approach.'),
 lawn:tip('Tall grass terrain','Protected terrain where players cannot build stands.'),
 bare:tip('Restricted grass','Prevent players from placing stands on this tile.'),
 shrub:tip('Bush','Paint a bush obstacle. Scenery occupies a tile and restricts stand placement.'),
 flowers:tip('Flower patch','Paint a flower patch that occupies its tile and blocks stand placement.'),
 tallgrass:tip('Tall grass tuft','Paint a tall grass tuft that occupies its tile and blocks stand placement.'),
 tree:tip('Tree','Paint a tree obstacle.'),
 statue:tip('Statue','Paint a statue obstacle.'),
 picnic:tip('Picnic table','Paint a picnic table obstacle.'),
 fountain:tip('Water fountain','Paint a fountain obstacle.'),
 fixture:tip('Fixed stand','Paint the selected stand and coverage pattern on an available tile. It serves cones but is not editable by players.'),
 log:tip('Log hazard','Paint an interior path tile. A passing cone loses its top scoop once at this log.'),
 bird:tip('Bird drops','Paint interior path tiles to mark where the selected bird will drop. First drop can automatically create a bird.'),
 erase:tip('Erase','Remove scenery in Park, or remove fixed stands and hazards in Rules. Does not clear the route itself.')
};
export const WORKSHOP_ACTIONS={
 'Customize each cone':tip('Mixed cones','Give individual cones different stacks, speed, beat or path. Identical cones group into reusable types.'),
 'Use cone 1 settings for all cones':tip('Uniform cones','Replace individual modifiers and recipes with the first cone’s settings.'),
 'Repeat pattern':tip('Repeat sequence','Copy the selected number of starting slots across all remaining cones.'),
 'Edit shared type':tip('Edit shared type','Apply subsequent changes to every cone using this type.'),
 '+ Scoop':tip('Add scoop','Add a layer at the top of this stack.'),
 '− Scoop':tip('Remove scoop','Remove the top layer from this stack.'),
 '← Earlier':tip('Move earlier','Move this cone or order one position earlier.'),
 'Later →':tip('Move later','Move this cone or order one position later.'),
 'Analyze order':tip('Analyze order','Find and count static passing and full-mastery examples for this order, up to the independent caps.'),
 'Stop analyzing':WORKSHOP_IDS['cancel-solve'],
 'View layout':tip('View example layout','Show the example stands on the board without editing the park.'),
 'Playtest layout':tip('Playtest example','Load the example layout in the actual game; complete the order to record verification.'),
 'View last layout':tip('Last tested layout','Overlay the most recent recorded playtest layout on the park.'),
 'View saved layout':tip('Verified layout','Show the recorded successful stand placements.'),
 'Replay saved layout':tip('Replay verified layout','Load the previously verified layout into the game.'),
 'Replay last layout':tip('Replay last layout','Play the order again with the recorded stands.'),
 'Playtest':WORKSHOP_IDS['test-current'],
 'Test fresh':tip('Fresh playtest','Test this order with a fresh player layout.'),
 'Edit':tip('Edit order','Open this order’s authored settings.'),
 'Use template':tip('Use template','Create a new editable draft based on this starting puzzle.'),
 'Copy selected puzzle':tip('Copy authored puzzle','Create an editable copy of the selected campaign or bonus puzzle. Existing progress is not copied.'),
 'Start from scratch':tip('Blank park','Create a new empty park to draw from scratch.')
};

export function cartHelp(type,{locked=false,custom=false,patterns=true,editor=false}={}){
 const v=TYPES[type];if(!v)return null;
 const action=type==='cherry'?'Adds a Cherry to a nonempty cone. It blocks further additions, but not removal or hazards.':type==='reclaim'?'Removes one top scoop, including a Cherry or spoiled scoop. Empty cones are unaffected.':'Adds one '+v.name+' scoop to each cone in reach, unless capped by a Cherry.';
 const lock=locked?(custom?' Not available in this park.':' Unlocks at Level '+UNLOCK_LEVEL[type]+'.'):'';
 return tip(v.name+' Ice Cream Stand · Beat '+v.beat+' · $'+v.cost,action+' Stands targeting the same cone on the same beat cancel, even if one would do nothing.'+lock+(editor?' Toggle whether players may buy this stand.':!locked&&patterns?' Hold to choose a coverage pattern.':''));
}
export function patternHelp(id){const p=PATTERNS[id];return p?tip(p.name,'Colored squares mark the stand’s coverage. The dot is its position. '+(id==='area'?'Default reach; no upgrade cost.':'Alternative reach; costs $'+UPGRADE_COST+' extra.')):null;}

export const GAME_IDS={
 start:tip('Start / advance order','Waits for stands to be ready and the first entry beat. On completion, advance to the next order or return to the editor.'),
 speed:tip('Playback speed','Cycle 1×, 2× and 4×. This speeds up the whole game clock, not a cone’s movement per beat. The ticket stopwatch shows that cone’s speed.'),
 auto:tip('Auto speed','When enabled, travel speeds up to 4× after remaining stands and hazards cannot affect the cones. Turn AUTO OFF to keep your chosen playback speed.'),
 pause:tip('Pause / resume','Freeze production and input; tap again to resume.'),
 'replay-order':tip('Replay order','Return to planning for this same order. Keep stands, patterns, money and path choice. Improve mastery without earning another completion reward.'),
 stop:tip('Stop order','Stop production and discard this attempt’s results. Keep the current layout and money to retry.'),
 fit:tip('Reset camera','Fit the park into view; in AR, scan for a new placement surface.'),
 help:tip('Game guide','Learn how to read the ticket, place stands, use the controls and practice mechanics.'),
 hint:tip('Order hint','Reveal up to three clues: the rule, a nudge for this order, and where to look. No solution layout is shown.'),
 ar:tip('Augmented reality','Choose surface or experimental image tracking, or leave AR and return to 3D.'),
 'view-mode':tip('2D / 3D view','Switch between top-down and rotatable views between orders. In 2D, drag to pan and scroll or pinch to zoom. Your layout and audio settings stay the same. Exit AR first.'),
 welcome:tip('Order introduction','Reopen the current order introduction with its illustrated ticket and mechanic lessons.'),
 'order-report-close':tip('Close attempt report','Collapse the result into a small report button.'),
 'order-report-open':tip('Attempt report','Reopen the most recent attempt report. Select a cone to see why it was accepted or rejected.'),
 audio:tip('Sound effects','Mute or unmute stand, hazard and result sounds. The metronome stays independent.'),
 metronome:tip('Metronome','Mute or unmute the beat ticks. They get louder when music is muted.'),
 music:tip('Music','Mute or unmute background music. Beat ticks become louder when music is off.'),
 reset:tip('Restart','Restart the campaign or current custom park after confirmation. This clears progress for that run.'),
 'layout-undo':tip('Undo layout','Undo the last planning layout change.'),
 'layout-redo':tip('Redo layout','Restore the last undone planning layout change.'),
 'clear-layout':tip('Clear layout','Sell all player stands and refund their full cost. Fixed stands remain.'),
 levels:tip('Levels / park','Open the campaign order picker or custom park menu.'),
 'order-info':tip('Solution information','View static layout counts and any Gold benchmark for this order.'),
 'segment-fill':tip('Segment rhythm','The bar fills across four beats. Each stand pair triggers on its highlighted beat. Cones land from their hop at each beat.'),
 'route-a':tip('Path A','Green entrance to pink exit. Choose it before starting if the order allows path selection.'),
 'route-b':tip('Path B','Blue entrance to orange exit. Choose it before starting if the order allows path selection.'),
 'credits':tip('Money','Money available to buy or upgrade stands. Selling refunds their full cost; moving and swapping are free. Passing earns $1.'),
 'good':tip('Accepted cones','Number of cones matching the required recipe at their exit.'),
 'bad':tip('Rejected cones','Number of cones that did not match their recipe. Inspect a rejected result to see why.'),
 recipe:tip('Order recipe · OUT','IN shows the starting cone and any preloaded scoops. OUT shows the required stack, read left to right (bottom to top). Check the entry arrow and cone speed.'),
 incoming:tip('Entrance sequence','CONE ORDER lists numbered recipes in entrance order, not exit order. Faster cones may exit first.'),
 mastery:tip('Mastery targets','Optional medals: all cones correct, peak player stand value and count within targets, no production edits. Fixed stands count toward neither limit.'),
 'order-results':tip('Arrival results','Each marker is one arrival. Any accepted cones count toward NEED. An order stops early if NEED is impossible. Select completed markers for their history.'),
 'hazard-hint':tip('Bird launch beat','This is when a bird starts flying from OUT toward IN, not its drop beat. Drops happen at the splatter-marked tiles when the bird reaches them.'),
 mode:tip('AR tracking','Follow the scan or tracking instructions here. Use the camera button to place the park again.'),
 inspect:tip('Selected Ice Cream Stand','Tap empty grass to move or another ready, movable stand to swap, for free. Tap the selected stand again to deselect. Double tap to sell; hold for patterns when unlocked.'),
 trace:tip('Cone history','Review the actions and hazards that affected this cone. Choose an event to highlight its location.'),
 'test':tip('Test cone','Run an isolated test cone without spending money or changing order progress.'),
 'test-variant':tip('Test input','Select which incoming cone type to test.'),
 'test-step':tip('Step test','Advance the isolated test one beat.'),
 'test-skip':tip('Test result','Advance the isolated test to its result.'),
 closeHelp:tip('Close menu','Return to the game or continue the selected tutorial.')
};

export const GAME_ACTIONS={
 'Replay park':tip('Replay park','Start a new run of this custom park.'),
 'Restart park':tip('Restart park','Clear the unfinished run and start from the first order after confirmation.'),
 'Return to editor':tip('Return to editor','Return to the saved park draft and review playtest results.'),
 'Copy park link':tip('Copy park link','Share this park with another player.'),
 'Copy results':tip('Share results','Copy a summary of the completed park and its link.'),
 'Remix park':tip('Remix park','Open an editable copy in Build a Park with the original creator credited.'),
 'Park passport':tip('Park passport','Browse recently played and featured custom parks.'),
 'COMMUNITY PARKS':tip('Community parks','Browse featured parks or paste a shared park link.'),
 'Return to campaign':tip('Return to campaign','Leave this custom park and resume the campaign.'),
 'Count static layouts':tip('Count static layouts','Count legal layouts that pass or achieve full mastery. Runs in the background.'),
 'Cancel counting':tip('Stop counting','Stop the count and keep the confirmed lower bounds.')
};
const difficultyTip=tip('Estimated difficulty','A rules-based estimate of puzzle complexity from Gentle to Expert, not a medal or a measured player completion rate.');
const stageTitles={board:'Park',rules:'Rules',orders:'Orders',share:'Test & share'};
const own=(map,key)=>key&&Object.hasOwn(map,key)?map[key]:null;
const titleText=el=>el.getAttribute?.('title')||el.dataset?.nativeTip||'';
const labelText=el=>Array.from(el.childNodes??[]).filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim();
export function workshopHelp(el){
 const d=el.dataset??{},id=el.id,txt=el.textContent?.trim();
 if(d.tile!==undefined)return tip('Park tile · '+d.tile,titleText(el)||el.getAttribute('aria-label'));
 if(d.tool)return own(WORKSHOP_TOOLS,d.tool);
 if(el.tagName==='LABEL'&&el.closest?.('#machines')){const name=labelText(el);const type=Object.keys(TYPES).find(k=>TYPES[k].name===name);return cartHelp(type,{editor:true});}
 if(d.stage&&stageTitles[d.stage]&&el.tagName==='BUTTON')return tip(stageTitles[d.stage],WORKSHOP_GUIDE[d.stage].intro);
 if(d.difficulty)return difficultyTip;
 if(el.classList?.contains('sequence-slot'))return tip('Cone slot',el.getAttribute('aria-label')+'. Select it to change its type or entrance position.');
 if(el.classList?.contains('type-card'))return tip('Reusable cone type','Select to edit all entrance slots sharing these settings.');
 if(el.tagName==='LABEL')return own(WORKSHOP_IDS,el.querySelector?.('input,select,textarea')?.id)||own(WORKSHOP_FIELDS,labelText(el))||(labelText(el).match(/^Cone \d+ type$/)?tip('Cone type','Choose which reusable type this entrance slot uses.'):null);
 if(el.tagName==='BUTTON'){
  if(/^Make cone \d+ unique$/.test(txt))return tip('Make cone unique','Subsequent edits change only this cone, not every cone using this type.');
  if(/^Order \d+$/.test(txt))return tip('Select order','Edit this order’s recipe, timing, budget and mastery goals.');
  if(el.getAttribute('aria-label')?.startsWith('Move scoop'))return tip('Reorder scoop','Move this scoop earlier or later in the stack (bottom to top).');
  return own(WORKSHOP_IDS,id)||own(WORKSHOP_ACTIONS,txt);
 }
 if(el.tagName==='SELECT'&&el.getAttribute('aria-label')?.includes('scoop'))return tip('Scoop flavor','Choose the flavor of this layer. Layers are ordered bottom to top.');
 return own(WORKSHOP_IDS,id);
}
export function gameHelp(el,ctx={}){
 const d=el.dataset??{},id=el.id,txt=el.textContent?.trim(),classes=el.classList;
 // A palette icon or label belongs to the stand button, not an isolated scoop.
 const stand=el.closest?.('#palette [data-type]')||(d.type?el:null),type=stand?.dataset?.type;
 if(type&&TYPES[type])return cartHelp(type,{locked:ctx.unlocked?!ctx.unlocked(type):stand.classList?.contains('locked'),custom:ctx.custom,patterns:ctx.upgrades});
 if(d.pattern)return patternHelp(d.pattern);
 if(d.patternCancel!==undefined)return tip('Cancel pattern choice','Close the pattern picker without spending money.');
 if(d.difficulty)return difficultyTip;
 if(d.arrival!==undefined||d.result!==undefined)return tip(titleText(el)||'Cone result','Select to inspect this cone’s recipe, stand actions and hazards.');
 if(d.traceCause!==undefined)return tip('Observed event','Highlight the locations of these observed actions. They may help explain the result, but are not automatically the cause of rejection.');
 if(d.practiceOpen!==undefined)return tip('Practice park','Try the mechanic in a separate editable park. Your current park and progress are preserved.');
 if(d.lessonBeat!==undefined)return tip('Example beat '+d.lessonBeat,'Step through the illustrated example, not your current park.');
 if(d.trace!==undefined)return tip('Trace event','Select this action to highlight the affected tile and stack layer.');
 if(d.closeTrace!==undefined)return tip('Close history','Hide the cone history panel.');
 if(d.order!==undefined)return tip(titleText(el)||'Select order','Play an unlocked order. Earn mastery and Gold by improving your layout.');
 if(d.picker!==undefined)return tip(d.picker==='bonus'?'Bonus orders':'Campaign','Switch between the 50 campaign orders and the bonus orders unlocked after completing the campaign.');
 if(d.guideTab!==undefined)return tip('Help topic','Read the controls or game rules for this topic.');
 if(classes?.contains('order-cone')||classes?.contains('order-input-label'))return tip('Incoming cone · IN','This is what arrives at the entrance. A cone icon alone means it starts empty; any scoops shown after it are already on the cone.');
 if(classes?.contains('order-entry-beat'))return tip(titleText(el)||'Entry beat','The cone enters on this beat of the four-beat loop. Its arrow matches the entrance color. The path flashes are the 1×, Beat 1 reference.');
 if(classes?.contains('order-speed'))return tip(titleText(el)||'Cone speed','½× moves half a tile, 1× one tile, 2× two tiles per beat. All land from their hop on each beat. Playback speed is separate.');
 if(classes?.contains('order-path'))return tip('Assigned path','The route this cone travels through the park.');
 if(classes?.contains('order-marker'))return tip(titleText(el)||el.getAttribute('aria-label')||'Pending arrival','Markers fill in actual exit order. Completed results can be inspected.');
 if(classes?.contains('mastery-chip'))return tip('Mastery progress',titleText(el.parentElement)||GAME_IDS.mastery.body);
 if(classes?.contains('mastery-badge')||classes?.contains('level-medal')){
  const name=titleText(el)||txt;
  return tip(name||'Mastery medal',/gold/i.test(name)?'Every cone correct; improve the verified reference cost or stand count without exceeding the other.':/budget|\$/i.test(name)?'Peak player stand value meets the order’s budget target.':/compact|cart/i.test(name)?'Peak player stand count meets the stand target.':/steady|changes/i.test(name)?'No placement, movement, swap, sale or upgrade during production.':'Every cone was accepted.');
 }
 if(classes?.contains('segment-track')||classes?.contains('machine-pair'))return GAME_IDS['segment-fill'];
 if(el.parentElement?.id==='stats-panel'){const stat=el.querySelector?.('strong')?.id;if(stat)return own(GAME_IDS,stat);}
 if(id==='mastery')return tip('Mastery targets',titleText(el)||GAME_IDS.mastery.body);
 if(id==='ar'&&d.unsupported)return tip('AR unavailable','This device or view does not support immersive AR. You can continue in 2D or 3D.');
 if(id==='view-mode'&&el.disabled)return tip('View switching locked','Switch between orders; exit AR and finish any running order or test first.');
 if(id==='view')return null;
 if(classes?.contains('shape')&&titleText(el))return tip(titleText(el), 'A scoop flavor or topping. A spoiled scoop must be removed before the recipe can be accepted.');
 return own(GAME_IDS,id)||(el.tagName==='BUTTON'?own(GAME_ACTIONS,txt):null);
}

export function resolveHelp(start,resolver,context){
 const stand=resolver===gameHelp?start?.closest?.('#palette [data-type]'):null;
 for(let el=stand||start;el?.nodeType===1;el=el.parentElement){
  const info=resolver(el,context);
  if(info?.title&&info?.body)return {el,info};
 }
 return null;
}
