# Tactical Gym - Living Development Handoff

## How to resume

This is the canonical continuity document for Tactical Gym. Read it first when moving to a new conversation. Verify the latest repository state and Actions results before editing; the recorded baseline may be older than main. Update this file at the end of each substantive development pass, including actual commits, verified results, pending validation, decisions and remaining work. Do not mark an authored test as passed until its workflow is checked.

User workflow: Mippi authorizes direct commits to main for Tactical Gym. Work in tactical-gym/ and its dedicated workflows; other conversations may concurrently modify Scoop Loop or shared WebXR files. Preserve unrelated changes, refetch on SHA conflicts, and report what was actually committed. Avoid planning-only replies when implementation is requested. Prefer concise, practical design language without em/en dashes.

## Project references

- Repository: https://github.com/mippi-the-dork/webxr
- Game: https://mippi-the-dork.github.io/webxr/tactical-gym/
- Actions: https://github.com/mippi-the-dork/webxr/actions
- Crafting Play: https://crafting-play.vercel.app/
- Encounter design contracts: tactical-gym/ENCOUNTER-DESIGN.md

## Current design direction

Advanced gameplay prototype moving toward a first-act vertical slice. The Crafting Play assessment redirected development away from expanding content and toward extracting gameplay from existing mechanics. Feature freeze on additional classes, combat mechanics, upgrade categories, objectives and tracking providers until the existing core experience is refined.

Player fantasy: a resourceful tactical commander who turns disadvantages into victories through battlefield manipulation and coordinated squad actions. The player should feel clever, not merely powerful.

Design pillars:
1. The battlefield is a weapon.
2. The squad is greater than its parts.
3. Knowledge creates power.
4. Builds change how you play.
5. Complexity comes from decisions, not interface friction.

Crafting Play lenses: MDA (mechanics, dynamics, aesthetics); AGE (actions into gameplay and experience); DORK (deliberate design, organic integration, reliable consistency, Kairos moments); PENS (competence, autonomy, relatedness); Clarity (productive complexity vs avoidable friction); 3Cs; genre hybridization; design health check. Use these as diagnostic lenses, not numerical proof of fun. First-act structure: introduce, apply, reinforce, assess. Optional guidance, not forced exact solutions. Automated testing demonstrates correctness and successful trajectories, not enjoyment.

## Gameplay architecture

- 7x7 deterministic turn-based board; elevation 0-2; mutable terrain, mud, walls, water; facing and frontal shield protection; two AP per hero per round; freely alternate heroes.
- Vanguard (12 HP): Move, Strike, Shove; Ranger (8 HP): Move, Shoot, Reposition; Geomancer (9 HP): Move, Raise, Lower. Existing modifiers unlock additional capabilities.
- Displacement can produce falls, collisions and edge impacts; terrain can change firing options and routes. Preview clones the actual simulation.
- 12 battles, three acts of four, three bosses (Iron Warden, Storm Oracle, Stone Titan); rewards and route choices between battles. Objective missions defend, capture, escort, survive. Nine Job Stones, general upgrades, Epic and Legendary capabilities. Horizontal meta unlocks rather than permanent stat growth.
- Production catalog 12. Catalog 10 introduced automatic survivor +3 HP between battles and boss reassembly (survivors full, fallen ceil(max/2)); no automatic recovery after final battle. Catalog 11 added last-surviving Geomancer Stone Toss. Catalog 12 revised it to 1 AP, range 2, base 1 damage, +1 from higher elevation. Preserve saved catalog behavior.
- HUD floats around full viewport, 2D/3D/AR modes. Do not turn it into editor-style sidebars. Desktop hover preview, touch/AR target confirmation. Optional threat forecast is exact prediction if ending phase now, distinct from inspected enemy potential reach. No external audio assets.

## Code map

- sim.mjs: rules, actions, terrain, enemies, objectives, layouts, practice fixtures, previews, saves.
- expedition.mjs: catalogs, reward eligibility, route selection, recovery, checkpoint validation.
- presentation.mjs: enemy forecast, combat cues, moment classification, lessons and encounter guidance.
- game.mjs: HUD, rendering, interaction, menus, expedition state integration.
- audio.mjs: synthesized sound definitions and sound plans.
- index.html, style.css: viewport and HUD, responsive styles.
- tests/*.test.mjs: Node regression suite. Run node --test tactical-gym/tests/*.test.mjs from repo root; confirm workflow's exact command if needed.
- tests/campaign-audit.mjs: deterministic beam planner, fight, run, studies. Width 12 for deeper studies, 24-round diagnostics.
- tests/opportunity-audit.mjs: new first-act opening diagnostic; reports legal actions, terrain, lanes, environmental attacks, cross-hero combinations.

## Evidence and decisions

Last verified regression: 141 tests passing, run #51 (48382203412): https://github.com/mippi-the-dork/webxr/actions/runs/48382203412

Historical studies:
- Catalog 10 production: 100 seeds, 53 wins, 31 defeats, 16 timeouts. Oracle 19 failures, Gate Watch 8. Planner outcomes not human difficulty estimates.
- Catalog 10/11 matched 50 seeds: 24/23 wins, 16/13 defeats, 10/14 timeouts. Lone Geomancer wins 1/4.
- Oracle diagnostic: eight seeds, baseline 2 wins/1 defeat/5 timeouts; progress-aware policy 2 wins/6 defeats/0 timeouts. Extended round limit did not resolve stalemates; engagement alone is not a solution.
- Stone Toss comparison: 16 seeds x two policies x two catalogs. Both catalogs 18/32 wins, 6 solo victories; original 7 activations, revised 12. Revised adopted for action flexibility and terrain synergy, not improved win rate.
- General upgrade study: 25 upgrades x eight matched encounters; all won. Tremor +4.125 HP, Fault +3, Uplift +2.875, edge +2.625, subsidence/aftershock +1.875 relative to control. Five no measurable benefit, two negative. Small/narrow sample; contextual tests required before tuning.

## Implemented refinement

- Authoritative damage components (base, conditional upgrades, high ground, guard, armor, formation, excess damage), actual resolver shared by previews.
- Contextual damage breakdown with per-target HP consequences.
- Terrain deltas and friendly/hostile firing-option changes, 2D/3D overlays.
- Optional deterministic enemy-phase forecast with attack source, damage breakdown, HP and outcome.
- Four-tier combat consequence feedback, synthesized audio accents, boss and reassembly milestone presentation.
- Nine Legendary practice fixtures and three tactical counterplay fixtures exposed in Encounters.
- Optional tactical briefs for 12 encounters (all first-act possibilities and all bosses), route focus descriptions, guidance tests.
- New encounter contract document and opening opportunity audit in this pass.

## Latest changes

- 510528212a1677779c5dd0a28c542847e9c01ad6: first-act encounter design contracts.
- 809cd3f5f82610664eea42e9a8398c0ad2080999: opening opportunity audit.
- bfe5636d297e8b7031d677ba8624e97ffcd45d7c: dedicated tactical-opportunities workflow.
- HANDOFF.md introduced in this pass.
- No gameplay balance or layout changes in this pass.

## Next work, in order

1. Check workflow for bfe5636d297e8b7031d677ba8624e97ffcd45d7c. Read actual RESULT records for all ten encounters. Check regression if triggered. Audit counts are opening options, not proof of distinct solutions; review actual example sequences and objectives.
2. Identify weakly supported tactical theses. Investigate Iron Warden and Gate Watch geometry/alternative approaches. Compare controlled variants before adopting. Preserve versioned saves when altering campaign layouts.
3. Demonstrate multiple distinct approaches where practical, using deterministic traces; preserve successful full expedition replay fixtures. Do not claim absence of solution from a planner timeout.
4. Add contextual fixtures for 25 upgrades: applicability, activation, impact, synergy and decision depth. Avoid tuning solely by HP.
5. Improve reward synergy transparency, route choice information and specialization identity. No new categories until existing ones validated.
6. First-act vertical slice: coherent learning sequence, mastery opportunities, pacing, clarity, feedback. Keep twelve-battle campaign intact.
7. Human playtesting: 5-8 formative participants, tactical veterans and newcomers, Act I without coaching. Observe voluntary terrain use, cross-hero combinations, comprehension of attacks/failures, strategic reward reasoning, desire to continue. Browser, touch, physical AR, animation/audio and accessibility testing remain outstanding.
8. Update this handoff after each meaningful pass. Provide latest file link and report any blockers.

## Known limitations and risks

- Current opportunity audit not yet executed/verified; counts may include equivalent actions, and two-action combinations do not cover movement setup, objective strategy, later rounds or all possible builds.
- Oracle and Gate Watch remain balance investigation priorities; no production nerfs authorized by this assessment.
- Automated forecasts may reveal too much information; assess optional usage with humans.
- Visual presentation and audio quality have not been independently validated on real devices.
- No permanent successful expedition replay fixtures yet.
- Potential healing exploitation (Rune/Uplift repeatedly), shielded solo Geomancer stalls and save-ledger validation deserve targeted investigation, not unapproved tuning.
- Browser caching: index currently uses tactical-14 cache query; inspect imports/caching when debugging stale behavior.
- Do not confuse authored guidance or design contracts with verified experiential outcomes.
