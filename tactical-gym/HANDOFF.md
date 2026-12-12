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
- Production catalog 13 (redundancy-aware reward selection; catalog12 and earlier preserved). Catalog 10 introduced automatic survivor +3 HP between battles and boss reassembly (survivors full, fallen ceil(max/2)); no automatic recovery after final battle. Catalog 11 added last-surviving Geomancer Stone Toss. Catalog 12 revised it to 1 AP, range 2, base 1 damage, +1 from higher elevation. Preserve saved catalog behavior.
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

Last verified regression: 216-test baseline, run #153 (48433291756): https://github.com/mippi-the-dork/webxr/actions/runs/48433291756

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
- bfe5636d297e8b7031d677ba8624e97ffcd45d7c: initial opportunity workflow.
- 749b409c5f0143f9a853fe5b21d94fcb93e434b2: initial living handoff.
- Initial opportunity audit verified successful, run 48383984864: https://github.com/mippi-the-dork/webxr/actions/runs/48383984864
- 7874fb9017716f46de0ae7044d66069ee39c402c: expand audit with defensive and objective-access measurements.
- 7cadfaadbb77e81d308426c2426eeda4c79120a2: isolated Warden and Gate Watch research variants.
- d3e920b11810bd9f35596a6d9b9157b64e8fd535: dedicated comparison workflow, 2 encounters x 3 boards x 4 seeds x 2 policies = 48 attempts, width 8, 12 rounds.
- No production gameplay, layout, balance or catalog changes in this pass.

## Initial opportunity audit findings

Catalog 12, full squad, no upgrades. Columns below: terrain options, beneficial firing changes, environmental attacks, cross-hero attack combinations.

| Node | Terrain | Beneficial | Environmental | Combinations |
|---|---:|---:|---:|---:|
| ridge | 26 | 2 | 1 | 6 |
| defend | 23 | 1 | 2 | 1 |
| capture | 27 | 0 | 0 | 0 |
| escort | 21 | 0 | 1 | 0 |
| survive | 20 | 2 | 0 | 0 |
| ford | 12 | 1 | 2 | 2 |
| watchtower | 23 | 0 | 1 | 0 |
| orchard | 20 | 0 | 0 | 2 |
| spillway | 26 | 0 | 2 | 2 |
| warden | 24 | 2 | 0 | 2 |

Ridge supports immediate coordination. Watchtower has no immediate improved allied attack after one terrain action despite its elevation thesis. Zero offensive combinations on objective missions is not proof of weak design. Expanded audit compares one terrain action then end phase against ending immediately, counts immediate enemy objective reach reduction, courier one-move minimum Manhattan distance improvement and newly accessible capture tiles. These are proxies, not complete route or strategy evaluations. Some counts may overlap. Validate output examples by replay.

Experimental layouts: Warden approach lowers (1,3),(1,2); formation moves b2 to (4,4). Gate Watch choke raises (3,4) to H2; position moves Vanguard to (3,4). All coordinates zero-based. Unmodified control, full health, no upgrades, production catalog 12 rules. Research fixtures never enter production save validation or route selection. The progress policy was originally designed for solo Geomancer; it may behave identically to systemic with a full squad. Do not interpret different seeds or policies as distinct strategies without inspecting traces. Compare geometry and outcomes and validate whether intended opportunities actually occur.

## Latest verified encounter comparison

Expanded opportunity audit passed (48385587455). Protective opening terrain counts: defend 2, orchard 3, spillway 6, warden 2, all others 0. Objective-access counts all zero under limited one-action metrics. Gate Watch raise tile 31 preserved 9 additional HP against immediate end-phase baseline. This is not evidence of improved full encounter outcomes.

Variant comparison passed (48385709712). Eight attempts per board:
- Warden control: 8 wins, mean HP 23.75, 3 rounds, 2 raises, 8 shoves.
- Warden approach: 8 wins, mean HP 24.5, 3 rounds, 6 raises, 8 shoves.
- Warden formation: 6 wins, mean HP 22.5, 5.5 rounds, 2 raises, 0 shoves.
- Gate Watch control: 8 wins, mean HP 15.5, 10 terrain actions, 26 shoves.
- Gate Watch choke: 8 wins, mean HP 23, 12 terrain actions, 12 shoves.
- Gate Watch position: 4 wins, mean HP 19.5, 12 terrain actions, 2 shoves.
Mean HP includes failed attempts. Identical policies and similar traces are not independent evidence of strategic variety. Prefer further study of approach/choke, retain production layouts. Formation and position variants not favored.

New commits:
- fcde4d0a8efb558b76765dc3ba6e5be370802aa3: opening opportunity audit accepts a research board.
- 7a4a4f63d426c6df2bfa7e3eebef3d2aa344f36c: variant audit includes passive end-phase HP, opening metrics and independent replay verification. Workflow verified (48387500075). No production mechanics or layout changes.

## Latest pass: passive protection and fixed replays

Verified revised encounter comparison run 48387500075 (https://github.com/mippi-the-dork/webxr/actions/runs/48387500075), all 48 traces replay-verified. Opportunity audit run 48387445524 also successful.
- Gate Watch control: passive first-phase HP 20, two protective opening terrain options; choke: passive HP 29, zero protective options. Choke grants protection without player action. Retain original production layout; investigate active defense instead.
- Warden control and approach both passive HP 20, two protective terrain options, two immediate attack combinations. Approach remains research only; minor later benefit not sufficient to promote.
- 5743683aa6868ab995bb981ba28c1fb8acd45f4d: four fixed encounter replay tests from verified logs (Warden control 23 HP, approach 26; Gate Watch control 17, choke 26; all three rounds). Authored suite 145, latest tests pending verification. These are encounter traces, not entire expedition traces.
- bc89bd8808b29b9045f0934d894a40eeda5b59fd: movement -> terrain -> allied attack sequence audit; compares attack against same position before terrain change; counts action sequences, not distinct strategies.
- eb805d2c9c78dfe8bf914575080c0b670ea622ec: dedicated sequence workflow across all ten first-act boards. Pending results.
- No production mechanics, layout, balance or catalog changes.

## Latest pass: three-action opportunity results and contextual upgrades

- Fixed encounter replay regression passed (48387910806). Four permanent encounter traces now validated.
- Sequence opportunities workflow passed (48387996127): https://github.com/mippi-the-dork/webxr/actions/runs/48387996127
- Movement -> terrain -> allied attack: ridge 281 (54 newly legal, 227 improved); warden 84 (2,82); escort 75 (1,74); ford 49 (41,8); spillway 35 (6,29); defend 32 (24,8); watchtower 28 (15,13); orchard 21 (6,15); capture 18 (0,18); survive 10 (4,6). Total 633 sequences (153 newly legal, 480 improved). All ten boards have opportunities after movement; counts include equivalent action sequences and do not establish distinct strategic solutions or human enjoyment. Watchtower's initial zero was a limitation of the two-action probe. Retain production layouts; prioritize build and progression quality.
- 6d25bcec695199dddf51be28e72e99295371fe68: matched contextual regression fixtures for all 25 general upgrades, comparing no-modifier control and single modifier on identical boards. Tests cover movement, range, mud, facing, elevation, displacement, healing, secondary terrain/damage, AP refunds and Guard. Some tests include non-trigger controls; broader negative contexts and synergy tests still needed. Baseline 170 verified in run 48391065438.
- No gameplay, layout, reward or catalog changes.

## Latest pass: reward context and upgrade interactions

- Contextual upgrade regression passed, run 48391065438. All 25 general-upgrade fixtures validated.
- b64ebdf33ef4b90a7ec1a3862a7a69a94695e938: pure rewardContext data for use cases, shared effects and selected complementary upgrade pairs in presentation.mjs.
- 37b355cd50585076e5ed98bb6293421172ee10e4: contextual information in existing reward choices (no new HUD panel).
- bef22d8482aaadd205c62d3b83018613658181d8: nine interaction tests, baseline 179 verified.
- Existing OR-gated effects: High Ground/Deadeye, Pursuit/Frenzy, Aftershock/Hammer, Fault/Tectonic/Rune-based secondary tile, Tremor/Elementalist, Stance/Guardian. Landslide overlaps only Lower. Subsidence and Upheaval add to shared Lower damage. Close Aim and Far Shot cover different ranges and are not redundant. No combat rules changed.
- Reward pool remains unchanged. Communicate shared effects rather than silently suppress rewards; investigate whether fully redundant choices merit exclusion with controlled study and catalog compatibility.
- Reward text currently uses existing concatenated detail string, not separate visual cards. Epic use-case coverage completed; authored relationship list remains selective, not exhaustive.

## Latest pass: reward distribution and complete context

- Nine interaction tests verified by regression 48392137248.
- 6b39ba023fc90da9122143167d98f45d12aba2c6: complete contextual use cases for 52 upgrades, extra cross-hero and additive synergies, fullyShared classification. Job stones excluded from fullyShared because they unlock future choices. Landslide fully overlaps Fault/Rune/Tectonic for lowering, but reverse is partial.
- bec0169af69dff5aa9dcb422d9a6cd20fe802774: reward-pool-audit.mjs. Synthetic full-health trajectories use actual rewardOptions/chooseReward/routeOptions/enterNode, without combat or valid campaign histories. Three policies random, avoid-shared, synergy. 128 seeds x 10 starting configurations x 3 policies = 3840 trajectories, 46080 offers if all complete. Tracks shared slots, all-shared offers, chosen shared, synergy slots, hero variety, per-stage and per-upgrade distribution. No recover policy; not combat results.
- d985b1c150496763b802c8807f6775177d457bfd: dedicated reward pool workflow.
- 57c71c8df4888dfefce514cb064fb631088de55c: four new context/audit tests; baseline 183 verified.
- 15470a8102d6e8e2d8bf3960e4f20c742256d2a2: explicit fully redundant immediate-effect notice in reward details.
- No combat, layout, reward eligibility or probability changes. Context is selective and not exhaustive; fullyShared is based on current authored rule groups, not exhaustive equivalence proof.

## Latest pass: reward audit results and replacement selector

Reward pool workflow 48393286651 passed: 3840 synthetic trajectories, 46080 reward events, 148152 upgrade slots, 4679 fully shared slots (3.158%), zero entirely shared offers. Random: 49362 slots,1456 shared,484 chosen shared,7769 synergy slots; avoid-shared:49326,1602,0,7789; synergy:49464,1621,0,5720. Shared offers by upgrade: tremor 1115, landslide 1115, stance 1018, fault 891, deadeye 139, tectonic 139, frenzy 71, hammer 66, highground 53, aftershock 40, pursuit 32. Top four account for 4139/4679 (88.46%). These are synthetic reward trajectories, not combat or human preference data. Final-stage offers included.
- Regression #74 passed, baseline 183.
- b1a0045c769d0d4d01e76fc6cc68fd3556c9cd38: research-only replacementOffers() and comparison trajectory. Preserve nonshared offers and boss jobs, replace shared slots using same hero/rarity, then same rarity, then weighted eligible nonshared pool. If none available omit slot. Independent deterministic streams for routes, choices and health. Full health and synthetic pressure scenarios, recovery when gain>=5 with draw<.35. Pressure subtracts 0-4 HP per living hero per stage; if all dead restores Geomancer to 1 HP to keep study running. Not a valid combat history or measured casualty rate. Experimental rewards applied directly, not through production chooseReward. Catalog 12 unchanged.
- 426ba0e8dbba1300f8012c3c06bdb939f02bfe00: matched comparison workflow, 128 seeds x 10 jobs/configurations x 2 policies x 2 health conditions x 2 selectors = 10240 trajectories, 122880 events if all complete. Pending results.
- 04f8e6ca28ce121db0a7b2692b36907786f9abc0: three research selector regression tests, baseline 186 verified.
- No production combat, reward eligibility, probabilities, save or layout changes.

## Latest pass: selector comparison and combat experiment

- Selector comparison workflow 48393938684 passed. Regression 48393988053 passed, baseline 186.
- 10240 synthetic trajectories, 122880 reward events. Control shared offers 5930 across four groups; replacement zero. Replacement preserves 47748/49362 original slots within each draw, 96.73%; no empty offers. Full-health random rarity control/replacement: common 7701/7669, uncommon 15359/15384, rare 24836/24861, epic 1250/1237, legendary 216/211. Unique builds control/replacement: full random 1119/1138, full avoid-shared 1152/1138, pressure random 1135/1153, pressure avoid-shared 1165/1153. Pressure groups reported identical offer distributions to full despite 320 recoveries each; unexpected, do not claim casualty coverage from these results. Need explicit casualty counters and more severe scenarios. Synthetic outcomes do not measure combat difficulty.
- 380200279b532815373cb9a90a0921f6cca64752: research-only reward-combat-study.mjs. Real catalog-12 combat, progress planner, same deterministic route preferences and reward policy, avoid shared effects and recover when HP<17 and incremental recovery>=5. Independent replay per battle; control checkpoint validation; experimental histories intentionally outside production save contract.
- 6e5e55e55defa14ed0214404387beac80fc7bd90: 32 paired comparisons, 8 seeds x four starting jobs (none, guardian, runesmith, elementalist), width8, max24 rounds, 64 expedition attempts. Workflow pending verification. Logs/artifacts preserve complete battle traces. Inspect outcomes and preserve successful control expedition trace as fixed regression fixture.
- Production catalog 12 and reward eligibility unchanged. Replacement promising but do not promote until combat evidence and redundancy classification review. Existing production saves must remain compatible; use separate catalog if adopted.

## Latest pass: combat comparison and full expedition replay

- Combat comparison workflow 48396481806 completed successfully: https://github.com/mippi-the-dork/webxr/actions/runs/48396481806. Job listing yielded 30 of 32 planned pairs (60 attempts); two planned pairs not verified (runesmith seed43, guardian seed211). All 30 inspected pairs had identical outcomes: each selector 23 victories, 5 defeats, 2 timeouts. Control 53 shared offers, replacement 0. Avoid-shared planner already avoids mechanically redundant picks, so this is evidence of non-disruption, not human benefit or balance proof.
- 4f0f064c3a91f944c0443d9b3ed468ada939f67a: fixed successful catalog-12 seed1 no-job expedition trace captured from job 148634153690. All twelve encounters, actual offers and selected rewards, ending build, expected HP and rounds. Source trace previously independently replayed per battle.
- cb9a603cbc3ae04e87746ed64ab8287dfa9a46a8: full-expedition regression test, exercises real action execution, settlement, reward choices, route legality and save checkpoint validation. Authored suite 187; latest verified baseline 186, new test pending.
- Decision: proceed toward versioned redundancy-aware production selector if replay test passes and classification/eligibility contracts reviewed. Do not change catalog12 or older reward histories. No production changes this pass.

## Latest pass: opt-in Catalog 13

- Full catalog12 expedition replay passed in regression 48402661792. Verified baseline 187.
- 63b6dad6bd9704d1e09f95768468986cd06cf3a1: expedition.mjs supports catalog13 in constructor and save validation; rewardOptions preserves catalog12 and earlier exactly and replaces fully shared slots only for catalog13. Uses rewardContext from presentation.mjs as shared classification; this is now a versioned rules dependency and must not be modified casually. Same hero+rarity preferred, then same rarity, then weighted eligible nonshared alternatives; preserve nonshared offers/jobs/recover/skip. No candidate means omit redundant slot. Same seeded replacement algorithm as research. Combat rules unchanged (campaignRules>=12).
- dc5182f0ad6137b25bbb06fc01804e270ae32738: three new tests including 3840 seeded reward configurations compared to research selector, eligibility, catalog13 checkpoint/route, and rejection of formerly legal redundant reward. Baseline 190 verified.
- Default constructor and game startup were kept on catalog12 until verification; now switched to catalog13 in activation pass below.
- No production default switch, combat balance, recovery or layout changes. Missing two combat pairs still unverified.

## Latest pass: Catalog 13 activation

- Opt-in catalog13 tests verified by regression 48403797683; baseline 190.
- 961a9eb1f66a9e2b9bec61cf737ffe79e601ff74: CURRENT_CATALOG=13, default constructor uses it. Frozen fullyShared13 rule classification in expedition.mjs no longer depends on presentation text. Existing catalog12 and earlier reward history unchanged.
- 6cbc3bf20f2a7f140823c48eae5e39959343e6d0: game starts new expeditions on CURRENT_CATALOG, final boss milestone corrected, automatic recovery summary only shown before subsequent encounters, intermediate boss recovery explanation clarified. No reward choices removed.
- 18de3a21d9a3242cbb21969a10443a3c9863d8b7: cache key tactical-15.
- 0142980a082a45b104bb1ddcf932cf0c65cf4d6e: two additional tests for default catalog, all legacy constructors and frozen classification parity. Authored baseline 192, pending verification.
- Catalog13 default committed; actual browser deployment/device behavior not independently checked. No combat, layouts, recovery or rarity-weight changes.

## Latest pass: activation fix, reward hierarchy and specialization pacing

- Regression #90 failed 191/192 solely because stone-combo.test.mjs asserted the obsolete catalog12 default. e048aa6005febfaac0ed95d10674c89df9311bbd pins that legacy test explicitly to catalog12, preserving checkpoint tampering rejection. Regression #92 (48409425232) passed all 192 tests.
- 7690284cea5719deb059dcd9e1ae518cfc3c7fa6: structured reward choice lines in game.mjs (hero/job, effect, direct changes, use, overlap warning, synergy, prerequisite). Job Stones show associated Epic/Legendary names. Hide Recover in catalog>=10 when recoveryPreview('recover') gives no incremental HP compared with skip. Underlying rewardOptions and chooseReward unchanged. Final reward note clarifies no further battles. Victory/defeat summary records clears, generic mastery, sum of battle rounds, actual last-battle survivors.
- b81c74220b345cc40aa7c49e9d796b86eab30858: structured reward and completion summary CSS.
- 1e4c7ff0b14d3a5ac579153a70e2babd6447141d: specialization-pacing.mjs, synthetic full-health successful trajectories, actual catalog13 selector; 256 seeds x 10 starts x 2 policies=5120 trajectories, 61440 planned rewards. Tracks per-job eligibility, first offer stage, acquisition, both branches. Excludes final reward from experiential acquisition metrics. Conditional on full squad survival; not a combat balance or human study.
- aa9f2890005ee5033208bcf862c85602cf0bbed6: dedicated pacing workflow.
- cce4a9e685bca10d8420278ce3564a594f437f42: cache key tactical-16.
- No reward rule, combat, layout, rarity, recovery or catalog changes. UI changes not independently browser-tested. Pacing workflow passed; comparison and replay capture passed; fixed replay regression and Epic combat study passed; opt-in catalog14 verified; activation regression and replay capture pending. Catalog13 full expedition replay captured; permanent test pending.

## Latest pass: specialization pacing evidence and production replay capture

- Regression #96 (48411244777) passed. Pacing workflow 48411235973 passed, all 20 result groups: 5120 synthetic full-health expeditions. Random policy: 4854 jobs, 4715 ever Epic-eligible, 1824 Epic offered, 749 acquired, 395 Legendary offered, 123 acquired, 6 both. Specialize policy: 7109 jobs, 6882 ever Epic-eligible, 2503 Epic offered, 2394 acquired, 667 Legendary offered, 656 acquired, 186 both. All counts per Job Stone, final reward excluded. Specialized Epic offer rate 35.2%, acquisition 33.7%; Legendary offer 9.4%, acquisition 9.2%. Availability is a likely bottleneck; compare by acquisition stage and distinguish full-health synthetic policy from human preferences.
- c475b645b7d0969900c4c3baf51c4dfd4c00902c: research-only specialization-experiment.mjs compares control, Epic checkpoint and Epic+capstone modes. Stages 1,3,5,7,9 (zero-based): offer one eligible nonredundant Epic if no advanced offer already present; stage10 optional Legendary for job with acquired Epic. Preserve existing advanced/job offers, replace last general upgrade only, no extra slots. No change to production. Independent reward and route RNG streams, 256 seeds x 10 starts x 2 policies x 3 modes=15360 synthetic trajectories. Reports by job acquisition stage, offers, acquisitions, remaining playable battles, replacements and slots. Capstone experiment deliberately late; assess whether one remaining battle is sufficient.
- c74f967292c180941e7ffedb6a6a04818d803c5b: comparison workflow pending verification.
- 5f6d7a84add584df019ad35add29c798bcb9026e: combatTrajectory accepts explicit catalog, preserves catalog12 default and rejects research replacement outside catalog12. Production control uses actual chooseReward and validExpedition.
- aefed8c263fb6df258a95af88953d8828d3bdf98: catalog13 replay capture workflow seeds 1,17,101, width8, max24 rounds, real battle actions and checkpoint validation. Pending results; select successful trace and commit fixed fixture/test next pass. No production rules/UI changed.

## Latest pass: specialization comparison and catalog13 replay fixture

- Specialization comparison 48411969982 passed: six groups, 15360 synthetic trajectories. Specialize policy control/Epic/Epic+capstone: jobs 7064/7359/7359; Epic acquired 2397/6940/6940 (33.9/94.3/94.3%); Legendary acquired 549/592/2883 (7.8/8.0/39.2%); both 147/530/2821. Epic playable battles totals 7994/42050/42050; Legendary 1735/1795/4086. Mean remaining battles per acquired Epic 3.34/6.06/6.06; Legendary 3.16/3.03/1.42. Random control/Epic/capstone: 4934 jobs each, Epic 655/2641/2641, Legendary 133/232/760, both 2/105/633. Epic-only changed 6462 of 95360 slots under specialize, 7625/98616 random. Capstone changes 8753/95360 and 9120/98616. Advance Epic-only to combat validation; retain natural Legendary distribution for now because capstone is predominantly final-battle-only. No production rule changes.
- Catalog13 replay capture 48412036895 passed, seeds 1/17/101 all victory, all 12 battles, final HP 23/23/24, zero shared offers; actual production checkpoints validated.
- ef1aba55b5eff46a5f21378eb2700a996f2ce33c: fixed catalog13 seed17 replay from job 148689979847. 0247bf3ed4163e7831f15a0e50d5d2c6ea5cb1db: replay test covers both catalog12 and catalog13 fixed histories; authored 193, last verified 192, pending regression.
- 5878954583afef8f871ae602b555385547e0e613: combatTrajectory supports research Epic selector in catalog13, optional specialization-first reward choice (meaningful recovery still preferred). Control validates production strategic checkpoints; experimental histories intentionally outside save contract.
- 50056bd10eb5429d13e5f3006a45a42b563ae847: 16 matched pairs (seeds 1,17,42,73; none, guardian, sniper, elementalist), width8, max24 rounds, progress planner, specialization-focused rewards. Pending combat comparison. Inspect paired outcomes and actual Epic effects/usage. Workflow uses pipefail.
- Current production catalog13 unchanged. No browser validation or human playtest performed.

## Latest pass: Epic combat evidence and opt-in Catalog 14

- Regression 48417238920 passed, 193 tests including both complete catalog12 and catalog13 replay fixtures.
- Epic combat comparison 48417331946 passed, all 16 matched pairs retrieved. Control 11 victories, 3 defeats, 2 timeouts; Epic 12 victories, 3 defeats, 1 timeout. None 2/4 vs2/4 victories, Guardian 2/4 vs3/4, Sniper 3/4 vs3/4, Elementalist 4/4 vs4/4. Changed outcomes: Guardian17 defeat->victory, Sniper73 timeout->victory, Sniper42 victory->defeat. Guardian42 defeat moved from defend(stage9) to crownpath(stage10). Small planner sample, no human or definitive balance proof. Combined with synthetic specialization pacing evidence, adopt Epic-only model, retain natural Legendary distribution.
- c7803c81b08d50777cbaa91e84ccfc3edf715699: opt-in catalog14, constructor and validExpedition accept 14. Frozen Epic checkpoint function after catalog13 shared-effect replacements. At zero-based stages 1,3,5,7,9, if no advanced reward offered, replace last ordinary upgrade with deterministic eligible nonredundant Epic associated with owned job. Preserve jobs, existing advanced rewards, recover/skip, slot count and all earlier catalog histories. No Legendary capstone. Combat rules unchanged.
- 67191904f0e8b952b93f83546157c73401e644dc: three regression tests, 7680 seeded synthetic reward configurations (64 seeds x 10 starts x12 stages, some fallen Rangers), experimental parity, strategic checkpoints through targeted Epic acquisition and opt-in legacy constructors. 196 tests verified; default switched to 14 in activation pass below.
- Next phase: after activating 14 and preserving a fixed replay, prioritize first-act experience, encounter-specific mastery and local playtest observation. Avoid further broad progression experiments unless actual evidence warrants. No browser/human validation.

## Latest pass: Catalog 14 activation and first-act playtest protocol

- Opt-in catalog14 regression 48417991415 passed, 196 tests.
- f18e8adf1e0048f64285459a38e444831d84612d and 07d36b342165eb6efe6b1daa6ccea5abdfdbf025: explicit legacy tests and catalog14 default assertion updated.
- a70a730d6a29fd1748b552211d06f17da6d5a81c: CURRENT_CATALOG=14. Existing game startup references constant, previous catalogs unchanged. 663a6aefe1d4a49561d2c82bd913dc0bcf3a6504: cache key tactical-17.
- 4eb48bd2167097a643228da6a1863a542ecdef94: production catalog14 replay capture, seed17 Guardian, seed73 Sniper, seed1 Elementalist, width8, max24 rounds, specialization-first reward policy. Actual production checkpoints, pipefail, artifact traces. Pending verification; preserve successful fixed replay next pass.
- e0e9925836759168fc7b245832d03ffdba48e0c6: PLAYTEST-PROTOCOL.md, first-act formative session plan grounded in ENCOUNTER-DESIGN.md. 5–8 participants, uncoached play, observe deliberate mechanics, reward reasoning, comprehension, continuation; opt-in bounded local exportable instrumentation contract. No instrumentation implemented or human results collected.
- Catalog14 activation ends planned structural progression studies. Focus on first-act comprehension, mastery, observation and experiential quality. No combat or reward changes beyond activating verified catalog14. Post-activation regression and browser deployment pending.

## Latest pass: Catalog 14 replay and opt-in playtest recorder

- Catalog14 activation regression 48418547951 passed, 196 tests. Production replay capture 48418617337 passed: Elementalist seed1 victory HP26, Guardian seed17 victory HP20, Sniper seed73 victory HP17, all twelve battles.
- 669d24f7f966065f604a60792a53193b79d8ef7c: fixed Catalog14 Guardian seed17 fixture from job 148713437184; 12dd0e9c56d48ec1946385dff3d324a39b771b69: replay suite now covers Catalog12/13/14, pending verification for new fixture.
- 765143d0a21be005f41fa9e07a289b6e7e96c742: playtest.mjs pure recorder, default off, in-memory only, 2500 observation cap, overflow count, copy isolation, export/clear. Board summaries include units, tile height/surface/walls, objective, modifiers, round/phase/outcome.
- 48fb77c187f2594eaa65778a9b8533cd4e939cb5: game integration, Expedition > Playtest recorder, start/stop/export JSON/clear confirmation. Records selections, previews, invalid target attempts, actions with board/event summaries, inspection, forecasts, undo, end phase, enemy steps, reset, encounter open, expedition outcomes, reward and route choices. No network or save dependency. Tab refresh/close loses unexported data. Known limitations: orientation changes, resumed enemy phase steps, practice outcomes and explicit abandon/start boundaries not fully captured; route context may reflect prior board/current stage. Preview cap may fill before entire act; add prioritization or measure actual session size. No human/device verification.
- 9ed889a0a5d14dc663203735f5678fbe4dc7f54d: five recorder unit tests. 202 baseline verified; latest 204 authored.
- 7b3a8e5719243e18a6b2f766809d5bdcccbfc9ae: cache tactical-18.
- No combat, progression, layout or save contract changes. Next focus recorder completeness, browser smoke test, encounter-specific mastery evidence, local observation analysis and first-act human tests.

## Latest pass: recorder coverage and local descriptive analysis

- Regression 48419572320 passed: 202 tests, including all three fixed expedition replays and initial recorder tests.
- c1e256e8df3e9da34f1aff164d834215d428590b: recorder overflow preferentially evicts old previews for non-preview events, retains 2500 cap, reports drops. analyzeRecording summarizes action/hero counts, terrain, shoves, switches, invalid attempts, undo, inspection, forecast, unused AP, same-phase terrain followed by allied attack, outcomes and reward choices. Descriptive only: counts include undone moves, sequential actions do not prove causality. Partial capture flagged.
- 615c32c13e78ea5bdeec1c6a92212c63faedfd83: session summary dialog, explicit orientation, expedition start/abandon, practice restoration, corrected expedition node and originating route/reward context. No persistent analytics or network. Still incomplete: practice outcomes, resumed enemy-phase observations, elapsed time, explicit input mode; repeated encounter-open can split resumed encounter segments. Not browser-tested.
- 79b4fbe96df9ef9cdfaf298ee70a1646e6153c3f: updated overflow regression and two analysis tests (sequence, phase/undo boundaries). 204 baseline verified; 209 authored.
- 5d835536b78a2365fe18f848b8793308554b7912: tactical-19 cache key.
- No production combat, save, layout or reward changes. Next prioritize browser smoke coverage, evidence-based mastery evaluation and formative human testing.

## Latest pass: tactical accomplishment evidence

- Regression 48420038604 passed, 204 tests.
- 4ea214abbbad0306edfce5cbb02c63cf07deda95: mastery.mjs optional encounter-local accomplishment tracker. Recognizes terrain-assisted allied attack (same-phase terrain restoration counterfactual, current positions/AP), environmental shove, reduced predicted damage, loss of adjacent Warden support, Oracle elevation equalization, intact objective victory. Deduplicated until encounter reset. Forecast is a conditional prediction, not realized protection; counterfactual holds positions fixed and does not reconstruct full alternative history. No claims of player intent. Existing generic mastery, unlocks and saved history unchanged.
- 769cf08c65e852bfcfb4251731963ccfae2861e7: game integration, combat feedback on player actions, Expedition > Tactical accomplishments, optional recorder event, reset on load and phase/undo boundaries. Objective recognition includes enemy-phase victory. Accomplishments are transient and not persisted. Not browser-tested; assess performance cost of extra forecasts and preview comparisons, particularly on mobile.
- 7a9fc54ecfba338b5927a4b0cc1b662fb80e7c97: five tests covering Oracle elevation, solo exclusion, allied bonus, intact objective, environmental event recognition. Authored 209, pending CI. Environmental test uses synthetic event evidence, not full actual shove replay; strengthen with committed simulation fixtures. Add direct defensive and formation tests, negative irrelevant terrain and phase boundaries.
- 4ea3bbc82ab5c8feb34bd71d872788bc8ba3f28a: tactical-20 cache.
- This is an initial evidence layer, not comprehensive encounter-specific mastery criteria. Map evidence to encounter contracts after verifying multiple approaches. No new progression rules, combat mechanics, layouts or saves.

## Latest pass: accomplishment integration fix and browser smoke tests

- Regression #131 (48420630071) failed: 208/209 passed, objective recognition failed with t.outcome is not a function. Prior update did not insert handler into returned tracker object; game enemy-phase path called missing handler. Critical runtime integration issue, not obsolete assertion. Last fully green baseline remains 204.
- fe4c6f9b25085dc1de1d23fff3fe622db77bd557: explicit outcome method inserted with guarded replacement; recognizes intact objective victory once. Forecast pair evaluated once per terrain action, skips further forecasts after protection earned, skips attack counterfactual after combination earned. No simulation changes.
- ca979cbacfc547efede8d68130b6b413a2854259: replace fabricated environmental event test with actual ledge shove; add Gate Watch raise tile30 forecast comparison, phase boundary negative, actual supporter kill in controlled Warden board. 212 verified in regression #136. Warden fixture repositions Ranger and sets support HP1 deliberately; not unmodified opening-board solution. Verify assumptions in logs.
- 4862c2f70319206432fb422ff269ed6223e672d8: browser-smoke.mjs Playwright Chromium, 1280x800 and 390x844, 2D startup, recorder start/summary/export/stop/clear, accomplishments dialog, end phase and uncaught exception checks.
- cabf9b2ea0e4450b87930491087c3a23c3d80a50: tactical-browser-smoke.yml installs Playwright/Chromium and serves repository locally. Pending verification. Headless viewport checks are not touch/physical mobile/AR validation; actual export via download event. Workflow only triggered by its own file and smoke script, consider including production module changes after first successful run.
- Cache bumped tactical-21. Existing catalog14, combat rules, progression, layouts, save and mastery unlock contracts unchanged. No human results yet.

## Latest pass: verified browser baseline and encounter-specific accomplishment presentation

- Regression #136 (48421313418) passed all 212 tests. Browser smoke #1 (48421215592) passed; logs explicitly confirm 1280x800 and 390x844. Recorder workflow/export and enemy-phase processing passed in headless Chromium 2D. No physical device, touch or AR validation.
- b01558dc01a30ecaddec3d9cb88694c305006251: encounterAccomplishments maps optional focus categories to ten first-act boards plus Oracle/Titan. Retains all observed evidence, including alternatives outside focus; no mastery gates.
- 49ef897bca2000f759823763eafc1fe6732ed8bb: observed accomplishments and optional remaining opportunities separated in dialog; completion summary count and enemy-phase accomplishment feedback. Transient only. Not a scoring system.
- d7f0d1626341815c449f5751fdc296bdc99a0c6f: two new tests covering valid focus mappings and preservation of alternative evidence. 214 verified in regression #141.
- 0b621d14598a96cf6c71c1e632a4edb80009dabd: browser smoke workflow now triggers on production modules, entrypoint, stylesheet and shared AR/vendor dependencies.
- Cache tactical-22. No catalog14, combat, layout, save or unlock changes. Next prioritize actual playable first-act observation; browser smoke remains limited to 2D mouse-style input. Existing generic mastery unchanged.

## Latest pass: browser-driven expedition loop and playtester guide

- Regression #141 (48421939930) and browser smoke #3 (48421939838) both passed after tactical-22. Verified baseline 214.
- 1f09ad2a626d3c047a49d536112f62510676cc04: browser-smoke.mjs extended with two actual Catalog14 seed17 Guardian encounters through UI, mouse and emulated touch. Seed initial legitimate checkpoint in localStorage, resume via expedition menu; no simulation calls for gameplay. Replay Ridge and Escort, choose closeaim/aegis, route escort/spillway, verify HP/round/offers/history/validExpedition after transitions, check touch preview/cancel do not mutate checkpoint, export and assert exact action count, outcomes and reward/route choices, reload/resume stage2. Pending workflow verification. This tests resume from initial fixture rather than fresh expedition creation. Existing smoke tests retained.
- PLAYTEST-GUIDE.md added: short participant-facing guide, voluntary recording, play Act I uncoached, neutral debrief questions, export before refresh. Separate from facilitator protocol. No real participants tested.
- No production code, combat, progression, layouts, saves or cache changes. Next verify browser workflow and fix integration failures, then close remaining recorder gaps or prioritize formative sessions. Browser emulation is not real device/AR testing.

## Latest pass: browser expedition validation and recorder lifecycle

- Regression #143 (48427393167) passed 214 tests; browser smoke #5 (48427393079) passed. Logs explicitly show SMOKE PASS 1280x800, SMOKE PASS 390x844, EXPEDITION PASS mouse and EXPEDITION PASS touch. Two actual encounters, Close Aim/Aegis selection, route transitions, touchscreen cancel/confirm, export and reload verified from seeded legitimate checkpoint.
- 612b4a5465f189ab635b046745921d0fd8036d90: recorder context includes attempt serial and view; practice outcome recognition with board-reference deduplication, resumed enemy steps within active tab, confirmation requests and cancel observations. Startup recovery before opt-in is not captured; refresh still loses recording.
- cbfa276e305e447f41296067bbfd82d621e3cb63: relative elapsedMs per event excludes stopped intervals; no absolute timestamps. Expedition encounter summaries merge same seed/stage across loaded segments; reset/expedition-start boundaries prevent inappropriate grouping. Correct Bulwark action name. Timing includes menus and idle time; not direct thinking-time measurement.
- aa58d3d8558b3b51e229347809baaf7c99722bbd: two unit tests, elapsed timing and resumed expedition grouping. 216 verified in regression #149.
- 671c780f6a0f6c90458eeac0520f6274a28b3d6d: tactical-23 cache.
- No combat, reward, layout or save rule changes. Next verify regression and browser loop after recorder changes; prioritize first-act formative sessions and concrete UX fixes. Physical touch/AR and human playtesting outstanding.

## Latest pass: first-act onboarding and expedition decision hierarchy

- Regression #149 (48430515957) and browser #9 (48430516139) passed after recorder lifecycle changes. Verified baseline 216.
- c5de389794a1f3bc76960989316ccc8f50b1cc9e: initial expedition Start choice appears before tools; optional concise expedition rules, training lessons link; active runs display act/battle instead of technical seed, squad build collapsed by default, supporting tools grouped after current decisions. Existing route details remain collapsed. Tactical brief uses "Tactical opportunity" rather than "Mastery opportunity" to avoid implying new unlock gates. First-act boss reward shows actual four-battle recap and rounds, chosen upgrades carry forward. No mandatory onboarding dialog or prescribed solution.
- 8142075777ecfcc1bd0d721d49e8b37d0f0540d7: compact subordinate tool group, expandable help/build styling, act recap styling. 3c013daa62d0c67d308d21e8c25cefb0c797d02c: tactical-24 cache.
- Existing browser tests use unchanged buttons/data attributes, but latest hierarchy and nested details require verification. No new tests yet. Need check mobile scrolling, discoverability of recorder, and legacy catalog help accuracy (generic act/boss language currently assumes modern expedition). Seed remains available in recording/checkpoint, not primary UI heading. No production simulation, progression, layouts or save changes. No human findings.
- Next verify both workflows, fix any regressions, prioritize concrete playtest feedback. Avoid speculative feature additions.

## Latest pass: first-act playtest candidate and onboarding regression

- Tactical-24 entrypoint commit 3c013daa62d0c67d308d21e8c25cefb0c797d02c: regression #153 (48433291756) passed 216 tests; browser #14 (48433292036) passed. Logs confirm SMOKE PASS 1280x800, SMOKE PASS 390x844, EXPEDITION PASS mouse, EXPEDITION PASS touch. Establish this exact revision as preliminary first-act playtest candidate, not a claim of human validation. Source: https://github.com/mippi-the-dork/webxr/tree/3c013daa62d0c67d308d21e8c25cefb0c797d02c/tactical-gym
- 43321c41ceb0caea1e24ab1d163c91c14969ebe6: catalog-aware optional expedition help, includes legacy health persistence vs modern recovery/reassembly and accurate act structure. No rules changes.
- 6e914c271fb821580b34e911811ec4809c9ef6e8: browser assertions for initial Start before supporting tools, collapsed help and build, catalog14 recovery text, current Act/Battle heading, resume before tools; fresh unseeded expedition creation at desktop/mobile viewports with actual UI, valid default catalog checkpoint. Existing smoke and two-battle mouse/touch replay retained. Pending verification.
- Tactical-25 cache updated. Latest candidate follow-up pending CI; previous verified tactical-24 remains reference revision. No new simulation tests, baseline 216. No combat, rewards, progression, save or layout changes. No human playtesting.
- Stop speculative system expansion. Verify current candidate and recruit 5–8 formative participants, using PLAYTEST-GUIDE.md and PLAYTEST-PROTOCOL.md. Record exact observed friction, not inferred player motives. Prioritize technical blockers and recurring comprehension issues. Physical mobile/AR remains separate validation.

## Latest pass: reference-palette art, UI and onboarding refinement

- User explicitly approved teal/cream/coral reference palette (#0A6F73, #55A6A2, #FFF1E6, #FF8A72, #D95D59), including the 3D world; preserve tactical readability. This supersedes the earlier slate/brass art direction. Tactical-25 regression #157 (48434313249) and browser #17 (48434313197) passed before these changes.
- 1675dcb1c1bfe87cb700080c2930bcacdaed5c92: miniature silhouette/texture refinements; 31b30cccf1e51d2e451a256f5bdb18fa7c4cabbb: initial slate visual pass, superseded by reference palette.
- ceed9291028755780e427c27f2c418c10945abb2: action target data attributes for semantic icon colors, contextual empty-state instructions, explicit phase/AP labels, Learn the basics choice in fresh expedition menu, tactical brief win-condition hierarchy, revised lighting/board base.
- b841007596fa0541ece5a5d44caff231c7b114c7: reference palette terrain/miniature art (teal-green grass, pale stone heights, terracotta mud, deep teal water, class color distinctions); 412e45b1912a6aa06cc3f41a502105a26bb252ce: 3D frame and lighting/faction accent match.
- f12f8c369df0a39d11a930bf75144ee0c49996f4: replaces slate pass with teal HUD/background, cream menus, coral primary actions, light-surface reward contrast and rarity accents, matched 2D terrain colors and distinct target border patterns. Existing layout selectors retained. Need actual browser screenshots and contrast/overflow inspection; CSS has older cascading overrides and may need further cleanup.
- 181f71acdb3ed67335974d248868aa073cad82a1: Tactical-26 cache/theme-color. All latest art/UI changes pending regression/browser verification. No combat or progression rules changed. Next inspect screenshots at desktop/mobile portrait/landscape (2D and 3D), verify all workflows, refine visual/UX flaws and onboarding in a second pass. No human results yet.

## Latest pass: primary combat decision controls

- User screenshot feedback: hero cards and action buttons blend into teal background. Explicitly requested light cream backgrounds with adjusted text/icons.
- 43d91ac2c72472ad06e4dc4edd55be9b1672a00a: cream squad/ability/Threats buttons, dark teal text, darker semantic icon colors, peach hover, coral selected outline, muted teal unavailable state; retained teal framing and coral phase/confirmation buttons. Board tactical highlights unchanged. Responsive icon sizes.
- 05fedc0963992d732ca7b2628cbb0c250341ce35: explicit numeric ability AP costs, health severity data attribute. 8ea2bb9057931deeb2e7862bf7cd3b07b0f2371e: wounded and critical health bar colors. No combat/progression changes.
- Tactical-27 cache. Latest UI changes pending regression/browser checks and screenshot review. Next validate contrast, responsive layout and states, then continue focused visual/onboarding pass based on user feedback.

## Continuity checkpoint: Tactical-27 validation

- Production commit 32d21b813ce659bc2281caa5a389e6926eaa3f67; prior handoff commit 988626609e298979a66947cc83f9a64d48f6d235. Regression #170 and #171 passed; #171 job 148800523089 explicitly reports 216 tests, 216 passed, 0 failed. Browser smoke #31 (48443342269, job 148800490664) passed: 1280x800 and 390x844 smoke, mouse and emulated touch expedition replays, fresh expedition creation at both viewport sizes. Tactical-26 regression and browser workflows also passed. These supersede pending validation notes above.
- Tactical-27 is the current automated playtest candidate. No captured visual review, physical mobile/AR verification or human playtesting has been established by these checks.
- Immediate next pass: inspect actual rendered desktop and mobile portrait/landscape 2D/3D views, check cream control contrast, AP/HP and selected/disabled states, spacing/overflow, then refine composition, character silhouettes, reward presentation and onboarding where warranted. Preserve combat, progression, encounter and save contracts. Prioritize first-act formative testing over speculative system additions. Keep this handoff current.

## Next work, in order

1. Tactical-27 automated regression and browser smoke are green. Perform visual/responsive validation and targeted UX refinement as described in the continuity checkpoint; no speculative feature expansion.
2. Close remaining recorder coverage gaps (practice outcomes, resumed phase, timing and input context if needed), address resumed segment grouping, verify bounded capture and export. Prioritize actual first-act playtesting over speculative metrics.
3. Refine initial tactical accomplishment evidence: validate real environmental impacts, Warden support loss, forecast comparison, irrelevant terrain and boundaries; map to encounter-specific objectives without requiring a prescribed solution. Preserve existing mastery unlocks and save contracts.
4. Preserve full-expedition successful traces as permanent regression fixtures; develop encounter-specific mastery criteria and genuinely distinct strategies when evidence warrants.
5. Improve reward synergy transparency, route choice information and specialization identity. No new categories until existing ones validated.
6. First-act vertical slice: coherent learning sequence, mastery opportunities, pacing, clarity, feedback. Keep twelve-battle campaign intact.
7. Human playtesting: 5-8 formative participants, tactical veterans and newcomers, Act I without coaching. Observe voluntary terrain use, cross-hero combinations, comprehension of attacks/failures, strategic reward reasoning, desire to continue. Browser, touch, physical AR, animation/audio and accessibility testing remain outstanding.
8. Update this handoff after each meaningful pass. Provide latest file link and report any blockers.

## Known limitations and risks

- Initial and expanded opportunity audits and initial variant workflow verified. Revised variant workflow with passive comparison and replay verification passed. Fixed replay regression tests and three-action sequence study passed. Contextual general-upgrade tests passed; nine interaction tests passed; four reward context tests passed; three replacement-selector tests passed. Combat comparison successful for 30 retrieved pairs; full replay test passed; catalog13 opt-in tests passed; default activation validated (192/192); latest UI regression and pacing study passed; new comparison and replay capture pending. Counts may include equivalent actions; one-action defensive forecast, Manhattan courier progress and two-action attack combinations are limited proxies. Neither opening counts nor planner wins establish encounter quality.
- Oracle and Gate Watch remain balance investigation priorities; no production nerfs authorized by this assessment.
- Automated forecasts may reveal too much information; assess optional usage with humans.
- Visual presentation and audio quality have not been independently validated on real devices.
- Catalog12 and catalog13 full replay fixtures both validated.
- Potential healing exploitation (Rune/Uplift repeatedly), shielded solo Geomancer stalls and save-ledger validation deserve targeted investigation, not unapproved tuning.
- Browser caching: index currently uses tactical-27 cache query; inspect imports/caching when debugging stale behavior.
- Do not confuse authored guidance or design contracts with verified experiential outcomes.

## Tectonic Tactics: presentation roadmap, first implementation

- Player-facing rename approved: Tectonic Tactics. Retain webxr repository, tactical-gym directory, URL, existing storage keys, workflow names and simulation contracts. Cache tactical-28.
- First pass adds title screen with existing cover art (static, not yet live diorama), expedition/continue, training, quick battle, journal and settings; consolidates secondary HUD controls into game menu. Adds visual AP pips, turn announcement, outcome stats and reward hierarchy. Existing selectors retained for browser tests, adapted to dismiss title screen through Quick battle. No mechanics, rewards, layouts or save contract changes.
- Pending CI and actual screenshot review. Remaining roadmap: direct title-flow browser coverage, responsive HUD/inspection, full reward and route map treatment, feedback/audio/music, character and world polish, onboarding/accessibility and physical AR/human tests. Do not claim these complete.

## Tactical-29: title and squad command refinement

- Tactical-28 regression and Pages deployment passed; browser #48457095061 failed before tests due to Ubuntu 26.04 missing font packages. Pin browser runner to Ubuntu 24.04; preserve full smoke assertions. Add screenshot artifact and title-flow coverage at 1280x800, 390x844, 844x390, including 2D fallback and 3D when available.
- Refine wordmark; live orbiting title background on wide desktop when WebGL available (static cover on mobile/fallback, reduced-motion honored). Title modal blocks combat, continue directly resumes active battle, quick battle leaves expedition for saved practice. Keep repository/path/save keys unchanged.
- Larger existing portraits, selected hero role/AP strip, stable minimum instruction space and actionable explanations for unavailable abilities without committing actions. Unavailable actions are aria-disabled but inspectable during player turn; existing gameplay guards retained. No simulation/progression changes.
- Pending CI and screenshot inspection; remaining presentation roadmap unchanged. Cache tactical-29.

## Tactical-30: visual expedition and reward presentation

- Tactical-29 regression, browser (48458901246) and deployment passed; desktop, portrait, landscape title flow plus existing replay coverage green. Latest screenshots not independently reviewed.
- Added shared SVG symbols, objective icon, grouped expedition progress, hero portraits and health bars with automatic recovery preview, reward emblems and detail icons, route medallions, trophy/result stat icons and survivor cards. Future uncertain routes shown as uncharted rather than hypothetical deterministic offers. Current choices remain generated by routeOptions and rewardOptions; no progression changes. Existing reward detail and test selectors preserved.
- Reward/route browser screenshot captures and visual structure assertions added. Tactical-30 cache. Pending CI and rendered screenshot review. Remaining work: encounter introductions, unique per-upgrade artwork, more polished route composition, audio/animation and accessibility/device checks.

## Tactical-31: game feel and visual feedback

- Tactical-30 regression, browser (48471873231) and Pages deployment passed. Existing screenshots not independently inspected.
- Add nonblocking encounter introductions for opening-round expedition battles, AP spend/refill animations, class-dependent idle breathing, selection ring pulse, acting enemy outline/ring, terrain impact symbols and particles, reward acquisition acknowledgement and sounds. More specific reward glyph mapping (fallback by hero), nine additional SVG symbols. Reduced motion respected. No action timing or simulation changes.
- Optional original synthesized ambient melody, default off; independent settings and storage key from effects. Audio remains dependent on browser gesture unlock and physical listening review. Music is a simple first arrangement, not full adaptive soundtrack. Added browser assertions for encounter intro and reward acknowledgement; cache tactical-31. Pending CI and visual/audio/device review.

## Tactical-32: startup resilience

- Tactical-31 regression and browser workflows passed (48472438638 and 48472438701). Reported blank battlefield root cause remains unconfirmed without console evidence or reproduction. Guard optional encounter intro and result decoration nodes; preserve core UI update when those nodes are absent. Cache tactical-32.
- Add cold-load test with optional presentation nodes removed, assert squad/actions/2D tiles and expedition start; strengthen title-flow checks. Pending CI. No simulation, save or progression changes.


## Hex conversion: active branch policy and foundation

- User approved hexes based on paper prototypes and explicitly requested main as the hex development branch, with square-grid-reference frozen for parity review. No other players or testers currently; no need for parallel square development. Preserve unrelated WebXR projects.
- Frozen source: f1f6e0faf82af86242347d61be4024ae04944d22 (Tactical-32, Tectonic Tactics). New canonical migration plan: HEX-MIGRATION.md. It supersedes older next-work and recruitment guidance while conversion is underway.
- Added hex.mjs geometry and provisional elevation rule helpers plus hex.test.mjs. Foundation only; live simulation/rendering and old saves are still square until integrated. Tests authored; CI pending. Do not claim hex gameplay or parity yet.
- Next: integrate board topology, movement and damage, directional combat, exact hex occlusion, new save identity, then 2D/3D presentation and encounter reconstruction. Use parity ledger for every replacement, redesign or intentional retirement.


## Hex simulation rules pass

- Added hex-battlefield.mjs and hex-battlefield.test.mjs: indexed arbitrary footprints, weighted movement, damaging terminal drops, separate safe/terminal path bookkeeping, six-way frontal/rear tests, exact closed hex footprint ray clipping with elevation/walls, shove landing classification and independent geometry serialization. Eight tests authored, CI pending. No live combat mutation, damage events, undo, AI, renderer or save namespace integration yet.
- Decisions: retain mud cost and Reposition climb allowance; provisional uphill shove treated as collision; closed-edge occlusion blocks if either touched solid column blocks the ray. Movement selects cheapest destination route, safe wins equal-cost ties; route choice and AI risk need review. Existing square simulation remains the live entrypoint during incremental migration; reference branch untouched. Next integrate these rules into actual action resolution, saves and rendering; do not call this a playable hex build.

- First rules regression 48480478016: 229 passed, 1 failed. Cliff fixture accidentally provided a safe alternate diagonal route via [0,1]; moved safe neighbor to [-1,1] to isolate terminal descent. No rule changes or relaxed assertions. Retest pending.


## Hex action execution pass

- Corrected cliff fixture regression 48480649592 passed. Added hex-combat.mjs, a serializable hex combat engine using the reference action/modifier definitions, geometry helpers, action validation, AP consumption, movement/fall damage, full movement undo snapshot, core and advanced attack/terrain resolution, guard/heal/refund, six-way facing, outcome checks, cloned previews, provisional deterministic enemy turns, practice fixture and isolated checkpoint key. Eight new tests authored; CI pending.
- This engine is not yet the live entrypoint. Existing square code remains temporarily on main until presentation and expedition integration. Specialized enemy tactics, full save validation, objective/campaign integration, feature parity and balancing remain unverified. Initial AI avoids damaging routes; Leap retains no fall damage, terrain manipulation carries occupants, Terraform affects six neighbors. Existing square ability definitions adapted in hex engine; consolidate/remove duplicate implementation after live migration.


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


## Hex-43: stone visual identity

- Verified Hex-42 final main correction bb3fa45: regression 48713026270, browser 48713026379 and Pages 48713024465 passed; encounter audit 48712899523 passed on Hex-42 UI commit. Only main remains.
- Add presentation-only deterministic SVG stone artwork: six silhouettes, hero materials, twelve mechanic-family engravings, rarity pips, job/ability emblems, curse fracture and stable per-stone markings. Reuse in Compendium, Squad Loadout, Build Lab, starting specialization and reward cards. Add catalog-wide uniqueness/determinism tests and representative family tests. No changes to combat, saves or stone effects. CI and direct visual review pending. Next: reward presentation.


## Hex-44: collectible reward presentation

- Hex-43 regression and Pages passed; browser in progress and encounter audit queued at start. Add dedicated reward deck with large stone art, rarity/type, hero portrait, actual build deltas, set progress and explicit claim affordance. Recovery/skip are secondary alternatives; shared transition HP is displayed once, additional recovery compared against skip. Commit selection immediately through existing chooseReward/persistExpedition before one-shot acquisition banner; reduced-motion respected. No changes to reward eligibility, combat, balance, or save schema. Add pure presentation parity test across campaign lengths and mobile seeded reward claim browser test with screenshot. CI pending. Next: field camp visual identity.


## Hex-45: field camp locations

- Hex-44 regression, browser, encounter audit and Pages passed. Group legal camp choices by location with authored SVG vignettes, recipient portraits, HP previews, salvage deltas, input/output stone art, set and build comparisons, distinct activity labels and a one-shot receipt. Leave remains separate. All transactions use campPreview/chooseCamp; no camp rules, balance or persistence changes. Add pure transaction parity tests and mobile rescue browser fixture with screenshot. Direct visual review and CI pending. Next: start screen and navigation.


## Hex-46: title screen and expedition setup

- Hex-45 regression/browser/encounter audit/Pages all passed. Redesign title with cover artwork, primary resume/new hierarchy, icon-based secondary navigation, phase/act/battle and squad health preview using current battle HP, completed-battle progress. New expedition setup uses selectable length cards and optional hero-grouped starting specialization, with explicit launch and unchanged replacement confirmation. No changes to save schema or combat rules. Browser screenshots across three viewport sizes and resume/length checks added, pure preview test added. CI and direct visual review pending. Next: combat HUD.


## Hex-47: combat HUD and ability organization

- Hex-46 regression, audit and Pages passed; browser failed after successful desktop/mobile gameplay checks because numeric CSS attribute selectors were unquoted. Correct selectors in this pass. Categorize actual abilities into movement/attack/terrain/support groups, provide hover/focus/selected contextual details (cost/range/base damage/legal target count or unavailable reason), separate standard and reserve AP pips, compact facing controls and responsive scrollable ability tray, distinguish fallen/spent roster entries and include healing/status in combat feedback. No action or save changes. Added pure presentation tests and HUD screenshot/browser assertions. CI and direct visual review pending. Enemy forecast not exposed in this pass; inspection only, no invented intentions. Next: Journal/progression.


## Hex-48: journal and long-term progression

- Hex-47 regression/audit/Pages passed; browser failed on hover due to ability-detail resizing and moving action buttons. Fix with fixed-height contextual pane at all viewport sizes, retain hover check. Journal hub now has five destinations with progress, hero-specific collection tabs and filters, separate set book with discovered vs activated distinctions, accomplishment emblems, searchable mastery ranks and visual successful build records. Undiscovered stone information remains inspectable as before. Pure presentation and mobile journal tests added. No profile/save/combat changes. CI and direct screenshot review pending. Next: onboarding.


## Hex-49: guided onboarding

- Hex-48 regression/audit/Pages passed. Browser desktop and portrait passed including HUD hover; landscape failed pan test at center of board, likely HUD interception. Change test to find a real unobstructed battlefield drag start/end, retain camera movement assertion. Add optional first-time Learn to play entry, three guided existing lessons, contextual hero/action/target highlighting, hide/show guidance, local lesson completion tracking separate from expedition profile, visual training path. No combat changes or mandatory tutorial gate. Guidance uses actual legal targets; existing 3D legal target overlays retained. Add pure hint tests and browser guide interaction check. CI and direct visual review pending. Next: responsive/accessibility audit and close outstanding browser failures.

- Hex-49 initial regression 312/313: tutorial used scalar preview damage as an array and assumed a returned state. Corrected to damageDetails and cloned committed move simulation; rerun pending.


## Hex-50: responsive and accessibility stabilization

- Corrected Hex-49 main a19ee68 passed all four workflows: regression 48720130586, browser 48720130562, encounter audit 48720130568, Pages 48720128955. Browser screenshot artifact 16490236530. This closes earlier Hex-46/47/48 browser failures on the corrected cumulative build.
- Add named dialog, reset scroll and focus heading on in-place navigation, restore keyed combat focus after rerenders, fix title Settings back navigation, stronger focus indicators and touch target floors, improve rarity contrast and narrow mobile layouts, reduced-motion CSS. Add cross-screen overflow/navigation/keyboard browser checks at 320x568, 390x844, 844x390, 1280x800. No combat or save changes. CI pending; direct screenshot review remains outstanding. Next: verify all workflows, address any audit failures, then evaluate tutorial expansion and combat design priorities before adding features.


## Hex-51: screenshot-driven QA polish

- Hex-50 all four workflows passed: regression 48720740937, browser 48720740904, encounter audit 48720740928, Pages 48720739695. Directly inspected Hex-49 screenshot artifact 16490236530 (18 captures, contact sheet covering 12). Found dark legacy header backgrounds behind dark reward/camp text, expedition overview consuming the initial mobile viewport before choices, and clipped/scrolling portrait End Turn. Corrected local header styling, collapsed squad/journey overview during reward/route choices (expand on demand), compacted portrait HUD and removed inherited action-panel height cap. Added reward/camp contrast background and initial choice visibility checks. No combat/save changes. Latest screenshot verification and CI pending. Next: expanded combat lessons.


## Hex-52: collection and specialization browsing

- Hex-51 all four workflows passed. User screenshots showed unreadable journey labels, long scrolling catalog and starting job list, tiny secondary text. Add scrollable collection grid with persistent adjacent inspector (stacked on mobile), accessible filters and top Journal back navigation, differentiated discovery treatments, journey text contrast, larger expedition counts, hero-tabbed six-at-a-time Job Stone inspection with explicit confirmation and actual description/set/prerequisite relationships. No rule or save changes. Browser audit now verifies inspection does not commit until confirmed. CI and visual review pending. Next: settings, route identity, accomplishments and empty states (Hex-53), then expanded lessons (Hex-54).


## Hex-53: settings and progression presentation

- Hex-52 regression, encounter audit and Pages passed; browser still running at start. Replace audio menu buttons with native checkbox switches and independent real master-gain sliders persisted in new preference keys; preserve original default gain and enable keys. Add objective-specific route emblems, compact accomplishment cards, aligned mastery ranks, successful-build empty state, loadout stat cards and actual ability descriptions. Expand stone silhouettes and eight job-specific engravings. Added audio preference regression and browser control checks. No combat or expedition save changes. CI and direct screenshot review pending. Next: expanded interactive lessons (Hex-54).


## Hex-54: expanded training curriculum

- Hex-53 all four workflows passed. Expand three lessons to ten with reserve AP, rear attacks, Guard, earthworks, extraction, Lunge and Flare cooperation. Use existing combat state and objectives; add contextual guidance and chapter grouping. Tests exercise actual combat mechanics; reserve and guard tests verify the mechanic, not full victory paths. CI pending. Next: validate lesson solvability and guidance, then enemy telegraphing. No expedition or combat rule changes.


## Hex-55: enemy intelligence and conditional threat preview

- Hex-54 all four workflows passed. Restore optional threat preview using existing deterministic forecast on cloned combat state, enrich forecast steps with actual action targets and HP/position deltas, expose enemy class behavior and counterplay, per-enemy predicted action sequence, damage markers in 2D/3D and summary. No AI policy, combat balance or save changes. Prediction assumes immediate End Turn; never promises future behavior after player changes state. Added purity/parity and browser interaction checks. CI pending. Reserve/Guard full victory paths still need verification. Next: encounter variety and tactical identity.


## Hex-56: encounter identity and variety diagnostic

- Hex-55 all four workflows passed. Static expansion catalog audit: 80 layouts, 35 combat, 45 alternative objectives; 25 use Bulwark/Marksman with or without second Bulwark; 39 radius 3, 41 radius 4. Legacy strategy/opportunity audits import square simulation. Add hex-native structural catalog and bounded opening terrain/attack opportunity probe, objective-filterable practice cards with grounded terrain/enemy tags, and route identity derived from actual objective rather than string matching. No layouts or balance changed pending diagnostic results; no claim of optimal strategy or human difficulty. Regression/CI pending. Run `node tactical-gym/tools/audit-hex-encounter-identity.mjs` for full JSON. Next: verify audit, select targeted encounter revisions and stone balance work.


## Hex-57: stone diversity diagnostics and sandbox presets

- Hex-56 all four workflows passed. Add stone-by-stone prerequisite-aware action/capacity audit, legal presets for six existing sets, and live base-stat/ability comparison in Build Lab. Presets replace sandbox draft only, preserve chosen encounter, reset manual capacity overrides. Conditional effects are not rated by the static signature. Full catalog opening/stone diagnostics not yet executed; no numeric balance or layout changes. Run `node tactical-gym/tools/audit-hex-stone-diversity.mjs` for JSON. CI pending. Next: run diagnostics, then expedition pacing and difficulty.


## Hex-58: expedition pacing contracts and diagnostic execution

- Hex-57 regression, browser and encounter workflows passed; Pages not separately confirmed. Added dedicated design diagnostic workflow executing full encounter/stone audits and 24 synthetic route/reward pacing traces across 12/24/36 battles, four seeds, two reward policies. Synthetic wins intentionally do not measure combat difficulty. New expeditions use objective-derived eligibility for missing Geomancer and insufficient dominion squad; existing runs preserve prior routing. Fixed missing encounter metadata for objective-based training lessons. No balance values changed. Local container has no GitHub network; reports are generated in CI, not yet verified at commit. Next: retrieve design reports and legitimate expedition replay results before tuning difficulty; then game feel.


## Hex-59: build-aware reward selection

- Hex-58 all six workflows passed. Diagnostics: 157 stones, 38 ability unlocks, 52 stat changes, 62 conditional-only; 30/100 encounters with opening offensive terrain setup; one completed set across 12 upgrade-focused synthetic runs. New expeditions opt into one deterministic same-hero reward substitution favoring partially completed sets, with completion prioritized, existing job/AP slots preserved and eligibility/rarity gates enforced. Classic new-run settlement uses the exposed offer contract; legacy saves retain frozen selection. Added paired synthetic baseline/build-aware comparisons with dedicated specialization policy (72 runs). No combat or reward-count changes. CI pending; inspect paired results before further tuning. Merchant weighting deferred.


## Hex-60: targeted encounter differentiation

- Hex-59 regression, design diagnostics, encounter audit and Pages passed; browser and expedition audit still running at start. Paired specialization simulations increased completed sets from 3 to 27. Revise Old Sluice (Saboteur), Broken Archway (Mender), Crosswind Pass (Pikeman), with modest allied approach elevation and updated briefs. Preserve enemy count, total HP, objectives, board size, original layouts and existing expedition layout version. New expeditions opt into layout version 2; practice uses latest. Add paired bounded opening and combat replay diagnostic to design workflow. No combat rules or stone changes. CI pending; verify results before expanding revisions. Next: game feel, subject to validation.


## Hex-61: combat feedback timing and impact hierarchy

- Hex-60 regression, browser, design, encounter audit and Pages passed; expedition audit still running. All six paired revised/original layouts won in bounded replay. Old Sluice setups 0→3, HP 23→20; Archway HP 20→21; Crosswind HP 27→17 (monitor attrition). Opening opportunities now 31/100. Add presentation-only timing profiles, eased movement, melee anticipation/recovery, projectile timing, stronger fall/collision markers, distinct shove/collision/landing/defeat audio, synchronized damage labels and action locks. Reduced-motion path retained. No combat rules changed. Direct visual/audio review pending; tests cover committed fall and timing. Next: AR integration readiness and visual review.

- Hex-61 initial regression detected signed negative zero at the lunge start boundary. Normalize exact endpoints to zero; preserve the original strict regression assertion. Corrective CI pending.


## Hex-62: battlefield readability and rendering polish (AR deferred)

- User explicitly deferred AR integration until separate holistic AR project is ready. No new AR implementation or shared AR changes. Hex-61 corrective build passed all five workflows. Add deterministic screen-space unit-label collision resolution with selected/player priority, compact name/HP labels, small-screen treatment, impact and terrain rings in 3D, 24 Hz idle pulse cap and coarse-pointer pixel ratio cap 1.5. Keep active movement/preview rendering full-rate, existing 2D fallback and reduced-motion behavior. Added placement/pulse unit tests and real browser overlap assertion. No measured FPS gain yet; CI and direct visual review pending. Next: further screenshot-driven polish, complete training playthrough, expedition balance and release readiness. AR remains deferred until user signals shared solution ready.


## Hex-63: attack VFX and audio identity (user-requested focused pass)

- Hex-62 all five workflows passed. User requested several combat presentation passes before wider visual polish. Add shared action effect families, directional arrow/stone projectiles, volley trajectories to committed targets, melee arcs, bounded impact/debris particles, terrain/healing/support cues, flat SVG attack lines/arcs/rings and differentiated layered synthesized audio. No changes to combat, AI, rewards or AR. Reduced-motion preserves static cues; particle cap 7 sites × 8 particles. Tests cover effect profiles, audio keys and target deduplication; CI pending. Follow-up: lethal displacement/body animation and stronger character-specific anticipation/recovery; then visual/audio QA.


## Hex-64: committed character reactions and defeat animation

- Hex-63 regression and Pages passed; browser/design/encounter audit pending at start. Add actual defeated unit snapshot, temporary non-interactive 3D miniature retained through lethal displacement and collapse, flat equivalent portrait departure, living hit recoil and actor-specific casting/archery posture. No simulation changes. Reduced-motion skips added body motion. Tests cover actual lethal shove positions and reaction endpoints. CI and direct audiovisual verification pending. Next: audio layering / focused attack QA; AR deferred.


## Hex-65: layered attack audio

- Add bow tension, multi-target impacts, earth rumble, shield clang and aftershock debris layers, scheduled from committed action/impact cues. Preserve volume, mute and active-source cap. No external assets or combat changes. CI and direct listening pending. User requested focused combat presentation passes; next review actual visual/audio behavior, then return to broader polish and onboarding. AR remains deferred.


## Hex-66: weapon articulation and attack trails

- Hex-65 all five workflows passed. Add local equipment pivot groups to procedural miniatures (swords/shields/bows/staves and selected enemy weapons), distinct anticipation/impact/recovery pose functions and dynamic projectile trails. No skeleton or external asset requirement. Equipment groups retain original neutral geometry; simulation facing remains unchanged. Automated pose tests added; actual visual review and CI pending. Next: terrain VFX and focused combat QA. AR deferred.


## Hex-67: environmental VFX expansion

- Added bounded committed terrain fragments, expanding shockwaves, rising magical fragments for healing/guard/rune/flare/warp, and flat-view equivalents. Effects use actual affected positions, not speculative targets; limit seven sites with six fragments each. No mechanics or AR changes. Tests cover direction, deduplication and effect bounds. CI and direct screenshot/audio review pending. Next: impact emphasis and QA.


## Hex-68: selective impact emphasis

- Hex-67 cumulative build passed all five workflows. Add committed impact tier (ordinary, significant, exceptional), 45/85 ms cosmetic 3D hit-stop for significant/exceptional events, synchronized action lock, tiered damage labels, exceptional captions and stronger ring emphasis. Ordinary hits retain timing; reduced-motion skips pauses. No camera shake, no simulation changes. Flat view receives tier labels but not timeline pause. CI pending. Next: audio variation/mix then actual combat presentation QA.


## Hex-69: audio variation and mixing

- Add bounded deterministic per-play pitch/gain variation for combat cues (not UI), local attenuation of simultaneous audio layers, optional Web Audio compressor with fallback, preserve mute/volume and 16-source cap. No combat RNG or rules affected. Tests cover variation bounds and mixing. CI and direct listening outstanding. Next: focused actual combat presentation QA with real screenshots and additional motion assertions. AR remains deferred.


## Hex-70: screenshot-driven battlefield visual polish

- Hex-69 all five workflows passed. Reviewed actual CI artifact 16555127537, desktop/portrait/landscape 3D, flat, preview and training. Board is obscured by center HUD, selection washes out miniature colors, targeting rings low contrast, terrain hues too similar. Add adaptive camera framing based on bottom action panel, more compact stable details pane, shared earthy five-height terrain palette, stronger surface texture, unlit thicker target rings, selected base rim and reduced emissive wash. Existing AR deferred; no gameplay changes. Tests cover palette and framing; browser CI and new screenshots pending. Comprehensive attack-specific QA remains outstanding.


## Hex-71: miniature silhouette and equipment polish

- Hex-70 all five workflows passed. Refine hero and enemy miniature silhouettes with faceted helmets/hoods, rounded armor shoulders, larger sword and bow, clearer staff crystal, painted shield heraldry, contrasting cloaks and sparse equipment accents. Add dark miniature plinth rim; keep team base and selected ring. Preserve existing weapon articulation, broaden sword pivot to include new tip/highlight. Browser asserts hero weapon groups and captures actual miniature screenshots across existing viewports. Procedural models remain; no mechanics, AR or balance changes. Direct review and CI pending. Next: terrain geometry/cliff/wall polish.


## Hex-72: terrain geometry and environmental detail

- Hex-71 all five workflows passed. Add beveled caps, contrasting edge rims, bounded layered cliff strata, deterministic sparse stones/grass on unoccupied non-target non-objective grass, and more detailed masonry walls. Decorative meshes do not enter tile raycast lists. Terrain rims and strata follow committed elevation animations. No simulation, AR or balance changes. Added pure tests for strata and decoration rules. CI and direct visual review pending; next lighting/contact shadows, visual depth, then tactical previews.


## Hex-73: lighting and contact depth

- Hex-72 all five workflows passed. Warm directional key, cool fill, reduced hemisphere intensity, metal/paint roughness distinction, differentiated water/mud/grass/stone finishes, soft radial contact shadows under units and walls (shared texture, no shadow maps). Existing unit movement attachments carry shadows; target materials unchanged. Added pure material/lighting tests and browser shadow-mode assertion. CI pending; physical-device and screenshot validation outstanding. Next tactical paths/previews. AR remains deferred.


## Hex-74: tactical visualization

- Hex-73 all five workflows passed. Shared tactical preview derives directional paths, elevation steps, displacement destinations, predicted damage, fall/collision/edge hazards, terrain changes and opened/closed firing lanes from legal previewAction results. 3D arrows/rings/labels and flat SVG equivalents update on hover and clear with preview. No combat changes. Tests cover actual lethal shove and terrain lesson preview purity. CI pending; direct visual review needed, especially label crowding and mobile targeting. AR deferred. Next health/status indicators.


## Hex-75: health and status visual language

- Hex-74 regression, design diagnostics, encounter audit and Pages passed; browser failed due strict selector `.hex-ghost` matching the newly added preview primitives, not an observed gameplay error. Narrow selector to ghost group and assert route/ring existence rather than weaken test. Add shared health thresholds and colors, distinct guard/brace/slow/priority/lowered/marked/displaced status SVG icons across 3D labels, flat tokens, roster and selected detail. Preserve exact status labels through titles/ARIA and selected detail. No mechanics changes. CI and direct visual review pending; next HUD cohesion and visual/performance QA. AR deferred.


## Hex-76: gameplay HUD cohesion

- Hex-75 all five workflows passed, including Hex-74 preview selector correction. Add compact squad/enemy roster headings and live survivor counts, unified cream/dark tactical console, clearer AP cost badges and ability group treatment, compact actual range/damage/target chips, contextual remaining AP/targeting/enemy turn summary beside End turn/Cancel. Preserve existing action IDs, semantics, keyboard navigation, fixed inspection height, responsive behavior and combat rules. Browser tests verify new contextual summary and ability chips. CI/direct visual review pending. Next comprehensive visual and performance QA; AR deferred.


## Hex-77: impact synchronization and directional reactions

- Hex-76 all five workflows passed. Correct damage labels appearing before impact due to backwards animation fill; apply matching timing to healing/status labels and feedback banner, hide projectile/arc meshes before first animation frame, add directional survivor recoil that returns to final position, align heal/disruption/victory audio with impact/recovery and add exceptional impact accent. Shared pure timing module; tests for timing, recoil and sound scheduling. No gameplay or AR changes. Direct screenshot/listening review, attack-specific QA and physical-device profiling remain outstanding. User requested continued visual/audio/animation improvements.


## Hex-78: responsive roster AP capacity

- User reported party/enemy bottom-corner cards do not adapt above 3 AP. Replace fixed AP column with content-driven width; four or more capacity pips receive a dedicated wrapping row, health expands across available width, reserve pips remain distinct, status icons occupy separate row. Applies both rosters and desktop/portrait/landscape. Browser test injects 4/5/6/8/12 pip layout fixtures in both teams, asserts containment, minimum size and no health overlap, then restores original DOM. No simulation changes. CI pending. Hex-77 impact synchronization also pending validation.

- Hex-77/78 browser logs identify the same immediate feedback visibility assertion after movement; intentional delayed impact reveal requires waiting for visible feedback. Hex-78 desktop AP overflow fixture completed before this assertion. Corrected test to wait for actual visible feedback; full rerun pending.


## Hex-79: locomotion presentation

- Corrected Hex-78 follow-up browser run passed desktop/portrait/landscape smoke including injected 4/5/6/8/12 AP layout fixtures, actual 3D hover/move, training, build lab, expedition save and four responsive audits. Final forced 2D fallback test had another immediate feedback visibility assertion; corrected to await visible feedback. Add distinct walk bob/roll, leap arc, dash lean, push recoil and warp squash, preserving authoritative path and base/shadow position. Add bounded step sounds per walking path. Pure pose endpoint and sound timing tests. No mechanics/AR changes. CI pending; actual locomotion screenshots/listening and physical-device profiling remain outstanding. Next casting and magical presentation.


## Hex-80A: screenshot-driven HUD corrections

- Hex-79 all five workflows passed. User requested circular counterclockwise/clockwise facing controls, equal square 2D/3D/AR/recenter controls, and AP below HP for every roster card. Replaced ambiguous arrows with mirrored circular SVGs; shared responsive control size; unified two-column roster with dedicated wrapping AP row regardless of capacity. Browser assertions verify row order and equal control dimensions. CI pending. No game rules or AR changes.


## Hex-80: Geomancer casting presentation

- Distinct committed casting profiles for Raise/Terraform, Lower/Excavate/Bog, Pebble, Rune Mend and Siphon. Animated caster charge crystal and target rune pairs with expanding/contracting motion, capped six affected sites; flat equivalent ring; reduced-motion skips animated 3D effects. Added three quiet synthesized charge accents (gather, descend, mend) on existing audio mix. Tests for profile identity, timing/expiry and target bounds. No rules or AR changes. Direct visual/listening verification and CI pending. Next environmental ambience and animated water.


## Hex-81: category-first action picker

- Hex-80 all five workflows passed. User requested replacing overcrowded ability grid with category-first navigation. Empty categories omitted, one ability rendered directly, multiple abilities open exclusive horizontal subtray with Back. All equipped abilities remain inspectable regardless of AP/targets. Active action keeps category open, character/state change resets, training highlights category when necessary, keyboard focus preserved. Horizontal overflow only for unusually large category; no vertical mixed-category scrolling. Added pure category tests and updated build lab browser checks. No rules or AR changes. CI pending. Environmental motion follows as separate pass.


## Hex-82: uniform action controls and environmental water motion

- Hex-81 all five workflows passed. User screenshot: unequal direct/category widths, dark movement accent, redundant numeric and pip AP in selected header. Shared responsive width/height for all action tiles including Back; bright blue movement accent and darker readable icon; remove numeric AP badge, keep capacity/reserve pips with accessible exact AP title. Browser tests verify uniform dimensions, movement color and single AP display; Build Lab AP assertion uses accessible label. Add subtle deterministic water rings using existing throttled pulse loop, suppressed during action/preview/reduced-motion/hidden/dialog/title, disposed on redraw. No additional render loop or simulation changes. Ambient audio and broader environmental detail deferred to next pass; CI and direct visual review pending. AR remains deferred.


## Hex-83: user-requested HUD and hex masonry cleanup

- Hex-82 all five workflows passed. Remove side roster AP pips, retain selected character AP star silhouettes (standard/reserve), align both roster headings, move existing End turn/Cancel control into action tray with matching dimensions and 0 AP badge, preserve actual turn flow and input lock. Replace square wall core/cap with cached six-sided geometry and masonry joints on all six faces. Updated browser assertions for new roster/turn semantics. No simulation/AR changes. CI and visual review pending; soundscape follows separately.


## Hex-83B: quiet battlefield soundscape

- Add one equipment accent per committed movement for armored, leather-clad and staff-wielding classes. Actual actor kind supplied by combat cues. Quiet filtered procedural ambient bed uses existing audio context/master and switches between dry and water-containing battlefields; stops on title, outcome, mute or suspension. No extra timer, gameplay RNG, external assets or mechanics. Pure audio profile tests. CI/direct listening pending. Next encounter introductions/victory/defeat presentation. AR deferred.


## Hex-84A: clarify roster AP request

- User clarified individual roster AP must remain; only aggregate party AP next to End Turn should disappear. Restore individual AP stars under HP for both teams with reserve distinction, remove aggregate numerical summary, retain targeting/enemy/outcome context, uppercase ALIVE counts. Browser assertions updated. Hex-83B regression/design/audit/Pages passed; browser running at check. No simulation or AR changes.


## Hex-84: matched roster spacing and encounter presentation

- User screenshot shows unequal header-to-roster gap; explicitly use identical flex stack gap, header margin, card container padding and card gap. Browser checks actual header-to-container gaps. Add brief nonblocking 1.5-second encounter intro on fresh round-one state (skip button, dismiss on tile click/title, no replay on redraw, reduced-motion bypass), defer result reveal until final committed presentation finishes, distinct victory/defeat emblem treatment and actual survivor portraits/HP. No deployment pose or new victory audio in this pass; existing combat audio retained. Hex-84A regression/design/audit/Pages passed, browser pending at check. CI/direct visual review pending. No mechanics/AR changes.

## Hex-84B: rotation action group and global End Turn

- Correct misunderstanding of user request: End Turn returns to global bottom control without AP cost badge, retaining Cancel behavior. Rotate group exposes two immediate 0 AP facing actions (60 degrees each), uses existing orient resolver, remains available at zero AP, retains category for repeated rotations. Five groups: Movement, Attack, Terrain, Support, Rotate. Individual AP and all combat rules unchanged. Added HUD and browser assertions; CI and direct visual review pending. Hex-84 all five workflows passed. Next Hex-85 terrain presentation.

## Hex-84C: fixed five-category tray and HP formatting

- Keep Move, Rotate, Attack, Terrain, Support in fixed order for every selected character. Empty groups show 0 abilities and are disabled/dimmed; singleton groups also open a submenu for consistent navigation. Root tray uses five equal columns. Selected identity stacks HP below name; spaced HP slash also used in side rosters. Update picker tests, browser navigation and training focus assertions. Hex-84B regression/browser/design/encounter workflows passed. No combat or save changes. CI and direct visual review pending. Next Hex-85.

## Hex-85: terrain presentation and HUD corrections

- User clarified singleton groups must be direct actions; keep five fixed positions, empty slots disabled, groups only for 2+. Fix startup blank top-center banner: duplicate encounter-intro ID caused the empty element to be shown instead of populated intro; remove duplicate, explicitly hide empty/hidden status panels. Hex-84C regression/design/audit passed; browser timed out waiting for Move after cancel because test assumed singleton submenu remained open. Restore direct actions and update browser/tutorial/keyboard checks. Committed tile cues now include old/new surface, wall, immutable and water movement sites; distinct masonry, soil and water fragments, timed elevation motion, fading old surface cap, explicit feedback text and synthesized impact layers. 2D uses existing environment glyph feedback with new kinds/colors; no full flat surface animation yet. No combat rules, save or shared AR changes. CI and direct audiovisual review pending. Next Hex-86 camera presentation after validation.

## Hex-86: restrained impact camera accent

- Hex-85 browser smoke, design diagnostics and encounter audit passed; regression failed because preview parity compared old three-field terrain objects against expanded committed cue metadata. Update assertion to verify elevation, surface, wall and immutable parity plus original wall/immutable state. Camera accent only for tier 2/3 committed impacts, using affected-site centroid and a small temporary zoom/focus bias (max 3.5% zoom and 8.5% centroid bias), no camera changes for ordinary actions, no persistent orbit/pan/zoom mutation, reset on manual pointer/wheel/recenter and redraw, reduced motion bypass. Add pure camera tests. No AR or simulation changes; CI and direct visual review pending. Next Hex-87 cumulative presentation/performance review.

## Hex-87: cumulative presentation budget pass

- Hex-86 regression and design diagnostics passed; browser running and encounter audit queued at check. Reduce generic particle duplication at specialized environmental effect sites (max two generic fragments), cap generic/environment particles at 28/42 desktop and 16/24 coarse pointer; preserve specialized rings and actual gameplay cues. Throttle preview renders to 45/30 Hz using elapsed time; skip hidden canvas preview draws. Prioritize important impact/outcome audio under existing 16-source limit and coalesce near-identical layers. Add deterministic budget and audio tests and particle-count renderer diagnostics. No measured FPS or listening claims; CI/direct device review pending. Next Hex-88 deployment/victory presentation.

## Hex-88: encounter deployment and outcome presentation

- Hex-87 browser/design/audit passed; regression voice-limit fixture used 25 identical simultaneous sounds, now intentionally coalesced. Update fixture to 25 distinct scheduled times to exercise actual 16-voice cap. Fresh battle deployment (520 ms staggered settling, nonblocking, reduced-motion bypass), class-dependent survivor victory motion and defeat slump (660 ms, after final combat animation), equipment pivot accent, result reveal delay, staggered survivor cards, deployment and outcome audio accents. Flat deployment uses short token entrance; no full flat victory pose. Presentation only; no simulation, progression, save or AR changes. CI and direct visual/audio review pending. Outcome animation may be interrupted by redraw; no input lock added. Next review encounter flow and audiovisual parity.

## Hex-89: encounter flow and flat presentation parity

- Hex-88 regression/design/audit passed; browser failed because restart sampled deployment lift rather than settled transform. Wait for deployment completion before asserting exact position. Introduce outcome clock independent of renderer redraw, resume remaining outcome pose on redraw/switch, result panel uses same deadline; flat tokens receive class-dependent victory/defeat motion and deployment profiles. Reduced motion bypasses outcome delay; restored completed encounters show result immediately; stale flat animation callbacks guarded. No combat/save/AR changes. CI and direct visual/audio review pending. Next Hex-90 character identity and animation refinement.

## Hex-90: character identity and motion profiles

- Hex-89 all four automated workflows passed. Add distinct cosmetic profiles for all twelve current classes, varying walk cadence/body weight, melee anticipation and follow-through, ranged bracing, casting lift, equipment gestures and subtle idle equipment sway on existing 24 Hz ambient loop. Keep special travel, facing, coordinates, combat timing and reduced-motion behavior unchanged. Pure profile and endpoint tests added. No new skeletal art, simulation/audio/save/AR changes. CI and direct visual review pending. Next Hex-91 battlefield atmosphere and environmental polish.

## Hex-91: battlefield atmosphere

- Hex-90 regression/design/audit/browser all passed. Add deterministic vegetation sway (existing grass decorations only; cap 20 desktop/10 coarse pointer), terrain-composition lighting balance, very small ambient key-light modulation, and proportional water/mud ambience with smoothed filter and gain transitions. Reuse existing 24 Hz loop; no additional particles, lights, audio voices, geometry or animation loops. Existing targeting exclusions, reduced motion and action/preview suspension retained. Add pure bounds and ambience blend tests. CI/direct audiovisual verification pending. Next Hex-92 combat readability and cumulative review. No simulation/save/AR changes.

## Hex-91A: centered 3D camera and idle orbit

- User requested removal of 3D camera panning, retain rotation/pitch/zoom, automatically rotate after five seconds of inactivity. Remove pan state and translation gesture; drag orbits, pinch only zooms, 2D pan untouched. Idle orbit 2 degrees/sec on existing ambient loop, reset on camera gesture/recenter/view entry; suspend during targeting, previews, committed animations, dialogs, outcome, hidden canvas and reduced motion. Camera accent remains temporary. Add pure timing tests and camera diagnostics; direct gesture and idle verification pending. Hex-91 regression/design/audit passed, browser running at check. Next Hex-92 readability.

## Hex-91B: supplied title artwork

- User uploaded `tectonic-tactics-logo.png` directly to main at da99123. Replace old cover/portrait caption and redundant right-side text wordmark with the provided square logo; preserve menu choices, tagline, accessible dialog name and original image proportions. Responsive containment for desktop, portrait and short landscape. No changes to gameplay or camera. Browser validation pending. Next Hex-92.

## Hex-91C: animated title backdrop

- Remove title footer tagline as requested. Add repeatable SVG hex faces with narrow transparent gaps over a slowly animated teal/gold/slate gradient on the title dialog backdrop. Static honeycomb, moving gradient only; 24-second alternate cycle, smaller mobile pattern, reduced-motion static state, no gameplay rendering loop or pointer interaction. Keep supplied logo and menu intact. Hex-91B regression/browser passed. Add browser checks for absent footer, backdrop asset, animation and reduced motion. CI/direct visual review pending. Next Hex-92.

## Hex-91D: softer honeycomb and diagonal drift

- User requested lower contrast, dark radial edge fade and slow diagonal honeycomb pan. Mute gap palette and soften hex faces/strokes; overlay fixed radial vignette that is transparent at center and solid dark at outermost corners; pan pattern continuously by two horizontal and one vertical repeat periods over 96 seconds, preserving seamless wrapping on mobile and desktop. Gap gradient still travels back and forth every 24 seconds. Preserve reduced-motion static fallback. Added browser assertions for radial layer and duration. No gameplay or menu changes. Direct visual review pending. Next Hex-92.

## Hex-92: combat consequence readability

- Hex-91D regression/browser passed. Introduce shared committed consequence styles and summaries, separate damage/heal/terrain/status entries, identify defeated units, cap summary at four entries with overflow count, prevent stale feedback callbacks revealing on a different battle. Match ring scale/duration and damage label duration across 2D/3D; highlight exceptional displacement impacts with an existing tactical audio accent. No added particles or simulation changes. Unit tests added; CI and direct playtest pending. Next: combat effect differentiation and hit-reaction polish.

## Hex-93: ability VFX signatures

- Distinguish twenty mapped families with geometry and particle motion profiles; melee sweep/strike arcs, thrust spikes, bash shock shapes, directional fans and inward/upward/radial bursts. Flat melee paths share signatures and orient to attacker/target. 3D generic particle budget and specialized site exclusions unchanged; effect durations bounded to remaining animation. No new loops, audio, gameplay or save changes. Pure geometry/motion tests added. Hex-92 regression and diagnostics passed at initial check; browser/audit were still running. Direct visual and new CI validation pending. Next Hex-94 hit reactions.

## Hex-94: character hit reactions

- Hex-92 all four workflows passed; Hex-93 regression/design passed, browser/audit running at initial check. Add class-weighted, damage-relative hit response with quick impact, damped recovery, defensive bracing, directional local-axis tilt, weapon follow-through and explicit neutral endpoints. Forced movement/terrain riders retain authoritative travel; no additional recoil translation while moving. Defeat has eased fall and shrink, flat stationary survivors share reaction profile. No audio/combat/save/AR changes. New pure tests; CI and direct visual verification pending. Next Hex-95 projectile and magical effects.

## Hex-95: projectile and magical release polish

- Hex-93 and Hex-94 all four workflows passed. Shared projectile profiles add family-specific windup, flight arc, trail length, silhouette, spin and exact impact arrival. Volley visuals restrict destinations to committed primary/hit sites. Flat projectiles use matching release/flight keyframes. Magic cast rings gather inward then release with distinct rise, sink and heal motion, geometric glyph silhouettes and faster orb decay. No new particle sites, loops, combat rules, audio or save changes. Pure tests added; CI/direct visual review pending. Next Hex-96 audio identity and layering.

## Hex-96: audio identity and layering

- Hex-95 all four workflows passed. Add fourteen original synthesized weapon, contact, projectile and surface-footstep voices, with per-voice attack/filter profiles. Sync projectile release to Hex-95 windup, add lightweight anticipation/travel/contact layers, skip extra material contact for hazard impacts, and use actual committed path surface for footsteps. Preserve existing generic impact, tactical accents, independent music/mute/volume, and 16-voice cap; new decorative cues remain low priority. Legacy square cues without family/step surface retain previous sound plan. Pure tests added; CI and direct listening pending. Next Hex-97 terrain transformation spectacle.

## Hex-97: terrain transformation spectacle

- Hex-96 all four workflows passed. Add differentiated material fragment geometry and motion: upward earth, inward sinking debris, outward masonry collapse, converging construction, splashing droplets and low mud. Destruction originates at pre-change elevation and follows the lowering surface. New walls grow from the committed tile at impact; old surface crossfade uses eased reveal. Flat effects share terrain fragment trajectories. Existing terrain height, particle budgets, audio and reduced-motion behavior preserved. Pure tests added; CI/direct visual validation pending. Next Hex-98 cumulative presentation/performance review.

## Hex-98: cumulative presentation lifecycle and performance review

- Hex-97 all four workflows passed. Found idle pulse render eligibility ignored open menus, preview render eligibility ignored modal/hidden canvas, and switching to flat/title retained obsolete 3D scene animation and geometry. Add explicit battle release on view/title transitions, cancel animation/preview/pulse frames and release owned geometry/transient materials using existing cleanup; retain reusable renderer/material caches. Gate hidden/modal cosmetic frame rendering, reduce coarse-pointer idle refresh from 24 to 18 fps without affecting combat animations, and expose renderer geometry/texture counts for diagnostics. Invalidate title-return combat feedback. Added idle frame-budget regression. No measured FPS or device benchmark available; visual/audio playtest and new CI pending. Next: targeted gameplay polish based on live playtest, rather than adding unbounded effects.

## Hex-99: tabletop composition and lighting

- Hex-98 all four workflows passed. Add a low-profile circular display pedestal, trim and soft contact shadow beneath the 3D battlefield, excluded in AR. Three decorative meshes, no picking or collision registration. Warm directional key, cooler fill and reduced hemisphere intensity to improve sculpted form; deterministic subtle pigment variation on non-water/non-wall tiles shared by 2D/3D; subdued 3D studio backdrop. Existing camera framing and combat mechanics unchanged. New pure tests for footprint and pigment bounds. Direct visual review and new CI pending. Next Hex-100 miniature/equipment art.

## Hex-100: miniature sculpt and equipment detail

- Hex-99 all four workflows passed. Refine all twelve class miniatures with armor greaves/trim, scout straps/pouches, caster robe accents and class-specific shield, bow, crossbow, staff, pike, hammer, dagger and bomb details. Use cached primitive geometry, preserve existing body proportions and team colors, add differentiated metal/brass/leather finishes, and include ranger bow endcaps in existing weapon animation grouping. No new asset dependencies, animations, gameplay or collision changes. New archetype identity tests; CI and direct visual review pending. Next Hex-101 targeting/prediction visualization.

## Hex-101: tactical prediction visual language

- Hex-100 all four workflows passed. Add actual damage aggregation per unit, lethal predictions, melee direction previews, differentiated line weights/dashes and site geometry/priority, multiline flat labels and bounded 3D labels. Remove duplicate predicted HP labels when tactical overlay exists. Shared style helpers and regression test. Preserve hover/click interaction, prediction authority and combat rules. 3D dashed lines use bounded segments (up to five per line), so cost needs measurement. CI/direct visual review pending. Next Hex-102 turn transitions and pacing.

## Hex-102: turn transitions and combat pacing

- Hex-101 all four workflows passed. Shorten enemy turn lead from 460 to 240 ms, preserve full action duration and emphasis pauses, replace phantom wait animations with 70 ms gaps, and remove redundant phase-only end delay. Add nonblocking enemy/player turn banners and phase audio cues, save on enemy phase entry, reuse committed cues instead of deriving twice, and clear busy state in finally for current epoch. Reduced-motion lead/action gaps 60 ms, waits immediate. No AI policy, combat mechanics or save schema changes. New pure pacing tests; CI and direct playtesting pending. Next Hex-103 enemy personality/behavioral presentation.

## Hex-103: enemy role presentation

- Hex-102 all four workflows passed. Seven role-specific cosmetic profiles differentiate Titan, Hunter, Sentinel, Skirmisher, Warden, Oracle and Breaker through idle body/equipment motion, walking and attack/cast accent. Preserve neutral animation endpoints, authoritative positions, action durations and forced movement. HUD enemy action summary names actual committed actor and ability. No AI or combat changes. Pure tests added; CI and visual validation pending. Next Hex-104 encounter introductions and outcomes.

## Hex-104: encounter introduction and outcome presentation

- Hex-103 regression/design/encounter audit passed; browser smoke running at initial check. Refine deployment with landing/compression and shared staggered 520 ms endpoint in flat and 3D. Strengthen class-specific victory and defeat poses within existing 660 ms outcome budget. Intro shows actual squad/enemy counts; results separate objective reason from four stat cards and display survivor HP bars. Cancel pending result reveal on title return and guard against title overlay. No combat, progression or save changes. New pure tests; CI and visual review pending. Next Hex-105 HUD information hierarchy.

## Hex-105: gameplay HUD hierarchy

- Hex-104 regression/design/encounter audit passed; browser smoke running at initial check. Refine roster team rails, selected outline, spent vs fallen portrait treatment, compact HP typography and health tracks. Selected unit gains health bar and numeric AP alongside existing star pips. Ability details separate AP cost and reset unavailable state; free actions get distinct cost treatment. Preserve uniform five categories, per-unit AP below HP, equal roster headings, and existing input behavior. New pure readiness/availability tests. CI and visual/device review pending. Next Hex-106 music and ambience.

## Hex-106: music and environmental ambience

- Hex-103/104 all four workflows passed. Hex-105 regression/design/encounter audit passed; browser smoke failed because selected HP selector matched new health track too. Added dedicated selected HP class and precise smoke locator; no assertion weakened. Original eight-bar procedural score with four melodic motifs, low sustained harmony, subtle combat pulse, sparse defeat and victory variation, common harmonic cycle across title/planning/combat/outcome, ten music voice cap, existing separate contexts and persisted settings. Ambience adds elevation influence and ducks during enemy phase; no new timers beyond existing music scheduler. Pure tests added. CI and direct listening pending. Next Hex-107 mobile UX/accessibility.

## Hex-107: mobile UX and keyboard accessibility

- Hex-106 regression/design/encounter audit passed; browser smoke failed on stale ability heading separator expectation after Hex-105. Update assertion to tolerate whitespace while retaining ability name/cost. Add roving 2D tile tab stop, directional keyboard navigation, Enter/Space selection and Escape cancellation; 3D canvas keyboard navigation uses actual projected tile positions and gold focus ring, with live tile description. Add terrain/valid-target accessibility labels, stronger selected focus outline and compact touch action button sizing; preserve existing one-tap and mouse controls. New pure navigation tests. CI and physical touch/screen-reader testing pending. Next Hex-108 comprehensive presentation review.

## Hex-108: cumulative presentation integration review

- Hex-107 regression/design/encounter audit passed; desktop and portrait browser smoke passed, landscape timed out at wheel zoom because test targeted center without checking obstruction. Use actual hit-tested battlefield point for wheel, retain zoom assertion and add roving keyboard focus browser coverage. Fix objective framing selector (actual objective uses class), preserve 3D keyboard focus across redraw, initialize ring on keyboard focus and remove preview on blur/cancel. No gameplay changes. Browser validation pending; physical device/audio/visual review still required. Next development cycle: gameplay depth, encounter variety and replayability, subject to browser validation.

## Hex-109: combat depth audit

- Existing strategy/opportunity audits import retired square sim; do not use as evidence for current hex gameplay. Added hex-native opening terrain audit (actual preview/committed replay, damage, changed firing lanes, next enemy phase HP versus pass, objective height progress and improved allied follow-ups) and paired bounded planner searches with/without terrain-target actions and named hybrid terrain abilities. Ten sample encounters including elimination, defense, escort, capture and earthworks. Both use identical width/depth/node budgets and baseline scoring; misses are not proof of impossibility, opening opportunities are not usage rates, pass comparison is not opportunity-cost-adjusted. Planner optional command filter defaults to unrestricted, no gameplay change. Diagnostic CI exports full JSON and summary; regression test added. Hex-108 regression/design passed, browser/encounter pending at initial check. Next Hex-110 use actual audit outputs before changing terrain mechanics.

## Hex-110: terrain elevation interaction experiment

- Hex-109 all four workflows passed. Baseline opening audit: 549 terrain options, 12 improved allied attack setups, 21 improved squad HP versus passing; ten encounters. Full and restricted search each found seven victories, but different encounters, not proof of dominance. Introduce a modest symmetric +1 basic Shoot damage advantage at two or more elevation levels above target. Existing High Ground/Deadeye +2 and Oracle +2 supersede the basic bonus. No AP, range, movement or save changes. Shared preview damage breakdown exposes new bonus. Added regression fixtures for threshold, stone and enemy symmetry. Existing audit reruns for comparison. CI and playtest pending. Next Hex-111 squad synergies, guided by audit results.

## Hex-111: baseline squad follow-ups

- Hex-110 all four workflows passed. Opening offensive setup count stayed 12/549, defensive options increased 21 to 25; Watchtower full search retained 20 HP in round 2 vs restricted 12 HP round 3 (bounded search, not proof of balance). Add baseline +1 Vanguard Strike on enemy lowered by Geomancer and +1 Ranger Shoot on enemy successfully displaced by Vanguard in same player phase. Existing Fault Strike and Follow Through replace the corresponding +1 with their stronger bonus, not stack; existing separate synergies remain. Reuse combo state cleared by beginEnemy, no schema change. Surface both markers without Stone prerequisites, append action descriptions, fix Long Sight description missing elevation rule, and ensure Hook marks only player Vanguard. New regression tests for baseline/upgraded, blocked displacement and phase cleanup. Audit reruns. CI pending. Next Hex-112 enemy tactical behavior.

## Hex-112: enemy tactical behavior

- Hex-111 design/encounter/browser passed; regression failed on obsolete no-Stone marker assertion. Updated to require baseline marker and phase expiry. Enemy Hunter/Oracle/Titan/Breaker attack selection now estimates attack components, lethal potential and target HP; not a complete armor-aware preview. Environmental shove ranking accounts for impact damage, lethal potential and friendly blockers; Titan/Breaker compare with conventional strike. Hunter/Oracle marksmen without a current shot seek safe firing positions when AP permits a follow-up, prefer elevation and distance. Existing specialized healer, caster, sentinel and skirmisher behavior retained; no new stats, AP or RNG. Tests cover deterministic lethal choice and environmental shove. No objective pressure changes yet; defer to encounter/objective pass. CI and human difficulty evaluation pending. Next Hex-113 enemy composition.

## Hex-113: enemy composition and coordinated actions

- Hex-112 all four workflows passed. Existing catalog already contains healer/frontline and Earthbinder/Oracle formations (e.g. Marshal, Stormcourt, Tempest, Spirewalk). Improve cooperation without changing authored layouts or counts. Earthbinder may act before other enemies when lowering a surviving hero improves a living marksman's available shot; evaluate committed clone and existing attack components, no new damage bonuses. Titan/Breaker shove scoring recognizes opening previously unavailable allied marksman shots; limited geometric approximation (not full post-move line simulation). Mender may reposition toward wounded ally if AP permits move plus Rune; standard 2 AP Mender cannot move and heal within one turn unless reserve AP available. Retain deterministic selection, existing damage rules, and no new schema. Added focused formation tests; CI and playtest pending. Next Hex-114 encounter variety.

## Hex-114: encounter variety

- Hex-113 all four workflows passed. Four targeted version-3 layout revisions (Sunken Basin, Iron Bridge, High Court, Stone Alley) change deployment, approach geometry and in three cases enemy composition; preserve counts, total HP, objectives and IDs. Version 1 and 2 expedition layout behavior retained; new runs use 3. Add deployment signature to encounter identity and compare version 2 vs 3 in existing replay audit. Tests cover state validity, deployment/terrain difference and version compatibility. Balance and human playtesting pending; next Hex-115 objective variety.

## Hex-115: objective-specific enemy pressure

- Hex-114 all five workflows passed including expedition audit. Existing objective types retained. Non-sentinel Bulwark/Pikeman frontliners in defend/capture/dominion now prioritize directly reachable unoccupied objective sites via safe legal movement; when no attack is available, advance toward contested sites, and hold controlled capture/dominion sites instead of chasing. Hunter/Breaker/Titan prioritize legal direct attacks on protected courier in escort/rescue; existing environmental shove and support priorities retained. No objective rule, deadline, reward, AP or save changes. Added deterministic breach, control hold and escort targeting regression tests. New AI applies to existing saves; difficulty impact and encounter solvability pending CI and human review. Next Hex-116 Stones and build diversity.

## Hex-116: terrain class diversity, God Stones and tabletop decoration

- Hex-115 all four workflows passed. Added Vanguard Siegebreaker (adjacent wall breach into mud) and Ranger Trench Shot (empty grass to mud at range/LOS). God tier: World Hammer (crater and wall destruction + 5 enemy damage), Starfall (area damage and mud), Genesis (max elevation and allied healing). All 2 AP, shared real preview, no new save schema. God rewards: new runs opt in, 1% seeded roll on nonfinal boss rewards from stage 7, one held per expedition; excluded ordinary pools, trades and build replacement. Sandbox presets for terrain and God powers, six-pip celestial stone art, rarity filters/styles, enhanced casting colors/particle request within current budgets. Expanded non-AR tabletop with up to eight low-profile decorative obelisks, crystals and ruins outside playable hexes; camera span includes platform. No pickable geometry. New regression tests. CI, visual review and tuning pending. Next Hex-117 expedition decisions.

## Hex-117: expedition route intelligence

- Hex-116 design diagnostics, encounter audit and browser smoke passed; regression failures: God particle request exceeded existing 8 cap, showcase presets did not complete sets. Restore particle cap and explicitly mark showcase presets, retaining original set assertions for all set builds. New routePreview derives actual versioned and conditioned next battle without mutating expedition, uses same seed as enterNode. Route cards now show actual enemy portraits, total enemy HP, base enemy AP per phase, terrain tags and victory salvage; advanced reward opportunity label for boss/elite. No change to route selection, rewards or save schema. Added preview/commit parity test. CI and visual review pending. Next Hex-118 difficulty/progression.

## Hex-118: structural difficulty and progression audit

- Hex-117 all five workflows passed (regression, design diagnostics, encounter audit, expedition audit, browser smoke). Added tests/hex-progression-audit.test.mjs in f3048ac1334717387a4af60f638507983dea8cad. Probe 12 seeds per length (12/24/36) and policy (skip/build), using synthetic victories and actual route/reward/camp selection. Summarize per act and boss/nonboss route offers: enemy HP/AP/count/kind diversity, allied HP/AP, height span, mud/wall/water, Stone count, objective and condition diversity. Verify preview nonmutation and route availability. Offer-weighted structural measurements, not combat outcomes, difficulty estimates or attrition evidence; full-health trajectories and deterministic nonoptimal choices. No production balance, rewards, AI, layouts or save changes. CI and output interpretation pending; inspect results before tuning or proceeding to Hex-119. Direct playtesting still required.

## Hex-118 follow-up: staged mission introduction

- Both prior regression runs passed (49003201305, 49003221951); inspected all six HEX118_PROGRESSION summaries. 36-battle regular enemy HP means by act: 13,15.70,19.30,19.28,20.44,19.69,17.88,18.62,19.76; boss HP means 18,18.5,20.5,22,21,23.5,22,20.5,25. Boss base AP stays 6; build policy enters bosses with 3,7,11,15,19,23,27,31,35 Stones. Early expanded objective exposure and late numerical plateau observed, not proof of difficulty or build power. New 36-battle runs opt into progressionRules:1: first act uses base mission pool only, second act adds long mission pool and patrol/rescue expansion, third onward restores full pool. Existing saves without flag and shorter lengths retain route rules. No numerical balance change. Implementation 448a50a9a77c16c8e728ebf6d1de1aa49b2459e9; tests 54f2cbc826d25fbfb051dd515abfe2965fd06f84. New CI pending; verify early mission assertions and progression summaries before declaring complete. Next Hex-119 replayability; later balance pass should examine combat/attrition, not just structural metrics.

## Hex-119: replayability through distinct mission choices

- Hex-118 follow-up regression passed (49004750356). New expeditions opt into replayRules:1. For mission stages in 24/36-battle runs, retain first seeded eligible encounter, prefer different objective kinds for remaining slots, then fill with deferred same-kind encounters when needed. Existing unused-encounter preference, eligibility, seed determinism, condition-by-slot, reward values and boss/combat route rules retained; existing saves without flag preserve previous ordering. Implementation e7f2e57fdc289216c6a5588966f6870250063c32; tests 3102d11f133a9c3565750bdb50fbbbb0b3ec045b cover duplicate fallback, first-choice preservation, diversity nondecrease, deterministic generation and preview/entry parity for 64 seed/length cases. New CI pending; no measured player replayability improvement yet. Next Hex-120 gameplay balance review, including combat/attrition evidence and late-stage pressure. No new assets or visual changes.

## Hex-120: cumulative combat balance study

- Hex-119 regression passed (49009484044). Added tools/audit-hex-balance.mjs (bb8bb706394d131bb290c66c5bb7e60ad7d0ba1c) and dedicated matrix workflow (26b5169f2270837ff6aee9207c7990e11d8bc4fd). Three seeds (1,43,211), two lengths (12,36), two policies (skip/build), 12 attempts, at most 288 battles. Bounded baseline planner width6/depth40/nodes5000 per encounter, verify replay outcome/round/unit HP, settle only actual victories; carry HP, select recover below 15 aggregate HP when offered, rescue/rest/leave camps, deterministic route choice, assert preview parity. Export JSONL traces. Search misses are not proof of impossibility, policies can diverge due to casualties, no human difficulty estimate; small sample and nonoptimized reward choices. CI and interpretation pending. No production balance changes. Next inspect study outcomes, then Hex-121 Vanguard terrain Stones; preserve unresolved balance questions and direct visual/playtest needs.

## Hex-121: Vanguard terrain engineering

- Hex-120 all six matrix jobs passed, 12 trajectories inspected. Skip policy 17 victories; build 23; all 12 stopped at not-found, none completed or confirmed defeated. All six long trajectories stopped at Rust Warden (stage 4); deepest short build seed43 stopped at Citadel (stage 9). Build improved some HP/casualty outcomes. No late-game combat evidence; deeper targeted boss searches and playtest required before tuning.
- Add Field Engineer Stone (epic, Barricade, 2 AP) and Pioneer Stone (rare, Lay Causeway, 1 AP). Both require empty adjacent mutable non-objective tiles within one elevation level; barricade grass/mud becomes fixed wall; causeway mud/water becomes grass, height unchanged. Existing shared terrain resolver/preview, icons/effect families, Sapper Company showcase expanded. Tests for unlock, fixed/occupied/objective restrictions, AP, preview and committed state authored. No new save schema; normal reward catalog may now offer new Stones including existing runs. No dedicated bespoke animation, direct playtest or new CI verification yet. Next Hex-122 Ranger terrain expansion.

## Hex-122: Ranger remote terrain disruption

- Hex-121 regression queued at initial check (49011179667), not verified. Added Washout Stone (epic, 2 AP, range 4, mutable empty mud to water) and Sapper Bolt Stone (rare, 2 AP, range 3, empty wall to mud, clears wall/immutable). Both require existing clear line and exclude objective sites; no elevation changes, direct damage or new state schema. Ranger Sappers showcase includes Trench Shot and both new Stones; distinct icons and reused effect families. Added regression tests for unlock, restrictions, preview and execution. Existing runs may receive new Stones through normal pools. CI, direct playtesting, water traversal impact and visual review pending. Next Hex-123 Geomancer expansion; traps and persistent hazards remain future work.

## Hex-123: Geomancer terrain relationships

- Hex-121 and Hex-122 regression passed (49011179667, 49011467108). Added Equilibrium Stone (epic, 2 AP, range 3; mutable neighbors move one elevation toward center, center unchanged) and Ridge Weaver Stone (rare, 2 AP, range 3; raise center and lower next hex away from caster, both must be mutable and within limits; caster facing used for self target). Shared pattern resolver for legality and execution; no direct damage, Raise/Lower modifier riders, or new state schema. Occupants ride existing terrain, objective elevations may change. Earth Patterns showcase, unique icons and reused terrain effects. Tests authored for unlock, fixed center, AP, conserved ridge elevation and preview/commit parity. New Stones enter normal pools including older runs. CI and direct visual/balance review pending. Next Hex-124 additional God Stones.

## Hex-124: additional God Stones

- Hex-123 regression passed (49013153332). Added Second Wind (Vanguard, 2 AP, self, restore up to 2 AP to other living allies capped by apLimit), Gravity Well (Ranger, 2 AP, range 5, clear line, enemies within distance 2 move one hex toward center, nearest first then ID, empty non-wall destinations reserved deterministically, no impact damage), Rebirth (Geomancer, 2 AP, range 3, first fallen ally returned at ceil(maxHP/2), zero AP/reserve, empty non-wall target, clears stale status). Existing outcome rules apply; cannot revive after defeat. Divine Intervention showcase, action icons, divine casting accents and eight particle cap. New runs godCatalog:2 choose among six God Stones; older runs retain three; same 1% roll, boss gating and ownership limit. Authored regression for abilities, preview parity, state validity and catalog versioning. No bespoke animation or visual review yet; CI pending. Next Hex-125 bespoke God animations, then Hex-126 effects/audio. Verify revived miniature/roster presentation and self-target usability in browser; no claim of direct playtest.

## Hex-125: divine animation profiles

- Hex-124 final regression 49013962536 still queued at check; not verified. Six unique presentation timelines 740–1050ms, distinct caster poses, ring growth/contraction/rotation/lift, shared cast sites include displaced enemies/refunded allies. Integrate 2D/3D caster motion, Gravity Well movement after impact and Rebirth visibility/scale/lift from impact, existing reduced-motion path. Updated UI entry and casting module cache versions. Added pure timing/pose/site tests. No simulation, rewards, saves, new render loop or bespoke particle/audio assets changed. CI pending; browser/device and actual visual inspection remain necessary, particularly revived labels and flat animation composition. Next Hex-126 dedicated divine VFX/audio and lighting.

## Hex-126: divine audiovisual signatures

- Hex-124 and Hex-125 final regression runs 49013962536 and 49014387215 queued at initial check, not verified. Added hex-divine-fx.mjs: six distinct bounded 8–12 particle trajectories centered on selected target, shared 2D/3D sampling, temporary existing key-light intensity accent up to +0.32 times base, restored after action, reduced-motion bypass. Ten synthesized sound definitions, two scheduled accents per God cast, existing voice cap/mutes retained. Updated UI/view/audio cache revisions and added pure bounds/audio tests. No new render loop, combat rules or save changes. Dedicated particles are additional to existing generic/environment budget; measured performance and direct visual/listening review pending. No per-site dynamic lights or dedicated trail meshes. Next Hex-127 encounter-specific tabletop scenery; resolve queued CI failures if any before further expansion.

## Hex-127: encounter-specific peripheral scenery

- Hex-124 final regression passed (49013962536); Hex-125/126 queued at check (49014387215,49014738431). Five stable authored tabletop themes: wetland, ruins, crystal, fortress, highland fallback. Encounter ID determines palette and deterministic prop sequence, not mutable terrain. Add procedural reeds/pools/timber, columns/rubble, geodes, battlements/crates, pines/shrubs/boulders; retain obelisks/crystals/ruins. Existing eight-site cap and >.9 center clearance, only non-AR 3D plinth, decorative geometry excluded from tile raycast. New tests cover all encounters at actual .62 hex scale. Cache entry revisions updated. No simulation/save changes. CI, direct screenshots and device performance pending. Next Hex-128 environmental visual identities on playable terrain, preserve tactical surface readability.

## Hex-128: playable battlefield environmental identities

- Hex-125/126/127 final regression runs queued at check (49014387215,49014738431,49015259613). Added five encounter-stable environmental palettes using tabletop identity: grass blend 30%, mud/water/wall cap blend 48%, cliff side/strata blend 32%, existing edge and texture semantics retained. Both flat and 3D terrain use theme; old surface transitions use same theme. Existing key/fill light colors vary by environment without new lights or intensity changes. Updated cache entrypoints. Added tests for deterministic colors, distinct grass elevations, preserved texture/edge semantics and bounded colors. Existing vegetation/wall meshes unchanged, no new effects or simulation/save changes. CI and direct visual/color readability review pending; next Hex-129 build diversity and Stone synergies.

## Hex-129: cross-class terrain sets

- Hex-128 final regression queued at check (49015521797); earlier outstanding runs not confirmed in this pass. Added Siege Engineers (breachstone/sapperboltstone/ridgeweavestone: +1 Sapper Bolt and Ridge Weave range), Watershed (causewaystone/washoutstone/equilibriumstone: +1 Washout and Equilibrium range), Fieldworks (barricadestone/trenchstone/ability-anchor: +1 Trench Shot and Anchor range). Each requires one Stone from each class; existing set/preview/reward infrastructure, no AP/damage changes or new state. Three normal Build Lab presets and regression tests for completion, missing components and unchanged cost/damage. No new conditional sequencing bonus or measured dominance audit; direct playtest and CI pending. Next Hex-130 cumulative validation and presentation performance; prioritize outstanding checks before more content.

## Hex-130: cumulative stabilization

- Hex-125/126 final regressions passed (49014387215,49014738431); 127/128/129 queued at check (49015259613,49015521797,49015828531). Fixed duplicate environment declaration in 3D draw introduced by Hex-128, renamed palette binding. Reserve divine particles within existing generic budget (desktop max 12, coarse max 8), total generic+environment+divine remains 70/40; diagnostics now count divine particles. Cache refresh for entrypoint/view/combat/build modules. Added node syntax checks of browser entrypoints and combined budget tests. No measured FPS, browser playtest or new CI results yet. No mechanics changes. Next prioritize complete cumulative CI and direct gameplay/visual verification, including pending boss balance study; do not treat implementation cycle as validated release.

## Hex-131 / 131B: selected hero HUD and browser regression

- User screenshot showed vertical AP and cramped identity. Hex-131 CSS uses full-width three-column grid, expanded portrait/identity/health, nowrap AP, responsive compact variants. Browser run 49016878788 passed initial desktop 3D loading but failed HUD assertion; previous test enforced HP below name on desktop. Hex-131B replaces that assertion with geometric checks of horizontal AP, identity separation, health track width and containment across existing desktop/portrait/landscape matrix. Hex-127 regression passed (49015259613); 128–131 final regression queued at check. Browser rerun pending; no direct visual confirmation. Next Hex-132 boss encounter balance after validation.

## Hex-132: first boss targeted solvability study

- Added tools/audit-hex-bosses.mjs and .github/workflows/tactical-gym-boss-study.yml: Iron Warden vs Rust Warden, four controlled synthetic starting conditions (fresh, attrition, casualty, counterplay), baseline/preserve policies, 16 configurations, width16/depth64/40000 nodes, replay parity. These are isolated encounter states, not actual expedition checkpoints or observed player difficulty. Rust Warden starts in elevated mud, reduces direct damage by 2 while in mud, 18 total enemy HP. No production balance change pending evidence. Hex-131B browser run 49017026414 in progress at initial check. Next inspect study and browser results, add actual expedition checkpoint replay before tuning if needed.
