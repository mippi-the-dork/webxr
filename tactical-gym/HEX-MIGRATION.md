# Hex migration: functional parity ledger

## Branch policy
- main: sole active development branch; hexes are the approved destination.
- square-grid-reference: frozen Tactical-32 source at f1f6e0faf82af86242347d61be4024ae04944d22; never merge it back wholesale or develop features there.
- The repository also contains unrelated WebXR projects; scope edits to tactical-gym and its own workflows.
- Owner is the only current player/tester; no dual live support or external playtest recruitment required.

## Decisions
Axial q,r, implicit cube s, pointy-top hexes, clockwise directions from east. Variable-radius and irregular footprints. Proposed five elevations -2..2, normal climb one, Reposition climb two, safe descent one, damage max(0,drop-1), damaging voluntary drop terminates movement. Values are initial migration assumptions, not balance approval. Centerline helper is not yet a line-of-sight implementation; preserve solid-column occlusion and boundary tie behavior explicitly.

## Parity ledger
Status: foundation means independent utility authored, not live game conversion. Pending means must be implemented, redesigned or explicitly retired with owner approval. Verify against reference source, tests and authored encounter contracts.

| Area | Reference | Hex status |
|---|---|---|
| Coordinates, distance, six neighbors, direction, world transform, variable footprint | sim.mjs, game.mjs | Foundation |
| Elevation limits and drop rule | sim.mjs | Foundation; combat integration pending |
| Exact occlusion, firing lanes, facing, frontal/rear damage | sim.mjs | Hex rules authored; combat integration pending |
| Move, Reposition, Leap, mud, occupancy, path preview, undo and AI | sim.mjs, game.mjs | Weighted hex routes authored; action/AI/undo integration pending |
| Strike, Shoot, Shove (ally/enemy, collisions, edges, falls), Raise, Lower, Stone Toss | sim.mjs | Pending |
| Rally, Shield Bash, Leap, Bog, Excavate, Rune Mend, Cleave, Snipe, Terraform, Guard | sim.mjs | Pending |
| All modifiers, job stones, reward synergies, specialization identities | sim.mjs, expedition.mjs | Pending |
| Warden, Oracle, Titan and other enemy roles, forecasts, threat overlays | sim.mjs, presentation.mjs | Pending |
| Objectives, encounter layouts, tutorials, lab/debug fixtures | sim.mjs, lab.mjs, presentation.mjs, ENCOUNTER-DESIGN.md | Pending |
| Expedition catalogs, twelve battles, routes, reward choices, recovery, journal | expedition.mjs, profile.mjs | Pending |
| Save isolation: new geometry schema and storage namespace; do not reinterpret square saves | sim.mjs, expedition.mjs, game.mjs | Pending |
| 3D tile meshes, picking, facing UI, walls, paths, animations, particles and terrain previews | game.mjs, art.mjs | Pending |
| 2D fallback, touch, keyboard, orientation, responsive layout | game.mjs, style.css | Pending |
| AR providers, placement, tracking, fallback | game.mjs, shared | Pending |
| Title, teal/cream/coral HUD, rewards, menus, audio and accessibility | index.html, game.mjs, style.css, audio.mjs | Preserve and adapt |
| Tactical accomplishments, recorder, profile and mastery | mastery.mjs, playtest.mjs, profile.mjs | Pending |
| Automated regression, browser coverage, planner studies and replay fixtures | tactical-gym/tests, tactical workflows | Pending; historical square tests still run until migrated |

## Migration order
1. Integrate board index, movement/height, facing, ray occlusion and save identity into simulation.
2. Integrate rendering and input in 2D/3D; rebuild first encounter and training.
3. Port abilities and all modifiers, AI, objectives, mastery and authored content; audit each ledger item.
4. Rebuild campaign fixtures and validate expedition progression, reward choices, saves, browser/AR and device behavior.
5. Remove obsolete square-only code from main after replacement coverage exists. Keep reference branch frozen.

The first commit is intentionally additive so main remains functional during incremental conversion. It does not present the square game as a completed hex build.

## Simulation rules pass

Independent hex-battlefield.mjs now provides movement routes, facing, exact occlusion, shove landing classification and geometry payload encoding/decoding. Eight tests authored; CI pending. No live entrypoint integration yet. Uphill shove collision and cheapest-route preference are provisional. Full save schema and storage namespaces remain pending.

- First rules regression 48480478016: 229 passed, 1 failed. Cliff fixture accidentally provided a safe alternate diagonal route via [0,1]; moved safe neighbor to [-1,1] to isolate terminal descent. No rule changes or relaxed assertions. Retest pending.

## Action execution pass

Hex combat state, action resolution, previews, undo, provisional AI and practice encounter authored in hex-combat.mjs. Eight tests pending. Core and advanced actions ported mechanically but not all individually tested; no browser/rendering/expedition integration. Preserve parity status as pending until integrated and validated.


## Hex playable practice entrypoint (hex-1)

- Previous action-engine regression 48485860124 and historical square browser smoke 48485860032 passed. Main tactical-gym/index.html now boots hex-ui.mjs using actual hex-combat.mjs, 37-tile practice encounter, SVG 2D board, optional Three.js terrain columns and primitive unit meshes, six-way rotation, action selection/preview/confirm/cancel, undo, enemy phase, restart, isolated battle save, responsive layout. Default 2D; optional 3D loads on demand and falls back on failure. Browser smoke changed to test hex entrypoint; historical square browser test retained only as reference, not active workflow. New smoke covers three viewports, movement/cancel/undo/turn/reload and 3D toggle or fallback. CI pending. No campaign, AR, original art, audio, mastery, recorder, title/menu or progression integration yet; these are migration gaps, not retired features. Main now genuinely uses hex combat. Square reference unchanged. Next: validate browser screenshots and improve presentation, then port full campaign and feature parity.


## Hex-2: miniature restoration and tactical feedback

- Hex-1 regression 48489882231 and browser 48489882229 both passed. Hex-2 restores original class/role miniature meshes through createArt, faction bases, layered terrain caps, six-way model orientation, camera scroll/pinch zoom and recenter. Shared cached art geometry is not disposed during board rebuild; transient geometry and line materials are disposed. 2D class colors, semantic targeting, selected path/shot preview, terrain delta preview, conditional enemy forecast, predicted damage breakdown and threat markings added. Two pure presentation tests and browser threat toggle assertions authored. CI pending. 3D primitive art replaced, but original animation/audio, AR, title/menus, campaign, full HUD and physical-device validation remain outstanding. Terrain materials are simplified hex caps, not square surface textures. No combat tuning or square branch changes.


## Hex-3: 2D/3D switch repair

- Hex-2 browser 48490862323 completed successfully but only checked canvas visibility, not SVG exclusion or rendered geometry. User reported no visual change when toggling. Identified SVG hidden property assignment as a concrete bug: SVGElement does not implement HTMLElement.hidden; assigning it did not reflect the hidden attribute. The still-visible full-height SVG could push the canvas outside the clipped stage. Replace with explicit stage view state, reflected attributes and exclusive CSS positioning; roll back cleanly on WebGL errors, show diagnostic details, disable toggle during load, and cache-bust UI and lazy view module. Add renderer triangle/call counters and strict browser assertions for exclusive visibility, nonzero draw calls and repeat switching at three viewports. CI pending. No gameplay or reference branch changes.


## Hex-4: game feel and audio restoration

- Hex-3 regression 48492662817 and strict browser 48492662780 passed; owner confirms 3D now visible. Restore shared synthesized sound effects and opt-in ambient music with separate persistent toggles and gesture unlock. Add actual committed-state combat cues, movement path interpolation in SVG and 3D (model only), damage/terrain feedback banner, squad HP bars, reduced-motion support. New cue tests and browser audio-control/feedback assertions. No combat balance changes, no AR/campaign integration. CI pending; physical audio, animation appearance and mobile gesture behavior require review. Movement bases/facing markers still snap; terrain and attack animations not yet complete. Square reference untouched.


## Hex-5: restore Tactical-32 UI baseline

- User explicitly requested retaining most prior UI rather than recreating it. Hex-4 regression 48493675876 and browser 48493675811 passed. Restore Tactical-32 index shell and existing style.css unchanged; use a small hex-only stylesheet for SVG board, targeting and 60-degree controls. Port original squad card structure, portraits, AP pips and animation classes, health severity, ability icons and unavailable explanations, selected hero strip, title, menu/settings/help/log, result summary, remaining AP, confirmation and forecast surfaces. Existing hex combat and renderer remain authoritative. Title opens on load; Quick battle resumes local hex practice. Expedition/training/journal/AR explicitly disabled until content integration, not retired. Original cover art is temporary square-era artwork. Browser checks updated for title, portraits, pips and settings. CI pending. No square reference changes or combat tuning.


## Hex-6: darker stage and default 3D

- User requested a darker teal backdrop and 3D as the default. Apply the backdrop in hex-ui.css only; retain transparent AR override and original HUD. On first entry from title, initialize the existing 3D renderer, require actual triangles, and fall back to playable 2D on failure. Manual toggles remain available; reopening title does not override the current session's selection. Full reload defaults to 3D again. Update view-specific controls hint and cache key. Browser assertions cover default rendered 3D at all three viewports, reload, manual toggling and deliberately blocked renderer import with playable 2D fallback. CI pending. No combat, campaign, art geometry or square reference changes.


## Hex-7: camera, startup and visual readability

- Screenshot feedback: brief 2D startup flash, missing pan in 3D and pan/zoom in 2D, rotated highlight rings, oversized board behind HUD, cramped action descriptions and obsolete square cover. Keep title modal open until renderer resolves; 2D fallback remains available. Right/middle/Shift drag pans 3D, two-finger centroid pans while pinch zooms, left drag orbits. SVG uses persistent viewBox camera with drag/pinch/wheel and recenter; drag suppresses click. Align all 3D hex rings to cylinder geometry, inset and thin them; preserve faction base color with separate selected ring. Slightly increase default camera distance, bevel tile caps, darken sidewalls and add inexpensive miniature contact discs. Improve Quick battle hierarchy, view toggle and action detail readability. Square cover replacement and full lighting/terrain art remain outstanding. No combat changes. CI and physical gestures pending.


## Hex-8: normalized health cards and battlefield unit readability

- Hex-7 regression 48504230761 and browser 48504230762 completed successfully. User reported Vanguard full-health bar visibly shorter: legacy auto-sized HP column influenced the track width. Use a separate heading row, fixed AP column and equal flexible tracks; mobile portrait uses full-width tracks. Preserve percentage fills and all combat stats. Add camera-projected HTML name/HP indicators for living units (including enemies), nonzero elevation labels on empty tiles, faction-colored health fills, directional triangular facing markers and a steeper initial camera to reduce occlusion. Labels are noninteractive and update during camera movement and miniature animation. Browser assertions cover equal track widths and world label presence; CI pending. Label collision and physical device readability still need visual review. No campaign/AR integration or combat rules changed.


## Hex-9: terrain, combat feedback and hex art

- Hex-8 regression 48518111781 and browser 48518111802 passed. Hex-9 adds shared procedural surface textures for grass, mud, water and stone, preserving elevation colors; 2D portraits for all five practice units with faction HP labels; new hex-diorama SVG cover replacing square-grid artwork; committed damage floats in both views, simple shot/strike markers and animated terrain column/cap height interpolation. Existing movement animation retained. Minor desktop HUD typography increases. Reduced-motion mode suppresses 3D motion; 2D damage float fades without travel in reduced-motion follow-up if needed. No balance, save or campaign changes. Animation polish remains incomplete: unit bases and facing markers still snap, terrain occupants and elevation labels do not interpolate with columns, enemy actions may interrupt animations. CI and visual/device checks pending.


## Hex-10: training and animation synchronization

- Hex-9 regression 48518571524 and browser 48518571266 passed. Restore the original three training lesson goals in new axial fixtures, using actual hex combat. Enable training from title and game menu; next lesson on victory, retry on defeat, restore saved quick battle without training writes. Add pure solution tests and browser navigation/isolation checks. Synchronize miniature/base/shadow/facing/selection movement and occupied terrain height, elevation labels follow caps. Space enemy actions to allow 420 ms visual animations and retain reduced-motion pacing. No combat balance changes. Campaign, advanced practice menus, journal, mastery, recorder and AR still pending. CI and physical visual verification pending.


## Hex-11: first-act campaign foundation

- Hex-10 regression 48521352930 passed; browser 48521352866 failed because Round 2 was rendered before delayed checkpoint. Save every enemy step before rendering. First-act hex expedition is four battles: Ridge, objective route, terrain route, Iron Warden. New independent save key; original Catalog 14 reward selector/recovery reused (square combat is not called). Ten hex layouts, objective zone markers and progress, tactical briefs, standalone training encounter selection, resume, reward and route menus. Acts II/III, full enemy role AI parity, starting jobs, mastery, journal, AR and actual full-act combat replay remain pending. Layouts and expanded route choice are provisional pending playtest. Pure tests cover layout validity, objective outcomes and synthetic progression; browser checks save/resume and isolation. CI pending. Square reference untouched.


## Hex-12: full expedition structure

- Hex-11 regression 48522203801 and browser 48522203769 passed. Add eight later-act layouts plus Oracle/Titan bosses, matching reference encounter names, goals and enemy HP/role intent with newly authored hex geometry. New expeditions span twelve battles; existing four-battle saves keep their original length. Starting Job Stone choice, stage progress grid, reward rarity/hero/requirements. Role AI adds environmental shove preference, hunter elevation preference and skirmisher retreat; sentinel remains stationary. New route choices provisional; no full legitimate combat replay yet. Expanded synthetic progression tests and browser startup/resume assertions. CI pending. Square branch untouched.


## Hex-13: direct combat interaction and AP reserve

- Hex-12 regression 48522968051 and browser 48522967943 passed. User requested pitched orbit, removal of 3D labels in 2D, log/threat/confirmation/undo/helper UI, square skills, selected character identity, enemy party inspection, direct commit, background cancellation, ghost hover and one reserved AP. Implement vertical orbit, direct tile commit, unified End turn/Cancel, player and enemy cards, star AP pips and cost labels, 3D and 2D ghost previews, explicit label hiding. Reserve banks one unused player AP at phase end and restores it next player phase; enemy AP unchanged. Existing saved states without reserve remain valid. No legendary AP expansion added yet. Ghost preview is provisional generic motion, not authored per-action animation. Internal combat events retained for feedback/tests. CI pending; physical device/UI review outstanding.


## Hex-14: symmetric factions and visual feedback repair

- Hex-13 regression passed; browser failed equal HP bar widths (selected border changed available width). Fixed border geometry and explicit compact mirrored roster widths; square view toggle; selected base cream, remove selected hex ring; white selected and coral critical pulse below 25%, reduced motion respected. Separate render from ancillary feedback, guard audio, update ray matrices, avoid repeated canvas resize, strengthen ghost visibility and introduce distinct movement/melee/projectile/terrain previews. Both factions have three AP slots with one reserve; enemy AI banks unused AP when waiting, marksmen use Reposition and bulwarks can Shove. Phase-based orient validation supports future controller symmetry; no local multiplayer added. New enemy skills and AP change campaign balance; playtest needed. Browser checks mirrored roster, hover and immediate movement in 2D; actual 3D visual playback not yet verified. CI pending. Square reference untouched.


## Hex-15: restart, preview consequences and capacity groundwork

- Hex-14 regression passed; browser failed because enemy roster intercepted facing control. Move facing controls into central command panel. Recenter resets both cameras, clears hover and redraws. Restart resets practice/training; in-progress expedition restart requires confirmation and restores entry HP/modifiers without changing earlier history. Terminal expedition outcomes cannot restart. Preview simulation exposes actual displacement; 2D/3D ghosts depict victims, 3D occupied terrain rides preview elevation, predicted damage appears on hovered affected units. Add symmetric bounded baseAP/reserveCapacity attributes, default unchanged (2+1); no reward stones added. Tests cover restart and capacity validation. Physical devices and actual 3D animation still need verification; no balance tuning or local multiplayer. CI pending. Square reference untouched.


## Hex-16: landscape HUD and real WebGL interaction coverage

- Hex-15 regression passed; browser passed desktop and portrait but failed landscape due to inherited side-column HUD overlay. Reset landscape positioning/grid and constrain rosters. Add committed melee lunge, short action input gate, projected canvas tile/model/ghost diagnostics and real pointer-driven WebGL hover, animated move and restart assertions. Add exhaustive initially legal practice action preview/commit parity tests. CI pending; no claim of visual verification yet. No balance, save schema, AR or square branch changes. Planner and reward additions deferred until presentation tests pass.


## Hex-17 development tooling: bounded combat planner

- Hex-16 regression passed; browser workflow still running at inspection, logs not yet available. Add deterministic bounded beam search over actual legal player commands and actual AI enemy phases, objective-aware scoring, replay verification, standalone JSON-lines analyzer for all 20 encounters and regression fixtures for real lesson victory, determinism, immutability and budget exhaustion. A search miss is not proof of impossibility. This is developer-only tooling; no gameplay rules or live HUD changes, no full campaign replay or encounter difficulty results claimed yet. CI pending. Square reference untouched.

- Hex-16 browser results subsequently confirmed desktop, portrait and landscape smoke passed; new real WebGL hover test detected the ghost but timed out waiting for its position to change. Schedule ghost frames before synchronous rendering, initialize animation time from first animation frame, expose frame progress and error diagnostics; retain actual movement assertion. No verified fix claimed until browser completes.


## Hex-18 developer audit

- Hex-17 regression 48633691262 and browser 48633691255 passed, including real WebGL ghost motion and committed move/restart. Add parallel 20-encounter audit workflow, 18,000 evaluated commands per encounter, beam width 10, depth 64, verified replay artifacts and health/survivor reporting. Add bounded expedition attempt CLI that uses legitimate actions, actual settlement/rewards/routes and persistent HP. Route/reward policy provisional (recover first, survival route preferred). No gameplay/UI or balance changes. Audit results pending; search misses do not prove unsolvability. Square reference untouched.

- Completed audit 48635016179: all 20 jobs successful, all 20 reports contain replay-verified legitimate victories. Regression 48635016193 passed. Baseline metrics archived in audits/hex18-baseline.json; exact command sequences in workflow artifacts. 18 intact squads, three flawless victories. Investigate defend/survive attrition and escort one-round finish/Titan flawless solution before balance changes. Added four-seed legitimate expedition audit (24,000 command budget per encounter); results pending. No runtime changes.


## Hex-19: expedition policy diversity and preservation

- Baseline expedition audit 48635385129: all four seeds won all 12 battles, but identical route and all recovery rewards. Archive baseline. Introduce optional preservation planner scoring (health/survivors over early victory, bounded continued search after a win), three distinct audit route/reward policies, starting Job Stone for build policy, entry/post-reward HP and offered-reward logs. Six audit jobs across two seeds; no production gameplay changes. Tests cover preservation and legal policy selections; results pending. Existing catalog transition recovery retained, including boss recovery. Square reference untouched.


## Hex-20: Build Lab restoration

- Hex-19 all workflows passed. Four of six policy audits completed all 12 battles, three without recovery rewards (existing transition recovery still applies); both variety runs failed to find subsequent wins after early Gate Watch losses. Archive summary. Restore isolated Build Lab from Training Grounds, all hex modifiers, automatic prerequisites and one job per hero, test AP 1–4/reserve 0–2, all 20 encounters, editable test build and restart preserving entry configuration. No campaign AP rewards or balance changes. New unit/browser tests pending. Lab configuration is session-only. Square reference untouched.


## Hex-21: experimental legendary AP rewards and reward comparisons

- Add hex-only Tempo (+1 base AP) and Reserve (+1 reserve capacity) stones for each hero. New expeditions offer a mutually exclusive pair for one seeded living hero after Act II only; old saves keep original offers. Catalog recovery/transition reused via skip path for these new rewards. Build Lab supports stones, explicit capacity override retained for experiments. Reward cards project post-transition HP and direct ability/AP differences, conditional effects remain in descriptions. Tests cover all hero variants and offer/recovery contract. No encounter tuning yet; AP stones are provisional pending comparison audits. Square reference untouched.


## Hex-22: persistent expedition journal and AP comparison

- Hex-21 regression, browser and encounter workflows passed. Add nine-job paired AP audit (three heroes, three encounters, default/tempo/reserve; 24k command budget each). Restore local profile and journal, eight initial accomplishments, encounter mastery tiers based on full squad survival/full final HP, best rounds/HP, expedition-only settlement ledger with per-run/stage deduplication and legacy run IDs. No sandbox credit. These are initial outcome-based mastery criteria, not full original tactical accomplishment parity; no claim of damage-free victory because final HP can include healing. No balance adjustments pending audit. Tests pending. Square reference untouched.


## Hex-23: expanded campaign catalog

- Hex-22 workflows passed. Add 20 authored layouts (40 total), six-act 24-battle default campaign, three new boss encounter compositions, seeded route options and expanded reward offers, 18 functional hex-only upgrades. Classic 12-battle mode retained and old 4/12 saves unchanged. Larger radius-4 boards added. Journal counts 24-battle clears. New encounters and balance not yet independently solved; synthetic progression and layout validity tests added. No new enemy model/AI class or objective type claimed. Square reference untouched.

- Hex-23 initial regression caught AP feature flag bypass on extended reward offers; fixed. Expand actual audit matrix from 20 to 40 layouts, trigger six extended expedition policy runs on expansion changes. Existing 20-encounter audit succeeded but did not cover new layouts. New CI pending.


## Hex-24: specialization and enemy variety

- Hex-23 workflows completed successfully; six extended expedition searches found 2–15 wins, none completed. Add nine Job Stones (18 total), four new action definitions and three enemy classes (Earthbinder, Mender, Shade), integrated into six late encounters. New enemies use actual terrain/healing/leap actions; shared existing miniature/portrait assets with recoloring. Tests cover unlocks and AI termination. No claim of final balance or unique art. Square reference untouched.

- Hex-24 initial regression caught nested emergency-action array in unitActions (missing spread); fixed, added string-only action assertion, new ability icons and ranged preview classification. Re-run pending.


## Hex-25: synergy, cursed stones and mission variety

- Hex-24b regression/browser/encounter jobs passed; prior extended audit 48667226927 produced one legitimate 24-battle victory (variety seed 1), five misses. Add six synergy and three cursed stones with committed/preview combat logic; per-player-phase combo flags included in planner state and cleared at enemy phase. Add assassination, squad extraction and multi-site dominion objectives across six layouts (46 total). New route eligibility excludes insufficient squad for dominion. Extend presentation classifications. No claim of balance or full objective browser validation; CI pending. Square reference untouched.


## Hex-26: seeded optional conditions and elite routes

- Hex-25 all workflows passed; six expedition searches missed (2–3 wins). Add five deterministic conditions (anchored, mire, fortified, haste, elite). New extended runs offer optional modified routes from Act II onward; third combat route can be elite, with advanced reward option where eligible. Normal route always retained. Conditions persist through save/restart and are disclosed on route cards and objective HUD. Older runs without flag remain unmodified. Add deterministic geometry/entry tests. Priority target name shown in objective HUD/inspection; full board marker and synergy readiness indicators still pending. No claim of final balance. Square reference untouched.


## Hex-27: field camps and recovery choices

- Hex-26 four workflows passed. Six expedition reports show Ranger finishes ridge at 2 HP, all lose at least one hero in second battle; no run reaches Act II. New 24-battle runs gain one optional field camp choice after nonboss battles: rescue one fallen hero at half HP, heal one hero up to 4 HP, or study a seeded eligible stone after third battle of later acts. Camp choice persisted per stage; route entry gated until choice/leave. Older runs unchanged. Audit CLI handles camps and reports post-camp HP. No enemy HP tuning or new campaign length. Tests pending. Square reference untouched.


## Hex-28: specialization branches and camp events

- Hex-27 workflows passed; audit 48688912872: four complete 24-battle wins, adaptive seeds 1/17 achieved 18/23 wins. Add 18 prerequisite-bound stones (two per newer job), real range/damage/guard/healing effects. Add deterministic optional purification, training and cursed shrine activities to later camps; one activity per camp, training costs 3 HP, shrine costs 4 HP, no lethal cost, purification removes dependent upgrades. New runs only event flag; old camp rules retained. Tests pending. Square reference untouched.


## Hex-29: grand expedition and alternate bosses

- Hex-28 regression/browser/encounter workflows passed; expedition audit still running at start of pass. Add 29 authored layouts (75 total), including 12 alternate/new boss encounters (18 total), nine-act 36-battle default Grand Expedition with two boss routes per act. Classic 12 and extended 24 modes retained. Existing saves retain length and fixed boss routes. Camps, conditions, reward eligibility and journal support 36 stages. Synthetic progression test validates all 36 stages and both boss choices; actual solvability pending. Bosses use existing classes/roles, no unique new AI mechanics claimed. Square reference untouched.

- Corrected Hex-29 count: 30 new layouts (12 bosses, 18 regular), 76 total. Initial regression failed only on expected count 75; corrected assertion. All layouts and actual 36-battle completion still require validation.


## Hex-30: enemy and boss identities

- Hex-29 corrected regression passed. Grand expedition audit logs unavailable (GitHub blob 404); do not claim combat completion. Add four enemy classes (Pikeman, Saboteur, Bombardier, Stone Sentinel), actual AI behavior and 12 distinct alternate boss role rules. Integrate into eight additional formations. Temporary existing art proxies. Tests cover boss role identity, action specs and bounded AI execution. No new layout or mission count this pass. Square reference untouched.


## Hex-31: 100 encounters and four new mission types

- Hex-30 regression and audit workflows passed; browser failed only on stale 24-battle assertion, updated to 36. Add 24 data-authored layouts, six each for Demolish (lower marked tiles), Construct (raise marked tiles), Rescue (defeat enemies and extract Geomancer), Patrol (visit marked tiles at enemy-phase end, cumulative). New grand route pools, Geomancer eligibility, HUD progress, planner state and scoring, real terrain-action tests. No claim of individual solvability until audit results reviewed. Square reference untouched.


## Hex-32: stone catalog and sets

- Hex-31 regression/browser passed; large audits still running at start. Add 12 synergy and 15 cursed stones with combat effects, five automatic three-stone sets, searchable Stone Compendium from Journal and Game menu, active set summaries in Build Lab and expedition. Ability-specific stones require relevant jobs; cursed shrine respects prerequisites. Initial values provisional; no new action count. Tests cover catalog, set eligibility and representative stat changes. No undiscovered-stone tracking yet. Square reference untouched.


## Hex-33: ability unlocking stones

- Hex-32 regression/browser passed; audits still running. Add 18 ability stones and 18 actions (40 total): pull, exchange, brace, AP disruption, HP transfer, area attacks, direct leap, healing, mud removal, teleport exchange, walls, anchor, siphon, level and terrain pulse. Existing shared target validation, previews and planner commands; planner keys include brace/slow and wall/immutable flags. New tests exercise legal opening targets, preview isolation and committed validity. Presentation uses generic icons; dedicated ability feedback and balance pending. Square reference untouched.


## Hex-34: expanded conditions and sets

- Hex-33 regression/browser/encounter workflows passed. Add thirteen functional three-stone sets (18 total) and fifteen deterministic battlefield conditions (20 total), including terrain changes, HP, AP and reserve adjustments. New runs use expanded condition catalog flag; existing runs retain prior route condition selection. All 100 layouts x 20 conditions structural validation, set activation tests. Terrain/condition solvability and full build balance not claimed. Square reference untouched.

- Hex-34 first regression caught stale Lunge damage expectation: full Lancer branch now activates Pike Line (+1 damage beyond +2 Piercing Lance). Updated assertion; rerun pending.


## Hex-35: salvage and four trade events

- Hex-34 corrected regression passed. Add salvage (1 per victory, 3 boss, +1 elite), merchant purchases, same-hero stone exchange, two-stone epic forge, treasure vault choice. One activity per camp; transaction preview exposes costs and removed/gained stones; no job/AP stone trades or orphaned prerequisites. New runs only. Reference branch remains at f1f6e0faf82af86242347d61be4024ae04944d22; user authorized deletion if no longer needed, but connector has no delete-ref action and dependency scan incomplete; do not claim deleted. Square code still imported from main by hex expedition for legacy reward/recovery logic. Tests pending.


## Hex-36: branch retirement and combat readability

- Verified reference SHA f1f6e0faf82af86242347d61be4024ae04944d22 is ancestor of main (129 ahead / 0 behind before pass). No code search hits for branch name; full tracked dependency audit pending. Hex-35 four workflows passed. Extract classic Catalog 14 reward/recovery contract into hex-classic-rewards.mjs, using hex catalog ordered legacy subset; parity test against retained square implementation. New extended runs use length-aware recovery, old saves preserve old behavior. Add 18 ability icons, selected hero status labels, flat objective completion and priority-target markers, expanded action overlays. Branch not deleted; user will delete manually after verification. Legacy square files remain for historical regression workflows, not for hex runtime.


## Hex-37: reference retirement verification and 3D markers

- Hex-36 all four workflows passed. Inspected all 28 repository workflow definitions and hex runtime module imports (including shared art/audio); no reference branch dependency. Reference is ancestor of main. Pages configuration endpoint not available to connector; verify deployment source in Settings > Pages is main or GitHub Actions before manual deletion. Add shared objective/status marker functions, 3D objective completion and priority/guard/disruption/combo labels, improved dash/ranged previews. No new balance changes. Reference branch not deleted by assistant.


## Hex-38: enemy visual differentiation and combat feedback

- User deleted square-grid-reference; branch search confirms absent; main remained at Hex-37 with regression/browser/encounter workflows all successful. No reference branch required. Add distinct procedural models and seven dedicated portrait SVGs for Earthbinder, Mender, Shade, Pikeman, Saboteur, Bombardier and Stone Sentinel. Add committed healing/status cues, floating 3D labels and synthesized healing/disruption audio. No combat balance changes. Actual visual screenshot review pending.


## Hex-39: progression UI refinement

- Hex-38 regression, browser and encounter audit workflows passed. Add structured reward/camp/route cards, act-grouped map, full-squad stat deltas, set completion/loss previews, route objective/enemy summaries, Build Lab search/rarity/selected filters, automatic AP/reserve option and preserve scroll/focus on upgrade changes. Pure comparison helpers and tests. No new balance rules. Browser verification pending. Square reference retired.


## Hex-40: collection and persistent build history

- Hex-39 regression/browser/encounter audit passed. Profile records acquired expedition stones, completed sets and up to 30 successful final builds; idempotent and backward-compatible. Compendium discovery/owned filters, prerequisites and set relationships, collection bars by hero, Journal successful build menu and three new accomplishments. No permanent stat boosts, sandbox excluded, older unrecoverable build histories not reconstructed. Current run may backfill from retained rewards/current stones; traded-away historical camp acquisitions cannot always be recovered. Regression/browser pending.

- Hex-40 initial regression identified a legacy minimal settlement record without modifiers/seed. Preserve its completion count but only capture build history when real build data exists; correction submitted.


## Hex-41: UI readability and visual navigation

- Hex-40 corrected regression/browser/audit passed. Explicit dark ink on light dialogs and HUD controls; structured visual reward/camp/route cards with emblems and enemy portraits, training hub and searchable encounter gallery, stone tile gallery with selected detail, separate mastery screen. Title New expedition and Continue expedition (ongoing only), replacement confirmation preserves existing save until explicitly approved. No balance changes. Browser validation pending; direct screenshot review still required.


## Hex-42: journey map and loadout UI

- Replace numbered full-run grid with connected current-act nodes, compact act strip and portrait health/salvage panel. Actual route choices remain separate cards (no invented future branches). Add read-only expedition squad loadout with hero tabs, equipped stones and ability chips. Build Lab uses hero tabs and selectable stone tiles with native checkbox semantics, hover/focus details, preserved filters and capacity overrides. Correct dialog class reset. No balance changes. Hex-41 regression passed; browser/audit pending at start. Visual review pending.

- Hex-41 browser smoke passed desktop/mobile combat and training/lab but asserted expedition title before asynchronous renderer initialization completed. Add explicit wait for expedition activation to test; rerun required to distinguish timing from runtime bug.
