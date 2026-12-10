# Tectonic Tactics

Prototype 05, working title. The purpose is to validate spatial reasoning,
terrain manipulation, and squad synergy, not a complete rogue-lite.

## Play
Open `tactical-gym/` from the launcher. Select a unit, choose an action,
and choose a highlighted target. End phase when finished. Move and Reposition
can be undone until another action/facing/phase is committed. 2D and 3D
share the same simulation. The 2D view is also the no-WebGL fallback.

## Provisional decisions
- 7x7 cardinal grid, one surface/occupant per cell, elevation 0–2.
- Flexible squad phase, 2 individual AP per unit, deterministic damage.
- Bulwark blocks 2 direct frontal damage; shove ignores its shield.
- Shove hits walls/occupants for collision damage, drops for 2 damage per
  level, boundary impact for 3 damage. The world boundary is not lethal.
- Geomancer raises/lowers a mutable cell by one, carrying its occupant.
- Straight firing line checks solid terrain and walls (not other units);
  Manhattan range. Water is a visual/material property for later effects.
- Zero HP removes a unit for this prototype. Enemy elimination wins.
- AI is deterministic, role-based and intentionally not omniscient search.
- Local checkpoint uses webxr-tactical-gym-v1 only. Test scenarios never
  write the saved encounter. No player-facing forward simulation.

## Shared AR
Uses the existing shared/ar contract: NativeProvider, ManagedProvider,
BrowserARView, SurfaceProvider and ImageProvider. It references the same
local Three.js assets as the tracking lab. No foundation code, vendor
code, Scoop Loop code or Scoop Loop save state is modified. Tracking
providers are opt-in and only loaded when the AR chooser opens.
Board is 28 cm wide. Image target is the existing lab target at 15 cm.
Loss disables gameplay input and pauses AI. Surface/native tracking recovery
requires alignment confirmation; image mode is relative to the printed target.
Exiting restores the prior flat/3D mode and retains simulation state.
Physical Android/iOS validation remains required. Experimental providers
are not advertised as verified compatibility.

## Testing
Run `node --test tactical-gym/tests/*.test.mjs tests/*.test.mjs`.
Browser smoke (Playwright installed separately):
`node tactical-gym/tests/browser-check.mjs`.
Set TACTICAL_CHROMIUM to an executable, TACTICAL_NO_GPU=1 for the
no-WebGL fallback, and TACTICAL_SCREENSHOT to an optional screenshot path.
The browser smoke checks movement, undo, terrain, enemy phase, reload,
fixture isolation, layouts and existing Scoop Loop storage.
In-game Test scenarios: ledge, line of sight, terrain.
The combat log reports actual action outcomes, not predicted sequences.

## Next
Playtest movement, spatial interactions and AP economy. Measure decisions
before building expeditions, complex elemental interactions, final art,
additional classes, tooling or permanent progression. The 3D prototype
uses basic static shapes; animation and combat game feel are not final.

## Prototype 02
Two additional isolated fixtures: **Squad synergy**, with a blocked shooting
line that the Geomancer can open by raising the Ranger's tile, and
**Displacement**, with two enemies in a collision path. Both have direct rule
tests. The UI provides distinct targeting border patterns in 2D, elevation
contrast, legal-target counts, disabled-action explanations and visible
post-action feedback (not future predictions).

Run `node tactical-gym/tests/strategy-audit.mjs` for a bounded comparison of
three deliberately simple automated player policies. Four seeds are used to
vary tie-breaking in each of four encounters. These policies aren't optimal
solvers or substitutes for player observation. In the opening encounter,
damage-only won 3/4, positioning 4/4 and systemic 2/4; none of these policies
used Raise or Lower. In the ridge fixture the systemic policy won 4/4 on
three player actions with all 17 HP retained; damage-only and positioning
won 4/4 on four actions with 11 HP retained. This establishes a useful
synergy test, not a statistically meaningful measurement of difficulty.
The initial encounter layout remains unchanged pending playtesting.


## Prototype 03: Ridge Crossing
A two-enemy opening encounter replaces the original layout for new games.
The Ranger starts with an obstructed firing lane; raising the Ranger's tile
opens that line, but repositioning still works. The Vanguard faces a frontal
shield on a plateau; the Geomancer can lower the destination to create a
fall-damage opportunity. The third enemy is reserved for the Crossfire
challenge fixture. Original encounter and Crossfire are isolated under Test
scenarios. Existing checkpoints load unchanged; Restart starts the revised
opening if playing an old main checkpoint. No save-key or version change.

Target hover (mouse) or keyboard focus in 2D shows exact immediate consequences
including damage, displacement, movement steps, elevation and newly opened or
blocked friendly firing lanes. 3D mouse hover also shows the preview. 2D attack
markers show damage to the targeted unit, not collateral. No enemy behavior
or multi-action solutions are forecast. Actual commands use the same rules.

Audit: 16 tie-breaking seeds x 3 policies x 6 scenarios (288 simulations).
Remaining HP is squad HP including casualties and failed runs, out of 29
at encounter start for the three main/challenge layouts.

| Layout | Damage-only wins / mean HP | Positioning wins / mean HP | Systemic wins / mean HP |
|---|---:|---:|---:|
| Original | 10/16 / 3.88 | 15/16 / 9.00 | 10/16 / 5.00 |
| Ridge Crossing | 16/16 / 14.38 | 16/16 / 13.06 | 16/16 / 16.44 |
| Crossfire | 8/16 / 1.69 | 6/16 / 1.19 | 13/16 / 5.13 |

The smaller opening allows several strategies to win while terrain manipulation
can improve efficiency and preservation. An explicit regression sequence
combines Raise, Shoot, Lower and Shove to win in two rounds with all three
units alive and 26/29 HP. The greedy systemic policy uses terrain on average
0.44 times in the opening, so the design has not yet demonstrated spontaneous
human discovery or robust terrain usage. Crossfire is a stress case, not a
balanced campaign encounter. No balance conclusion from simulated policies
alone. Human testing should measure initial action comprehension, discovery of
combinations, and decision time before encounter objectives or progression.


## Prototype 04: Objective encounters

**Encounters** opens four standalone practice missions. They share the same
combat rules, squad, AP, elevation, previews and renderers as Ridge Crossing.
They do not modify or replace the main checkpoint. Return to saved encounter
restores the original saved Ridge Crossing battle. Test scenarios remains
separate for mechanical diagnostics. Practice missions are intentionally not
saved on reload yet.

| Mission | Victory | Defeat |
|---|---|---|
| Gate Watch | Complete 3 enemy phases | Enemy enters the marked gate, or squad defeated |
| Twin Stones | Control at least one marked tile with no enemies on either for 2 consecutive enemy-phase completions | 5 enemy phases expire without capture, or squad defeated |
| Courier Crossing | Geomancer reaches marked exit alive within 4 rounds | Geomancer dies, or round 4 enemy phase expires |
| Last Light | At least one squad member survives 3 enemy phases | Squad defeated |

Elimination alone does not satisfy a non-elimination mission. Defend and
survive count full enemy phases; capture is evaluated after all enemy actions
and resets if control is interrupted at that checkpoint. Escort ends on arrival,
including displacement; an escort-finishing move cannot be undone.
Gold tile corner markers in 3D, gold diamonds and inset outlines in 2D, a
courier ring, objective-specific HUD progress and explicit terminal reasons
communicate these rules. The gate is fixed terrain to avoid a trivial two-raise
gate lock; adjacent terrain is mutable. Courier Crossing's central ridge can
be lowered to open a route, while the Ranger traverses two-level steps.
Enemy AI prioritizes reachable gate entry, contesting capture points and the
courier when attackable. Survive retains normal combat AI.

Run `node tactical-gym/tests/objective-audit.mjs` for a comparison between a
damage-only greedy policy and an objective-aware greedy policy (8 tie-break
seeds each, 64 runs total). Results:

| Mission | Damage-only wins | Objective-aware wins |
|---|---:|---:|
| Gate Watch | 0/8 | 7/8 |
| Twin Stones | 0/8 | 4/8 |
| Courier Crossing | 0/8 | 3/8 |
| Last Light | 8/8 | 8/8 |

Last Light mean surviving HP: 8 vs 16.25. Courier policy used one terrain
change per attempt on average. These are diagnostic policies, not optimal
solvers or human difficulty measurements. All four missions have explicit
replayable winning traces in objectives.test.mjs, including a two-round
terrain-assisted courier win with 23/29 HP.
The test suite also checks objective timing, failure precedence, undo,
checkpoint compatibility, preview purity and 80 seeded randomized runs.
Browser smoke plays the full courier route and checks objective markers,
progress, checkpoint isolation and mobile layouts.


## Prototype 05: Expedition loop

Select **Expedition** to start or resume an independently saved three-battle
run. Practice and test scenarios still use the original checkpoint or their
isolated fixture. The expedition map shows completed encounters, the next
branch and final elite fight. You can exit to practice and resume later.

- Ridge Crossing opens every run. A seeded branch offers Last Light and one
  of Gate Watch, Twin Stones, or Courier Crossing. Courier Crossing is
  excluded if the Geomancer has fallen. Iron Ridge is the final encounter.
- HP and casualties carry forward. New battles reset positions, terrain, AP
  and enemy health; fallen heroes remain fallen. No battle restart in a run.
  Defeat ends the current expedition. A run with no surviving combat-capable
  hero cannot continue to the elimination finale.
- After the first two victories, choose one reward: recover up to 5 HP per
  living hero, one of up to two seeded modifiers, or skip. Recovery does not
  revive fallen heroes. Modifiers are nonstacking and run-local.
- Keen Edge: Vanguard Strike deals 4 instead of 3 damage. Long Sight: Ranger
  Shoot range 5 instead of 4. Earth Reach: Geomancer Raise/Lower range 4
  instead of 3. Game rules, direct previews and action descriptions use the
  same resolved action specs. Practice and enemy abilities are unchanged.
- Iron Ridge uses the Crossfire layout with three enemies (two weakened
  shield units and a Marksman). This is an elite prototype, not a boss fight.
- The saved run includes the seed, battle, roster, history, reward selections
  and stage. Battle completion and reward consumption are atomic; reload
  does not grant extra actions or reroll choices. Mid-enemy-phase resume
  resolves remaining enemy actions deterministically. Movement undo is
  intentionally not persisted across reload, as in the practice checkpoint.
  Replacing an active expedition requires explicit confirmation.

Run `node tactical-gym/tests/expedition-audit.mjs` (48 simulations).
The simple attack and objective policies often sacrifice squad members;
this exposes an attrition problem rather than a human difficulty estimate.
Recovery-first chooses Last Light, draft-first chooses the other branch;
the comparison confounds reward and route choices and is not a reward
balance experiment.

| Opening | Recovery-first | Draft-first |
|---|---:|---:|
| Greedy | 1/12 completed | 0/12 completed |
| Authored 26 HP, all heroes alive | 8/12 completed | 3/12 completed |

The authored full-run regression validates both paths, including a
two-modifier victory without recovery. Need human observation of route and
reward choice, and more forgiving casualty recovery if early runs prove
too punishing. No metaprogression or new classes in this pass.

## Prototype 06: Behavior-changing builds

The hypothesis is that changing **what positions are valuable** is more
interesting than simply increasing damage or range. The four new modifiers
alter decisions without introducing more base units, turns, or inventories.

| Modifier | Rule | Decision to test |
|---|---|---|
| Aftershock (Vanguard) | A shove that causes a fall also deals 2 damage to other enemies adjacent to the landing tile at its elevation. No collision or friendly splash. | Create a ledge and choose a landing square, not just the victim. |
| Ricochet (Ranger) | Shoot hits the first enemy on the straight continuation of the shot, up to two additional Manhattan steps, for 2 damage. Allies, terrain and shields apply. | Line up two targets rather than just finding one firing lane. |
| Fault Line (Geomancer) | Raise/Lower also changes the next tile in the dominant cardinal direction away from the caster, if mutable and within height limits. Ties use north/south; self-cast uses facing. | Shape multi-tile routes and lines of sight with one AP. |
| Bulwark Stance (Vanguard) | Unlock Guard (1 AP). The next direct enemy hit on one adjacent ally is reduced by 2 while the Vanguard remains within one tile and one height level. Expires at the next player phase. Reassigning the link replaces it. | Spend AP on formation and protection instead of immediate damage. |

New expeditions use catalog 2 (seven modifiers); each draft offers at
least one eligible behavior modifier, if any remain. Existing unversioned
catalog 1 expeditions retain their original seeded reward choices, including
previously selected rewards, and do not need to restart. Recovery is unchanged.
Selected modifiers carry across battles but do not alter other modes.

Each behavior has an isolated **Test scenarios** fixture. Hover/focus legal
targets to see exact immediate secondary effects, with gold secondary tile
markers. Guard targets and active guard protection are green. No enemy
forecast is implied. All simulations, previews and 2D/3D views share the
same combat rules.

Automated coverage includes all legal actions in all four fixtures,
preview/commit parity, boundaries, blocked secondary effects, lethal hits,
shielding, guard expiry, checkpoint validation and a complete seeded
Aftershock + Ricochet expedition. The same existing audit policies yield
1/12 recovery-first and 0/12 draft-first wins with the greedy opening;
8/12 and 3/12 respectively with the authored opening. These policies
do not deliberately plan future secondary effects or use Guard. This is
a regression check, not proof of modifier balance.

Next playtest: whether each modifier leads to a different plan, whether
the reward choice feels meaningful relative to healing, and whether new
players can discover compound effects without reading the rules first.
Do not expand the content pool until these are understood.

## Prototype 07: Build Lab and enemy roles

The Build Lab is available from Encounters. Choose a battlefield and then
a loadout. Switching loadouts resets the battle, not the saved practice
encounter or expedition. The same battlefield has identical terrain,
enemy roles, enemy health, player health, and starting positions for every
loadout. A result shows rounds, actions, terrain changes and remaining HP.

| Battlefield | Design purpose |
|---|---|
| Broken Causeway | A clustered high ridge makes terrain shape and landing height meaningful. |
| Watchtower Approach | A clear line through enemies makes firing order and protecting the Ranger meaningful. |

Four comparison loadouts: Unmodified, Terrain control (Fault Line +
Aftershock), Protected firing line (Bulwark Stance + Ricochet), and
Direct offense (Keen Edge + Long Sight). Two modifiers in each modified
loadout, rather than extra action points or health.

Two enemy roles are opt-in variants of existing archetypes, used only in
these lab encounters. Sentinel has a Bulwark shield and holds its current
post rather than pursuing the squad. Shoving it relocates the post.
Skirmisher has a Marksman bow and, when adjacent to a hero, spends an AP
moving to a legal firing position at least three tiles from every hero
if one exists; otherwise it attacks or uses the normal AI. Both roles
use normal movement, AP, damage, facing, and terrain rules. Inspect an
enemy to see its role and description. The 2D tokens use S and K.
Existing practice and expedition AI, checkpoints and rewards are unchanged.

### Design audit

Run `node tactical-gym/tests/lab-audit.mjs`. The bounded planner searches
six AP per player phase, retains six candidate states per depth, considers
shove setup, and scores the real deterministic enemy response. It can miss
better plans; it is not an optimal solver, a player model or proof of fun.

Eight full lab simulations, one deterministic run per map/loadout.
All won. Remaining squad HP out of 29 / number of rounds:

| Loadout | Broken Causeway | Watchtower Approach |
|---|---:|---:|
| Unmodified | 20 / 3 | 23 / 3 |
| Terrain control | 23 / 2 | 23 / 3 |
| Protected firing line | 20 / 3 | 28 / 2 |
| Direct offense | 20 / 3 | 23 / 3 |

The preferred loadouts change their opening, not only damage totals.
On Broken Causeway the planner uses Fault Line to lower the landing tile
and adjacent enemy, followed by Shove. On Watchtower it uses a piercing
shot through the Sentinel, kills the Skirmisher with the second shot and
Guards the Ranger against the remaining threat. Other loadouts remain
viable. The exact authored two-action displacement comparison deals
3 total damage with neither upgrade, 5 with Aftershock alone, 3 with
Fault Line alone, and 7 with both.

Matched reward comparison: all runs start from the same 26-HP authored
opening, compare first-draft behavior modifier vs recovery with the same
seed and route, and recover after the second victory in both arms.
Existing greedy mission/strategy policies perform the remaining actions.

| Route | Recover first | Draft first |
|---|---:|---:|
| Last Light | 8/12 wins | 7/12 wins |
| Alternate seeded branch | 4/12 wins | 2/12 wins |
| Total | 12/24 wins | 9/24 wins |

This removes the previous route confound but does not isolate individual
modifiers or account for a human planning ahead. The legacy policies
do not use Guard or deliberately plan multi-action effects. Do not
retune healing based on this alone. Next, use authored opening routes and
human observation to distinguish attrition, tactical execution, and reward
appeal. New enemy roles remain out of expeditions pending that validation.

## Prototype 08: Player communication and feedback

- The Test scenarios menu no longer prints raw JSON. Battle statistics are
  readable, labeled rows in Combat log.
- Threats is an optional conditional forecast of the enemy phase if the
  player ends the phase now. It runs the real deterministic simulation on
  a copy, displays predicted HP loss (including fatalities) and objective
  outcome, and marks threatened allies. Inspecting an enemy while enabled
  shows its predicted actions and target coordinates. It updates after
  actions and is not a committed enemy plan or new combat rule.
- On touch and AR, selecting a legal target stages an action and displays
  its existing preview; Confirm executes it. A different target replaces
  the preview, Cancel drops it, and board changes invalidate it. Mouse
  interaction retains hover preview and single-click execution. Keyboard
  focus retains the existing preview and activation.
- Training lessons in Rules or Encounters are three isolated mini battles:
  move and strike, shove downhill, open a firing lane with the Geomancer.
  Completing a lesson unlocks the next in the current practice session;
  all three remain independently selectable. No practice or expedition
  checkpoint is changed.
- Presentation effects derive from before/after combat state and events:
  movement and displacement, elevation changes, projectiles, strike
  lunges and damage feedback. In 2D, damage values appear on affected
  tiles; in 3D, impact rings mark damaged tiles. The committed state remains
  authoritative; another action can interrupt effects. Reduced-motion
  preference suppresses travel animations without removing outcome cues.
- Landscape phase controls stay visible while the middle HUD can scroll.
  Expedition map labels communicate establish/adapt/final-test pacing;
  encounters, balance, reward math and save formats are unchanged.

Tests: forecast vs actual enemy phase over base, objective and Build Lab
encounters; guard and objective outcomes; cue parity for pushes, falls,
elevation and lethal shots; legal authored training victories; browser
touch input/confirmation, cancellation, statistics regression, training
progression, full expedition and storage isolation.

## Prototype 09: Miniature presentation and audio

- Five original class silhouettes use shared, cached low-poly geometry and
  materials: sword and shield, bow, crystal staff, tower shield, crossbow.
  Equipment icons and class initials carry into the 2D board. Team remains
  indicated by the miniature base or token color.
- An elevated wooden base, stone sides, grass caps and water inlays
  distinguish terrain. The fixed cardinal arrows correspond to simulation
  direction vectors; 3D letters face the viewer as the board rotates.
- Sound is synthesized from committed presentation events, with separate
  selection, movement, weapon, impact, fall, terrain, guard and outcome
  cues. It unlocks on user interaction, has a persistent per-game mute
  setting, limits simultaneous voices and suspends in the background.
- Projectile impacts and shove/fall feedback occur after travel; a lethal
  shove retains a temporary miniature/token for displacement. Reduced
  motion skips travel while preserving impact feedback.
- No combat rules, balance, expedition content, shared XR infrastructure
  or checkpoint formats changed.

Tests cover class identities, exact cardinal directions, terrain colors,
lethal displacement, event-driven audio, voice limits, mute persistence,
2D/3D browser interactions and expedition recovery. Physical AR device
performance and subjective audio mix still require playtesting.
