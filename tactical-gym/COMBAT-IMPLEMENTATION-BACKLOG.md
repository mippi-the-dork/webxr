# Tactical Combat Review — Implementation Backlog

C01–C12 establish a deterministic diagnostic baseline, not a claim that all combat is balanced. Keep the existing tests and compare matched scenarios when changing gameplay. Avoid broad stat inflation or changes to enjoyed encounters without evidence.

## Verified findings
- C01: across 266 sampled states, Shove opened 0 allied attack targets and removed 49; Raise opened 67 and removed 309; Lower opened 28 and removed 218. This excludes improvements to existing damage, defensive value and multi-turn setup.
- C02: Guardian and Sentinel both unlock Guard; Scout and Pathfinder both extend Reposition, Pathfinder also unlocks Leap. Conditional effects were not exhaustively measured.
- C03: Lunge and Strike shared 15 identical recorded outcomes, Lunge had 35 unique targets, Strike none. Scout Reposition and Move shared 2,123 identical recorded outcomes; Reposition had 1,924 unique targets, Move none. Reposition and Leap each had unique targets. Volley lost all ten sampled equal-AP damage comparisons; deliberate clustered targets still needed. Riposte needs healthier targets.
- C04: 1,585 terrain actions sampled; allied immediate damage improved 13 times, worsened 41; mobility improved 28, worsened 142; attack access improved 9, worsened 62; enemy damage potential decreased 51, increased 81. Not a measure of best intentional terrain choices.
- C05/C08: Fallen Architect's legal damaging Lower fallback eliminated 14/34 sampled waits, retaining 15 Raise decisions. Dedicated regression passed. Earthbinder waits increased after the fix, without legal safe movement or damaging attacks in those states.
- C06: Sentinel/Shade produced +12 total interaction damage across eight configurations; four other pairs showed zero damage/healing interaction. One enemy phase only.
- C07: objective-aware policy won 10/10; damage-first 6/10. Escort, construction and demolition could be completed on round 1 without HP loss. Capture, patrol, construction and demolition punished ignoring objectives even after killing every foe.
- C09: one seed, synthetic economy, two early boss layouts. Specialist/collector produced identical outcomes. All three milestone-12 builds lost to Titan, baseline won. Milestone-36 risk build won both bosses round 1 at 29 HP. Actual late bosses and more seeds needed before balance changes.
- C10: 12/12 wins, damage began round 1, cleanup 0–1 rounds. Terrain build averaged 2 rounds and 22.25 HP versus base 2.75 and 18.5 HP. No broad pacing change justified.
- C11: contextual damage components, invalid target reasons, lane changes and selected impact events added to shared ability panel. Browser layout/keyboard/mobile validation outstanding; verify cache version and event handling. Do not add a permanent panel.

## Implementation sequence
| ID | Priority | Task | Acceptance |
| --- | --- | --- | --- |
| I01 | High | Ability redundancy: Ranger Move/Reposition and Vanguard Strike/Lunge | Audit Stone hooks, action costs, routes, targeting, tutorial and legacy compatibility. Consolidate redundant choices only where mechanically equivalent for the current build; preserve unique effects. Regression tests for base and modified builds. |
| I02 | High | HUD feedback hardening | Verify both views and keyboard targeting, invalid-to-valid transitions, clearing on cancel/commit, damage components, layout and cache invalidation. Avoid permanent layout expansion. |
| I03 | High | Objective layout resistance | Review Escort, Stoneworks and Hillfort first-round completions. Preserve objective-first victories and alternate routes; avoid forcing elimination. Verify manual solvability and matched policy results. |
| I04 | High | Late-game boss relevance | Compare earned inventories from multiple seeds against actual late bosses, including full legal action policy and AP refunds. Isolate source of round-one wins before tuning. |
| I05 | Medium | Conditional ability differentiation | Deliberate clustered Volley and high-HP Riposte fixtures; compare costs, positioning and utility. Tune only if meaningful niches fail. |
| I06 | Medium | Job overlap | Compare Guard variants and Scout/Pathfinder including conditional effects. Preserve meaningful build identity and prerequisite paths. |
| I07 | Medium | Terrain and squad cooperation | Test deliberate multi-turn terrain setups and existing target damage changes. Prioritize communication and authored opportunity before damage buffs. |
| I08 | Medium | Enemy cooperation and navigation | Investigate safe lateral routes, Sentinel holding behavior, supporting Earthbinder interactions and defensive synergy. Preserve intended role behavior. |
| I09 | Medium | Regression and player-facing verification | Full simulation and interface workflows, actual browser testing both views, save compatibility, objective completion and build-specific action preview parity. |

## Guardrails
- Existing player saves must remain usable; gate mechanical changes by rules version if needed.
- A weaker immediate damage choice is not automatically bad AI or bad design.
- Do not equate heuristic simulation results with player behavior.
- No blanket nerfs to earned builds, enemy HP inflation, board-size reductions or extra HUD panels without evidence.
- Tests passing in logs before workflow cancellation are distinct from a successful workflow conclusion.
- Existing diagnostics reside primarily in tests/hex-build-rewards.test.mjs; log tags HEX_HERO_IDENTITY, HEX_JOB_IDENTITY, HEX_ABILITY_REDUNDANCY, HEX_TERRAIN_OPPORTUNITY, HEX_ENEMY_BEHAVIOR, HEX_ENEMY_SYNERGY, HEX_OBJECTIVE_QUALITY, HEX_LATE_POWER, HEX_COMBAT_PACING.


## Stabilization checkpoint
- I01–I07: accumulated regression at commit 18c667d passed 508/508. I08 code was included; dedicated obstruction fixture added subsequently.
- I03: Courier Crossing now requires more than two base Geomancer moves. Objective policy won round 2, 6 squad AP, 23 HP, one enemy surviving; damage policy eliminated enemies but timed out. Retain revised layout.
- I04: six inventories from seeds 17/43/211 at battle 32, two final bosses, all 12 victories in 2–5 rounds; no first-round victories, six no-loss victories. No blanket boss/Stone adjustments.
- I05: controlled Volley damage 2/4/6 versus two shots 6; completed set 4/8/12. Riposte 4 versus Strike 3 when attacker has less HP, otherwise 2; completed set 8/4 respectively. Retain Riposte. Revised player Volley base damage 3, Storm Volley +1, Arrow Storm set +1 range instead of damage; completed damage ceiling unchanged. Enemy Volley unchanged. New assertions pending CI.
- I06: Guardian gains +1 Strike against enemies adjacent to another living ally; Scout gains +1 Move range stacking with Trailblazer. Previous suite passed.
- I07: predictive cooperation feedback uses simulated combo changes and legal follow-up check. Previous suite passed; visual verification outstanding.
- I08: advancing enemy safe detour checks next movement reach, excludes stationary Sentinel. New controlled obstruction regression pending CI.
- I09: latest verified baseline 508/508, 276.434 seconds simulation suite (includes extensive design studies; not a runtime benchmark). New balance and navigation assertions pending. Browser smoke and encounter/design audits passed on earlier navigation commit. No manual browser validation claimed.


## Encounter and Content Quality: integrated checkpoint (Q01–Q10)

Last fully confirmed regression: 511/511 at Q01 commit 6811e33 (includes Volley and enemy navigation). Catalogue: 104 encounters, 55 combat and 49 objective, 59 objective/composition signatures, 17 combat encounters with two Bulwarks and a Marksman. Q02 onward not fully validated.

- Q02: bounded opening/advance terrain opportunity diagnostic, pending full results.
- Q03: layout version 5 changes Quarry, Causeway, Terraces, Redoubt, Citadel enemy compositions. Verify actual version-4 geometry, health, save compatibility and version-5 roles; brief descriptions currently shared.
- Q04: objective comparison expanded to 100 simulations; partial logs identify Long Road (both policies courier defeated R1), Citadel Gate and Oracle Hunt (both policies defeated), Extraction and Last Bridge (objective policy wins R1 at 29 HP). Prioritize paired base/stage-build retests rather than blanket balance changes.
- Q05: signature displacement selection for Worldbreaker, Last Titan, Gravel Lord and Obsidian; dedicated flat-ground fixture and 44 boss simulations pending.
- Q06: 144 synthetic route paths across 12/24/36 lengths; repetition and exposure results pending.
- Q07: contextual condition selection, no-op filtering, preview consistency; new-run flag; verify actual difficulty and performance.
- Q08: 72 synthetic reward paths, 1728 decisions; timing, exposure and recovery trade-off results pending.
- Q09: review recovery, failure/success feedback loops. No balance changes.
- Q10: identified 5-minute workflow timeout from actual YAML and logs. Split regression into complementary functional (10 minutes) and design-study (30 minutes) jobs at 6d59817. Both execute on push and manual dispatch. No tests removed. Test-name classification should be reviewed when adding more costly studies.

### Next stabilization acceptance criteria
1. Obtain completed functional and design jobs; report failures and fix before additional feature expansion.
2. Verify Q03 layout version 5 and Q07 condition compatibility, preview and runtime cost.
3. Extract Q02, Q04, Q05, Q06 and Q08 structured diagnostic rows.
4. Revisit Extraction, Last Bridge and Long Road with actual legal routes and stage-appropriate Stone builds. Preserve objective semantics and historical layout versions.
5. Review boss ability utilization, repeated encounter signatures and reward timing from measured outputs.
6. Run browser smoke tests against the latest gameplay commits; manual browser visual review remains outstanding.

Do not treat synthetic paths or greedy policies as human playtest evidence. No new mechanics or catalogue expansion needed before closing these gaps.


## S01–S02: verified results and action priorities
Run 49415030343 succeeded: functional job 152100203597 (518 passed, 355.043 s), design job 152100204143 (153 passed, 312.719 s). Counts overlap; do not sum as unique tests. Node explicit skip filter replaces negative name matching in 522d746 to avoid matching parent file names and running descendants inadvertently. New split pending validation.

- Terrain: 104 encounters, 287 samples, 17,902 legal actions. Damage gains in 100, new attacks 50, safe routes 37, closed enemy lanes 65; shoves displace in 67, fall in 12, collide in 38. Only siegekeeper no sampled terrain benefit. Retain terrain mechanics.
- Objectives: 43/50 objective-policy victories vs 16/50 damage-policy victories including ridge control. Objective failures longroad, citadelgate, oraclehunt, triad, farhaven, threepaths, riftpatrol. First-round objective victories pilgrim, extraction, lastbridge, lostcourier, farstones and ten terrain missions (all except stoneworks/hillfort). Prioritize premature no-response victories, preserve earned specialized shortcuts. Investigate farhaven/threepaths/riftpatrol after elimination to distinguish route/policy stall from geometry. Do not infer impossible from greedy loss.
- Bosses: worldbreaker shove observed both configurations; thunderhand volley five times base; fallenarchitect lower both; oathkeeper brace both; miresovereign bog base. Gravelord no attacks, five waits both; lasttitan no attacks both; riftwarden 12 waits base. Investigate reachability and movement, not damage inflation. Stage snapshots are not earned inventories.
- Routes: average composition repeat first vs variety 12:5.25/2, 24:8.5/2.8125, 36:7.375/1.625. Grand variety policy elite average .0625 vs seeded 2.375; first option always zero by slot rules. Need matched variety+elite policy before changing route system.
- Rewards: specialist Job acquired 5/8,7/8,8/8 at 12/24/36; branch 3/8,5/8,8/8; set 8/8 each. Short Job first battle [4,4,12,4,null,null,12,null], mean exposure 3. Recommend first-boss eligible Job offer when no Job owned (not forced acquisition), preserve offer count and eligibility. Verify effect against other policies and starting Job selections.
- Conditions: 208 samples excluded vigor 208 (full health), dry 126, fortified 30, clear 8. Retain effective filtering; measure actual route cost.
- Composition: 61 signatures vs 59, 12 triple conventional combat vs 17. Retain pending matched difficulty checks.

S03 priority: versioned layout corrections for terrain workload and extraction/escort, controlled legal first-round completion checks, stage-build retests. S04 investigate boss traversal/AI. S05 compare route variety with elite incentives. S06 investigate early Job opportunity and recovery. S07 full integrated functional, diagnostic and browser checks. No blanket stat scaling.


## S05-A — Base squad identity contract

Climb is shared recovery, not a fourth combat identity. Keep its two-AP cost and preserve cheaper specialist routes.

| Hero | Primary contribution | Secondary contribution | Intended limitation |
| --- | --- | --- | --- |
| Vanguard | Close-range pressure and forced displacement | Move allies or enemies into favorable positions | Must establish reachable adjacent contact |
| Ranger | Ranged damage and efficient traversal | Exploit openings created by allies | Requires a firing lane; lower base HP |
| Geomancer | Modify elevation and create or deny access | Enable allied attacks and protect positions | Fixed terrain limits control; baseline direct attack is a last-survivor fallback |

S05-A acceptance: verify each base kit retains its exclusive tools, common traversal does not replace specialist traversal, and a solo Geomancer retains the existing emergency attack under current rules. No stat changes justified by this contract alone.

S05-B: review Move/Reposition in light of universal Climb and existing Scout/Pathfinder hooks; measure route outcomes (destination, damage and AP), not just target overlap. Prefer avoiding redundant presentation over removing mechanical choices. S05-C: deliberate cooperation fixtures, including elevation access and friendly Shove, before any numerical buffs.


## M — Battlefield spatial diversity initiative

Requested direction: use board size, irregular silhouettes, interior missing cells, and independently authored player/enemy deployments to create distinct tactical problems. Pause S05-E4 until foundational spatial work is validated.

Dead tiles are absent axial coordinates, not walls, mud, water, or height -2. Existing makeHexBoard and movementRoutes already support sparse geometry. Ordinary movement and Climb cannot traverse a missing cell; Raise/Lower cannot target it. Existing ranged line checks may cross empty space and Leap can cross gaps to a legal landing. Existing shoveLanding treats any absent destination as an edge; preserve its current damage/non-displacement semantics initially, and verify that previews explain both internal and external edges. Do not introduce falling into the void or construction of new tiles without a separate design decision.

M01: audit current spatial utilization, ring occupancy, deployment separation, objectives, and existing sparse geometry tests.
M02: authoring contract for optional omitted coordinates and per-hero spawn/facing; validate duplicate/out-of-bounds/missing coordinates, walls, occupancy, objective and deployment validity, connected conventional traversable topology. Preserve old coordinate ordering and saved layout versions.
M03: renderer, hit testing, overlays, camera framing, edge effects, AI pathfinding, LOS and displacement regressions on sparse boards in both 2D and 3D.
M04: compact maps and asymmetric close-range deployments.
M05: irregular silhouettes, internal voids, chokepoints and alternate routes.
M06: large maps with separated threats, distributed objectives and split squad deployments.
M07: versioned encounter candidates; use matched bounded policies and human playtest before replacing existing layouts.
M08: expedition size/shape/deployment distribution, performance and compatibility validation.

All campaign encounter layouts must have connected conventionally traversable terrain. Disconnected islands are excluded as a design requirement, not merely an initial implementation restriction. No hero should become functionally irrelevant because of map topology. Do not require Leap, optional Stones, ranged attacks, or a particular surviving specialist to reach another region. Avoid adding new mechanics solely to justify map shapes. A missing tile should create a decision, not an unavoidable stall. Connected topology is necessary but not sufficient: verify baseline melee access under actual elevation and movement rules, including universal Climb, and ensure narrow passages do not create persistent inaccessible enemy positions. No broad layout replacements before validation.


### M09 — Route intelligence and concealed encounters

Provide a compact, accurate 2D battlefield preview on ordinary route cards, with optional enlarged inspection. Derive from the actual conditioned routePreview battle, not a separately authored approximation: playable coordinates, omitted cells, elevation, walls/surfaces, hero and enemy starting positions, objective sites. Use existing game visual language and readable symbols, not color alone. Summarize objective, footprint size, topology, deployment, traversal and enemy pressure using short mechanically grounded keywords. Keep reward and condition information already present. Prefer a small number of differentiating tags over exhaustive tags. Show actual tile count separately from footprint radius where useful.

Bosses and explicitly designated mystery/special encounters conceal spatial preview and deployment details. Use a generic silhouette/question mark independent of actual geometry. Do not leak hidden map size, shape, starting positions, enemy composition or terrain via tags, tooltips, accessible labels, enlarged preview, or existing route intelligence panels. Preserve public boss name, objective where known, encounter classification and reward stakes. Distinguish unscouted information from missing data; no requirement to conceal the entire encounter identity. Ordinary elites remain scouted unless explicitly designated otherwise.

Audit current route UI before implementation; reuse routePreview and existing battle preview rendering where possible. Add a presentation-level visibility contract and regression coverage for normal, conditioned, sparse, and concealed encounters. No changes to actual route RNG, combat state, reward eligibility or save formats solely for preview. Integrate with M02/M03 as soon as sparse geometry is available; polish at M09.

M03-C presentation decision: remove the continuous decorative plinth, trim, board-wide shadow plane and off-board plinth props for all battlefields, not only sparse maps. Retain individual terrain geometry, on-tile art and contact shadows. Use consistent playable-space representation across 2D, 3D and AR.


### M11-B — Spatial initiative checkpoint

Verified at fe940a3: functional workflow 49616345974 and browser workflow 49616346030 succeeded. The desktop/mobile route intelligence and inspection fixtures passed, including unchanged save bytes, focus restoration, identical concealed SVG and no hidden enemy facts. Actual screenshots reviewed from artifact 16917131421: desktop route cards have aligned maps and mobile inspection has its return control above the map. Human balance testing remains outstanding.

Version 11 is the default for new expeditions; old saves retain their layout version. Accepted layouts: Stone Alley tuned (19 tiles), Refuge tuned (19), Broken Well initial irregular (34), Three Paths initial irregular (28). Preserve the earlier versions and experimental controls. Four unresolved candidates remain experimental: Iron Bridge (no verified victory within tested budget), Storm Court (tuned opening exposure increased), Outer Watch (tuned victory with Ranger lost), Far Haven (no verified victory within tested budget). Refuge exposes Vanguard to lethal idle-phase damage; Three Paths initial winning replay left Geomancer at 1 HP. Review under human play and stage-appropriate builds before further replacement. Do not equate search misses with impossibility.

Presentation follow-up: identify priority-target units explicitly on assassination route miniatures, using the actual objective target and the existing combat-view outline convention; verify no hidden disclosure. Keep normal route choices and reward stakes unchanged. Compact preview text on large boards remains a usability calibration item. No full campaign human playthrough or AR-device validation claimed.

Return to S05-E4 strategic decision fatigue after this bounded presentation follow-up. Continue separating synthetic decision frequency from actual player fatigue. Keep costly matched planner diagnostics out of routine functional CI once fixed replays cover accepted layouts.


## S05-E4B — Decision classification and acceptance contract

E4A workflow 49622870142 passed. 24 synthetic expeditions, 576 stages. Means by length 12/24/36: baseline interactions 23/65/98; attrition with purchases 23/68.75/104; redundant Recover full health 12/24/36, attrition 4.75/11.75/18.5; forced routes 3/2/0; leave-only camps under attrition 0/3.25/3.25; purchases 0/3.75/6. All reward screens had a Stone or useful recovery. These are structural opportunity counts, not observed fatigue. Prior meaningful counter omits paid purchases and counts terminal rewards separately; do not interpret remainder as wasted actions.

Priority E4C: presentation-only filter Recover when rewardPreview(recover) and rewardPreview(skip) yield identical per-hero HP, retain all mechanical offers, RNG, reward history and old saves. Keep Skip explicit, never auto-claim a Stone. Test full health, damaged hero, boss automatic heal/revival, final battle, short and extended rules. No suppression of a useful recovery.

Priority E4D: auto-record Leave only when current campOptions is exactly [leave], using existing chooseCamp and persistence before rendering route cards. Reevaluate after independent merchant purchase; never skip available activity or purchase. Preserve camp history and seeded route state; verify resumed saves and legacy behavior. No new screen for empty camp.

Single-option route is a meaningful briefing/commit boundary even without branching; retain player-controlled entry and inspection, label as Continue/Enter encounter rather than Choose route when appropriate. No automatic combat entry. Terminal reward may affect collection/profile or final build review; audit those effects before changing. No broad reward/camp frequency changes. Treat optional inspection and loadout review separately from mandatory screen progression. E4E reduce repeated text and administrative confirmations only after evidence. E4F verify actual UI transition count, not just mechanical opportunities.

### S05-E5C — First boss specialization experiment
E5B verified workflow 49656467948: retained exposure equals potential exposure in sampled policies (which avoid lost actions/sets); first boss Job offer only 1/4 seeds per policy and length. Experimental firstBossJob=1 reserves a same-hero slot after build-aware selection at stage 3 only, if no Job owned or offered. Preserve offer count, Skip/Recover, eligibility and existing Job offers; minimize displaced set affinity. Flag not enabled by newExpedition, no existing saves changed. Compare matched acquisition, exposure, set completion and drought before activation. The replacement can displace a desirable ordinary Stone; no claim of zero opportunity cost.

E5C2: verified experiment workflow 49660891630 / 49660891753 succeeded. Activate firstBossJob=1 on new expeditions only. Specialization policy first Job mean 9/12/12 -> 4/4/4 (12/24/36 battles), sets 1.25/5.25/6.5 -> 1.75/6/6.75, retained ability exposure 55.25/253.75/541.5 -> 50.25/241.5/534.5. Accept the modest ability-exposure opportunity cost in exchange for early specialization choice. General policy first Job observed 0/2/3 -> 1/3/4 out of four seeds; not forced. Preserve baseline diagnostic by explicitly omitting flag. Existing saves continue with prior rule. Human combat balance, broader seed sensitivity, Job branches and set pacing still outstanding.

### S05-E5D2 — Synergy evaluation
Verified regression 49664887967 (S05_E5D). Across general/ability/specialize policies (four seeds each, production firstBossJob enabled), Job branch offers per acquired Job: Classic 10/10, Extended 15/18, Grand 22/22; claims 5/10, 15/18, 22/22. Set completions per started set: 19/35, 61/65, 73/77. Specialize branch offer delays 1.83/1.43/1.33 stages, claim delays 2/1.71/1.56, remaining battles after branch claim 4.67/13.71/22.44. Set exposure 2.57/11.54/21.74; terminal completions 2/2/0. All policies combined terminal completions 3/3/0. Started sets include incidental overlaps; these are not intentional pursuit success rates. First branch offer can occur on a later transaction of the same stage. Jobs acquired near the end are right-censored; no assumption that missing offers reflect a reward-system defect. No paid acquisitions, forced victories, four seeds per group. Decision: retain existing set-affinity and Job-branch offer rules pending time-at-risk analysis and intentional set pursuit; do not guarantee completion or increase slots. Prioritize E5E classification of conditional effects and AP opportunity versus acquisition. Classic terminal completion remains a watch item. No production changes.

### S05-E5F2 — Progression concentration evaluation
Verified regression 49675367019. General policy net capability transition rates early/middle/late: Classic .88/.63/.92, Extended .84/.78/.75, Grand .81/.75/.70. Across all 48 samples worst drought <=3, max new actions per playable transition <=2. Boss unlock shares not consistently higher than boss transition share. Net action/set loss stages zero under policies explicitly avoiding those losses. No evidence for increasing ordinary reward frequency. Retain pacing; monitor Grand late build saturation and Classic terminal unlocks. E5G compares Stone lists to reviewed functional signatures, same-policy seed variation and same-seed policy variation. Signature similarity is not a measure of combat power or proven playstyle equivalence; omitted conditional effects and final rewards limit interpretation.

### S05-E5G2 — Build diversity evaluation
Verified regression 49676086430. All groups (four seeds each) have four unique Stone lists, action sets and reviewed functional signatures. Within-policy functional similarity ranges .40–.44 Classic, .44–.52 Extended, .55–.59 Grand. Ability policy action overlap .56/.74/.85; Stone overlap .15/.39/.48. Shared base capabilities inflate overlap; terminal rewards are not playable. Add acquired-only pre-final-battle comparison before recommending reward restrictions. Functional signature is a partial mechanical inventory, not measured combat behavior or power. Retain existing production rules pending refined result.

### S05-E5H — Targeted improvements and survival sensitivity
Verified E5G2 regression 49676754644. All groups retain four distinct pre-final acquired functional signatures. Within-policy acquired functional similarity .07–.16 Classic, .37–.44 Extended, .47–.54 Grand. Ability-policy acquired action similarity .17/.61/.78. No demonstrated need for mutually exclusive advanced Stones, slot caps or additional guaranteed rewards. Retain first-boss Job reservation and ordinary pacing. Add matched deterministic injury/casualty and survival-priority policy study, including usable ability exposure conditioned on hero survival. Forced victory, no paid purchases or combat solver; compare 24 pairs across two policies and three lengths. CI: move completed E5A/C/D/E/F/G/G2 multi-run studies to existing weekly/manual design job; keep classification contracts and first-boss offer/eligibility contract in routine regression, with E5H temporarily routine until evaluated. This reduces repeated full-run simulations on every push without deleting diagnostic coverage.

### S05-E5I — Integrated validation (partial acceptance)
Verified push regression 49677931176: 579/579 tests passed, 0 failures, 53.428s test execution; scheduled design-studies job skipped as intended. E5H diagnostic passed. Usable exposure baseline/attrition for general policy: 32/18.75, 173.25/150.25, 391.5/333.5 (Classic/Extended/Grand); specialize: 50.25/40.25, 241.5/238.5, 534.5/513.75. First-boss Job offer rate 100% in all groups; specialize first Job stage 4 in all groups. Worst expanded drought <=3. Classic attrition reported zero rescue claims despite six casualty stages on average, versus six/nine rescue claims in longer lengths. Investigate actual camp availability, eligibility, route policy and diagnostic assumptions before accepting recovery balance. Baseline is not necessarily fully healed; casualties are imposed and victory forced, paid recovery excluded, four seeds per group. Exposure measures availability at encounter entry, not combat usage or win probability. Retain production reward rules pending recovery investigation. E5H validated as diagnostic execution; E5I acceptance remains open. CI savings require matched prior runtime comparison; no claim of measured savings yet.

### S05-E5I4 — Recovery balance evaluation
Verified regression 49681059863 (580/580) and experiment 49681994946 (582/582). Single casualty after battle 1/2/3 leaves Classic missing a hero for 3/2/1 subsequent encounters; longer lengths permit immediate rescue. Opt-in classicRecoveryCamp=1 permits only rescue, rest and leave after ordinary victories with injured/defeated heroes; no extra Stone or Salvage transactions. Matched 16 pairs, eight seeds per policy: general usable exposure 14.38 -> 23, specialization 41.5 -> 49.63; unlocks 3.75 -> 4.38 and 8 -> 8.88; sets .88 -> 1 and 1.88 -> 1.63; three rescues per experiment, zero baseline. Casualty-stage count measures persistent absence as well as newly imposed deaths, not actual deaths prevented. Forced victories and scripted attrition do not establish combat difficulty. Favor activation for new Classic runs after presentation/checkpoint contract validation; retain existing saves and avoid new rescue costs pending playtesting. Source review confirms camp grouping uses actual offers and generic transaction previews; browser appearance not yet verified. Added E5I4 checkpoint/presentation regression in ddf5fc2, awaiting execution. No default activation this pass.

### S05-E5I7 — Production verification and closure
Production activation a5234a5 verified: functional run 49687037624, 583/583 passed, 53.443s test execution; browser smoke run 49687037622 succeeded at 1280x800, 390x844 and 844x390. Earlier persistence/presentation contract 49684855116 passed. New Classic runs have recovery-only camps when needed; existing saves preserve prior behavior; Extended/Grand unchanged. Historical E5 samples pin legacy recovery explicitly. First-boss Job reservation and Classic recovery are accepted production changes. No further progression restrictions or reward frequency adjustments justified. E5 implementation complete; remaining acceptance items are dedicated Classic browser fixture (9ce3b95, awaiting execution), visual screenshot review and human combat playtesting. Added mobile rescue/competing treatment fixture verifying actual click, route continuation, reload and no repeat claim. Move completed E5H and E5I3 matched simulation studies to weekly/manual job (53a1cc7); retain direct recovery, checkpoint, classification and eligibility contracts in routine validation. No measured CI credit savings claimed. Retain Grand convergence and Classic terminal reward exposure as playtest questions. Next initiative: consult strategic development backlog and select next unresolved high-impact production risk after final fixture verification.

## S05-E6 — Battlefield quality and tactical agency
E5 closure: dedicated Classic recovery browser fixture passed (49688560318, HEX CLASSIC RECOVERY PASS); all three viewport smoke checks passed. Routine regression 49688597050 passed 581/581 with both matched recovery studies excluded as intended. Screenshot artifact 16948348253 exists; pixels not independently reviewed. Human playtest questions remain, but E5 production implementation and automated acceptance are closed.

Priority: revisit the M11-B unresolved spatial candidates before adding mechanics or expanding the catalogue. Preserve current production layout version 11 and old checkpoints. Do not treat a bounded search miss as proof of impossibility or a casualty as automatic evidence of bad balance.

| Pass | Scope | Acceptance |
| --- | --- | --- |
| E6A | Current spatial candidate inventory and reproducible evidence | Locate exact candidate versions, existing winning traces, stage placement, and current production controls. Separate stale findings from current rules. |
| E6B | Opening threat and agency | Compare Iron Bridge, Storm Court, Outer Watch, Far Haven, Refuge and Three Paths using identical builds, HP, seed and rules; record legal opening alternatives, exposure and objective access. |
| E6C | Recoverability and traversal | Audit connected conventional routes, elevation, melee access, objective deadlines and casualty states; preserve specialist relevance without requiring optional Stones. |
| E6D | Targeted candidate revision | Revise only demonstrated problems using deployment, geometry or terrain before numerical changes. Preserve distinct spatial identities and controls. |
| E6E | Matched combat acceptance | Reproduce legal wins where found, compare multiple policies and stage-appropriate builds, record casualty/HP/AP/round outcomes; do not claim human difficulty from solver results. |
| E6F | Presentation and production acceptance | Verify map previews, 2D/3D rendering, concealed encounters, save compatibility and performance; promote only candidates with sufficient evidence. |

Guardrails: no disconnected islands, no mandatory optional traversal tools, no blanket enemy HP or damage changes, no production layout replacement during inventory. Expensive searches remain scheduled/manual; use compact deterministic contracts for accepted changes. Preserve existing player decisions and encounter-specific objectives. E6 prioritization is a design recommendation based on documented unresolved spatial risks; not a finding that current production layouts are broken.

### S05-E6A — Spatial inventory
Source reconciliation: new expeditions use layoutVersion 11; hex-encounters resolves explicit override before frozen V11, then prior version tables. Experimental constructors in hex-spatial-candidates.mjs retain initial and tuned variants using V10 override. Refuge tuned compact and Three Paths initial irregular are frozen V11; Iron Bridge, Storm Court, Outer Watch and Far Haven remain experimental. Inventory (production/candidate tiles including walls): ironbridge 61/54 elimination; stormcourt 61/61 elimination; outerwatch 61/61 patrol 3 sites/5 phases; farhaven 61/61 rescue Geomancer plus elimination/7 rounds; refuge 19/19 survive 3 phases; threepaths 28/28 patrol 3 sites/5 phases. Iron Bridge production revision uses Sentinel/Hunter/Pikeman, candidate Sentinel/Hunter/Breaker (same 22 total enemy HP), so isolate composition from geometry before attributing outcomes. Storm Court keeps 21 enemy HP; Outer Watch 16; Far Haven 17; Three Paths 11. Refuge V11 uses 15 enemy HP vs original expansion 16; candidate comparison must account for this. Iron Bridge and Storm Court appear in late extended/grand combat pools; Refuge in act-index 1/3/4 mission pools; Outer Watch, Far Haven and Three Paths in Grand objective expansion subject to progression and eligibility. Do not assume a single fixed battle index or build. Current production layouts unchanged. Historical M11-B results are directional, not rerun in this pass. Next E6B compare current V11, V10 historical control, initial and tuned candidate with identical HP/builds, capture exact enemy composition and legal opening alternatives; isolate composition changes separately. No new balance claims.

### S05-E6B5 — Opening diversity acceptance
Verified 49692956315: 583/583 passed, 176.075s test execution. E6B4/5 bounded two-action results, current production healthy/injured casualty-free families: Iron Bridge 37/7, Storm Court 43/43, Refuge 31/2, Three Paths 22/11. Best all-alive HP healthy/injured: 29/19,29/19,23/13,25/15. Best no-Shoot HP: 26/16,29/19,23/9,24/15. Injured Refuge has only two sampled all-alive sequences: repeated Ranger Shoot (13HP) and Vanguard Move + Geomancer Raise (9HP). Prioritize Refuge for deployment/terrain investigation, not global Shoot nerfs. Retain production Iron Bridge and Storm Court over tuned candidates; tuned Storm Court injured has one sampled all-alive sequence, double Shoot. Three Paths tuned increases injured families 11->18 but best HP remains 15; no production promotion without traversal/objective validation. Counts are bounded sequence samples, not probabilities or exhaustive full-turn strategies. E6B diagnostic evaluation complete; E6C next: audit objective routes, conventional connectivity, melee access, movement/AP costs and stage-appropriate builds, then isolate Refuge opening deployment. Keep layout V11 unchanged. Move completed E6B matched single-action and bounded cooperative diagnostics to weekly/manual design job; retain reproducible compact contracts during later revision.

### S05-E6C9 — Refuge candidate acceptance evidence
Run 49703439729: 588/588 passed. Sixteen matched build scenarios all victorious and casualty-free. Production vs combined final HP healthy/injured: base 26/16 vs 29/19; defensive 29/25 vs 29/23; offensive 26/16 vs 29/19; coordination 26/16 vs 29/19. Six improvements, one tie, one regression. Combined retains 19 tiles, moves Vanguard to (-1,-1), removes central wall, unchanged enemies and objective. Static reachable tiles 13/13/13 vs 4/12/12. Coordinated non-offensive search ties control (healthy 11 HP, injured 2 HP); injured defensive-only casualties remain. Synthetic builds not acquisition-frequency evidence. Coordination clears all enemies by round one but survival still waits until round three; base and offensive clear by round two. Investigate empty battlefield resolution as separate objective-rule decision, not a global damage nerf. Prefer candidate for versioned integration after checking layout version, route previews, save compatibility and survival objective semantics. No production change in this pass.


### S05-E6D6 — Refuge production acceptance
V12 Refuge integrated for new expeditions; earlier versions remain frozen. Functional run 49712837362: 591/591 passed. Browser run 49712837533: both V11/V12 Refuge fixtures, 2D/3D, actual route entry, browser save/continue, sparse presentation, route intelligence, responsive audits and startup fallback passed. Screenshot artifact 16960801856 captured; independent visual inspection and human difficulty assessment remain open. Iron Bridge isolated height/composition diagnostic committed 90ba69db16ce47b44ab1a9e0dd635343efadd7a0; results pending.

## S05-E7 — Battlefield and deployment library expansion (requested)
Minimum release target: at least 30 mechanically distinct playable battlefield layouts total, at least 30 distinct player deployment formations, and at least 30 distinct enemy deployment formations, with a larger library welcome where quality warrants. Count existing approved layouts toward the total after inventory; these are separate library-wide minimums, not 30 formations required per map. Formation counts are meaningful relative deployment patterns, not merely different absolute coordinates, recolors, rotations, mirrors or enemy substitutions. Track enemy composition separately from enemy deployment. Only count configurations that are reachable in intended production campaign pools; do not count historical versions or unaccepted prototypes toward the target.

| Pass | Deliverable |
| --- | --- |
| E7A | Inventory actual production layouts, archetypes, objective compatibility, player/enemy formations, effective spatial diversity and campaign exposure; establish remaining gap to 30+ for each library. |
| E7B | Formalize archetype constraints from E6 findings: size/shape ranges, elevation, walls/dead tiles, crossing width/alternatives, deployment spacing, opening pressure, melee access and objective routes. |
| E7C | Generalize deterministic offline variant generation and validation. Reject illegal/overlapping spawn positions, disconnected islands, required optional mobility Stones, inaccessible objectives and hero-excluding geometry. Maintain difficulty bands rather than identical scores. |
| E7D | Generate and curate distinct layouts and formations in batches; validate compatible layout/formation/composition/objective tuples with matched healthy/injured squads, stage-appropriate builds, multiple policies and replayable evidence. |
| E7E | Freeze accepted variant IDs and versioned data, integrate seeded route selection, meaningful preview keywords and exact preview-to-entry parity; preserve legacy saves/replays, hide boss/special encounter previews. Do not blindly cross-product formations with incompatible maps. |
| E7F | Audit count targets, meaningful encounter diversity, route repetition, campaign distribution by length/biome/stage, performance, 2D/3D and human playtest requirements. |

Use offline curated variants rather than untested runtime generation as the initial implementation strategy. Prefer existing mechanics and substantive tactical differences. Run expensive generation and design studies manually/scheduled rather than on every push; keep fast deterministic production contracts.

## S06 — In-game UI/UX deep dive and redesign (requested)
Goal: reduce simultaneous information density and the web-page-like appearance; deliver a cohesive game HUD that foregrounds tactical decisions and preserves battlefield visibility. This is a dedicated redesign workstream, not merely visual restyling or making text smaller. Begin UX inventory/design foundations alongside battlefield planning; schedule implementation as dedicated passes after current E6 targeted acceptance, coordinated with E7 preview requirements.

| Pass | Deliverable |
| --- | --- |
| UI-A | Inventory every combat HUD, route, camp, reward, inspection, journal and settings element. Classify always-visible vs contextual vs on-demand vs remove/merge. Audit real screenshots and viewport occupancy, decision relevance, duplicated info, interaction costs, accessibility and input modes. |
| UI-B | Establish visual hierarchy and game UI design system: compact HUD clusters, coherent iconography, information grouping, typography, spacing, states and motion; favor battlefield as primary focus. Avoid dense webpage cards, repeated section headers, oversized containers and permanent explanatory text. |
| UI-C | Prototype combat HUD: turn/round/objective, selected hero, HP/AP, action categories, target preview, threats, enemy intent, status effects, elevation and terrain. Keep critical information glanceable; reveal details on demand. |
| UI-D | Advanced in-game hover tooltips: consistent anchor/placement, concise title and icon, rules, costs, damage/range/requirements, current modifiers, relevant contextual predictions and comparison; progressive detail where useful. Avoid tooltip flicker, obstruction of target/board, clipping and interaction conflicts; no essential information available only through mouse hover. Support keyboard focus, touch tap/long-press or explicit inspection and controller-ready focus semantics. |
| UI-E | Apply design system to route previews, rewards, camps, shops, character/Stone inspection and journal. Preserve meaningful route intelligence and deliberate concealment of bosses/special encounters. |
| UI-F | Implement and test iteratively across desktop, mobile portrait/landscape and both 2D/3D; verify input parity, readability, contrast, focus, touch targets, accessibility, responsive behavior, no accidental actions, information discoverability and save/campaign compatibility. |
| UI-G | Human usability/playtest review: measure battlefield visibility, redundant permanent elements, information retrieval steps, ability/intent comprehension and action errors; iterate before production sign-off. |

UI principles: always display what is needed for the current decision (turn state, objective, selected action/hero, critical health/AP and actionable threats); use icons for recognizable recurring concepts, text for ambiguity and exact values; tooltips enrich rather than replace essential cues. Do not simply hide problems in hover or remove necessary information. Preserve game mechanics and existing player-facing functionality unless a deliberate redesign decision is recorded.


### S06 — Global decision-first information policy (user clarification)
Design the default presentation for an experienced player making rapid decisions. Show the minimum information necessary to identify, compare and commit to a choice without opening a tooltip. Provide substantially richer, accurate contextual details through a consistent advanced tooltip/inspection system across the entire game, not only combat. This is progressive disclosure, not deletion of information or hiding material costs, risks, restrictions or consequences.

| Surface | Default decision layer | Advanced inspection layer |
| --- | --- | --- |
| Expedition routes | Compact actual map preview (except intentionally concealed encounters), objective, recognizable threat/terrain/condition icons, meaningful reward and risk differences | Exact deployments, relevant enemy capabilities, terrain/condition mechanics, objective details, reward rules and contextual implications, respecting concealment |
| Stone rewards and shops | Stone icon/name, rarity, hero, concise mechanical effect, price or trade cost where applicable, eligibility and meaningful build compatibility cues | Full effect, trigger/conditions, exact values, ability statistics, prerequisites, synergies, set progress, current-build implications and trade consequences |
| Rest areas, camps, merchants and events | Available choices, cost, affected hero, immediate outcome (e.g. HP before/after), availability and irreversible consequence cues | Full rules, restrictions, affected resources, alternatives, reasons for unavailable choices and relevant downstream effects |
| Combat | Objective/round, HP/AP, action icons, actionable threats and targeting consequences | Ability rules, range/height/target constraints, damage breakdown, active modifiers, enemy intent and status/terrain interactions |
| Character, inventory and journal | Fast scan of identities, key stats, equipped/acquired items and collection status | Detailed stats, rules, unlocks, build relationships and reference information |
| Settings, dialogs and other screens | Clear control labels, current state and immediate consequences | Explanatory detail where useful; do not make critical confirmation information hover-only |

Global UX acceptance: experienced players can compare normal options rapidly without inspecting every tooltip; novices can discover and inspect mechanics without leaving the decision context. Use iconography consistently with accessible names, compact numbers and short meaningful keywords; do not substitute ambiguous icons for essential meaning. Avoid duplicating the same information in cards, headers and persistent description panels. Tooltips anchored to the inspected item, stable, viewport-aware, non-obstructive, available via keyboard focus and touch inspection; inspection must never accidentally commit a choice. Derive live values from authoritative game rules, not duplicated hardcoded descriptions. Maintain concealed information and explicit confirmation for irreversible decisions. Audit every game screen against this policy, including non-combat expedition decisions, during UI-A through UI-G.

### S05-E6D12 — Iron Bridge disposition and Storm Court investigation
Iron Bridge production V12 retained. Irregular candidate with adjacent +1 step preserves Hunter +2 and restores static melee access 3/3; opening injured casualty-free families improve 7 to 28. Full matched run 49716608027: production 10 victories/2 defeats, step 5 victories/7 unresolved, step+production composition 5 victories/6 defeats/1 unresolved (12 each). Approach-aware continuation recovered 3/7, all with Ranger alive. Final run 49720804002 passed 589/589, but further bounded full-turn search recovered 0/4 remaining Ranger-dead states despite estimated one movement action to legal Strike. This is insufficient acceptance evidence, not proof of impossibility. Archive candidate as a Crossing archetype experiment, do not promote; retain evidence for E7. Avoid single defended approach dependency and test casualty resilience, terrain changes, and engagement cost, not only initial connectivity. Move completed stalled-state search to scheduled/manual diagnostics. Next Storm Court: preserve production opening advantages; isolate adjacent elevation changes in production geometry before considering deployment or composition changes. E6D12 traversal experiment committed 9297d5d9dfd4ecd9d121c2bbe99824624fb05a75; results pending.

### S05-E6D24 — Storm Court closure, patrol disposition, final rescue investigation
Storm Court V13 accepted for automated production use: only (3,0) changes to +1, prior layouts preserved. Across 12 matched full encounter simulations production 6 victories/0 defeats/6 unresolved, preferred step 9 victories/1 defeat/2 unresolved; casualty-free victories 1 vs 8. Increased opening exposure and mixed defensive/offensive results remain human playtest requirements. Functional 592/592 and V12/V13 browser entry/render/save passed (runs 49739583397, 49739583447); screenshot pixels not independently reviewed.
Patrol static run 49740453490: all six configurations permit all seven surviving hero subsets to cover all three sites within five rounds under optimistic independent movement; solo earliest 3 rounds except Outer Watch perimeter Vanguard/Geomancer 4. Live run 49742088951: Outer Watch production 4/4 victories, mean 4 rounds, 2 casualty-free; initial/tuned 4/4 each all round one and casualty-free. Retain production, archive perimeter experiments for E7; avoid trivially adjacent deployment-to-site assignments, distinguish theoretical accessibility from meaningful objective pacing. Three Paths production/initial 3/4 victories vs tuned 4/4, all variants 3/4 casualty-free; objective-focused injured tuned recovered with Ranger 1 HP in round four versus defeat. Tuned candidate changes only three elevations. Advance to final build comparison, not yet promote. Commit 719af1863101f451d5f49a3b6b63806d664cf24d adds 12 matched Three Paths build simulations and 12 matched Far Haven rescue simulations with explicit extraction and elimination scoring; results pending. E7 and decision-first UI roadmap remain unchanged.
