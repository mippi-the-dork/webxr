# Scoop Loop development handoff

## Baseline
- Production recovery merge: 5351fdfee9f00de9ab0b258c01db56535e0ce39e (PR #2).
- Recovery head 48ea339fef6d5227fe9f3c1945eff0bc1ce798f5 passed push and PR CI (runs 48489559796 and 48489565942). Syntax, unit/simulation and browser startup jobs passed. Live Pages deployment and full guided lesson interaction remain unverified.
- Two missing body properties in guided-tutorial.mjs caused startup failure; both corrected. Do not reintroduce the defective source.

## Current gameplay and direction
- Ice cream stands serve cones on four repeating beats. Placement/coverage, recipe order, speed, cherry protection, conflicts, and Unscooper interactions drive puzzles. Maintain existing campaign and creator behavior, saves, original logo, AR/non-AR support.
- Campaign: 10 levels, five orders each. Build a Park supports custom orders, verification, mastery and sharing.
- Guided practice: spotlight relevant controls/tiles, restrict interactions to required steps, animate pointer/tap, pause production at meaningful events, use short readable instructions, allow lesson replay in Sundae School.
- Eight lesson IDs currently in source: timing, coverage, stack, speed, cherry, fast, clash, unscoop. Later lesson interactions are not proven by the startup smoke test.

## Next work
- Restore additional lessons from historical commit 8c065a583c20f2f713ef8656ea4d26e5870df97f. Its guided-tutorial.mjs contains cherry-empty, fixed, patterns, hazard, bird, entry-beat, bird-empty, lanes. Recover associated practice fixtures, routing, event and input integration, not just text. Use small batches and test solutions and actual browser interactions. Prefer cherry-empty and fixed first.
- Animated title presentation park: independent simulation, responsive composition, original logo, progress and unlock information. Restore only after onboarding stable; never let presentation initialization block gameplay.
- Adaptive help, AR tutorial support, creator onboarding, polish afterward.

## Release policy
- Development branch and PR first. Require syntax, unit/simulation and browser validation on the exact candidate before merging. CI currently checks branches and PRs; branch protection and Pages deployment gating have not been verified or configured by this pass.
- Avoid changes to Tactical Gym or shared AR code unless specifically needed and coordinated.
- Update this handoff with each meaningful pass, commits, test results and unresolved decisions.

## Batch A
- User screenshot confirms live title screen loads after recovery. Visual issues remain: washed-out park, overlap, compass and stray checkmark, empty space, progress/unlock messaging.
- Restored cherry-empty and fixed guided definitions and campaign triggers (waves 6 and 25). Both practice fixtures already existed; preserved them. Extended simulation, progression and instruction schema tests; refreshed entrypoint and module cache versions. Ten guided lessons on this branch. CI and actual browser lesson completion pending; do not merge before passing candidate validation.

- Batch A first CI: syntax and simulation passed, startup failed because cache version replacement truncated the inline HTML module script. Restored the intact entrypoint with exact version substitution. User requests direct pushes, no pull requests. PR #3 closed. Corrected candidate browser validation pending.

## Batch B
- Batch A production runs 48497344388 and 48497314895 passed. Restored patterns and hazard guided definitions with existing practice fixtures, guided hold and pattern input, keyboard upgrade entry, progression and simulation tests. Direct-push workflow, no PR. Candidate validation pending. Title screen unchanged.

## Title restoration
- User prioritized title screen before remaining guided lessons. Separate optional title canvas and independent production simulation; no swapping game state, renderer, camera, saves or campaign board. Reuse illustrated 2D art on desktop and mobile instead of a second WebGL context. Hide gameplay canvas and all HUD siblings. Restore order, progress, unlock message, responsive non-overlapping composition. Original logo unchanged.
- Added simulation and browser checks. Direct push, no PR. Visual and live browser confirmation pending. Optional presentation failures are caught and cannot block Play.

## 3D title presentation
- Replaced default 2D title rendering with a separate Three.js scene using existing GLB models, private late-game simulation, seven stands including a fixed stand and directional upgrades, winding route, log hazard and denser scenery. 2D remains fallback. Camera subtly moves; reduced motion supported. No campaign state swapping. Direct push; CI and visual verification pending.

- Title feedback pass: corrected chevron orientation, synchronized path arrows and endpoint circles to production beat via pathFlash, relocated exit picnic table, removed showcase caption and reclaimed its space. Direct push; visual validation pending.

- Ultrawide correction: camera projects a conservative park volume including tall arches and stacks into view space and fits both axes with margin, independent of aspect ratio or camera motion. Centered bounded desktop composition, full available showcase height, ultrawide browser regression. Direct push; visual confirmation pending.

- Startup polish: removed automatic Continue focus, retained native keyboard focus indicators, concealed game canvas and HUD using inline first-paint boot CSS until entry module resolves. Error panel remains visible on startup failure; direct/custom view paths still reveal after initialization. Added delayed-module browser assertions. Direct push; validation pending.

- Title submenu continuity: Choose Order (renamed), Sundae School and Community Parks now open existing dialogs over the live title presentation. Gameplay canvas/HUD stay hidden; modal receives input and title controls are inert while open. Close restores title controls without remounting the demo; selecting an order or practice launches gameplay, with practice return-to-title preserved. Added browser checks for all three. Direct push; validation pending.

## Visual polish pass 01 — lighting and grounding
- Matched title and gameplay lighting: warmer directional key, cooler rear fill, lower hemisphere intensity to preserve form. Higher resolution, stronger soft contact shadows for carts, cones and scenery; added equivalent shadows and layered soil base to independent title renderer. No GLB source changes or gameplay changes. Avoided dynamic shadow maps to preserve mobile/AR cost. Browser and device visual validation pending.

### Visual communication acceptance criteria (all future passes)
- Preserve flavor hue and silhouette, scoop order readability, path direction, beat timing, placement/coverage and upgrade marks, hazard warnings and outcomes, selection states and success/failure/conflict distinctions. Decorative detail must never compete with these signals. Keep effect duration and animation timing driven by the simulation. Check desktop, mobile, 2D and AR separately; distinguish source-level preservation from visual verification. No gameplay changes for cosmetic passes. If a visual enhancement reduces communication quality, revise or revert it.

## Visual polish pass 02 — terrain surface materials
- Applied restrained neutral micro-grain and matte surface response to the actual instanced terrain GLB materials and the independent title board. Original tile colors, shape, bare lots, path trim and placement/coverage markings unchanged. Noise is bounded to 2.5–4.5% per material and fades at small screen sizes to avoid shimmer. Shared templates are not mutated; existing textures remain intact. No extra geometry or draw calls. Added surface profile and material isolation tests; visual and device verification pending.

## Visual polish pass 03 — stand finish and identity
- Distinct cabinet, awning, signage and crest material finishes. Raised fruit ornament emphasis on six fruit carts only, leaving side badges, cherry and Unscooper crests, simulation footprint and all timing/coverage cues untouched. Existing GLBs remain unchanged; runtime geometry clones are disposed. Previous finish pass CI succeeded; signage and terrain validation pending.

## Visual polish pass 04 — cones and scoop surfaces
- Audited carrier and scoop GLB mesh roles and authored albedo textures. Added restrained waffle and ice cream bump response using existing texture maps, matte waffle, satin carrier rim, softer ice cream and glossy cherry with matte stem. Cached template materials are prepared once, including ghost clones. No changes to geometry, color, stack height, dirt marks, carrier bands or movement. Automated and visual validation pending.

## Visual polish pass 05 — stand motion
- Shared render-only stand pose sampler for gameplay and title: anticipation over final quarter of the four-beat cycle, restrained release on the actual stand beat, process-event recovery, eased construction and in-place upgrade poses. Existing material flashes, timing rings, construction/hold bars, coverage and placement remain unchanged. Fixed plinths and shadows remain stationary. Reduced-motion preference disables pose deformation. Added deterministic pose tests; browser/device visual validation pending.

- Validation correction: runs 112 and 113 failed only because carrier-finish unit tests imported browser-only asset-models (bare `three` import). Syntax and browser startup passed. Extracted the unchanged carrier material logic into a dependency-free module shared by production and tests; no new dependencies or changes to simulation/render behavior. Cache references updated; rerun pending.

## Visual polish pass 06 — carrier and stack motion
- Shared render-only sampler for gameplay and title. Added restrained landing compression to beat-driven hops; replaced repeating flavor-beat stack bounce and whole-stack scaling with one-shot top-scoop acquisition settling, shorter cherry motion, and subtle remaining-top reaction after removal. Initial/preloaded stacks, dirt changes and unchanged recipes do not trigger acquisition. Ghosts and delivery retain stable recipe visuals; reduced-motion support. Path positions, recipe order, hazard logic and wind effects unchanged. Automated/visual validation pending.

- Pass 06 validation correction: restored the original planted ballistic beatBob arc for live and staged cones, including the equal hop amplitude across variants. Retained the landing compression and localized scoop transitions. Updated the existing integration assertion to verify the new sampler actually delegates to the established hop and preserves its values. Run 115 syntax/browser startup passed; unit regression identified this communication requirement. No VFX changes until validation is green.

## Visual polish pass 07 — interaction VFX readability
- Validation 116 passed all job steps. Differentiated existing shared interaction glyph motion by outcome: additions lift, removal settles, conflict/block stay near their origin, log and contamination use restrained lift. Glyph shapes, colors, lifetimes and overlap handling retained. Successful scoop ground ring now has eased expansion, quadratic fade and a smaller maximum radius; conflicting process events cannot produce success rings. Reduced-motion preference retains the glyph and fixed-size fade without motion. No additional particles or geometry, no changes to gameplay or delivery feedback. Validation and visual review pending.

- Pass 07 validation correction: retain badge emphasis through the midpoint using a continuous front-loaded pulse rather than ending enlargement at 38% of its lifetime. Existing art readability contract preserved. Run 117 syntax/browser passed; new validation pending.

## Visual polish pass 08A — shadow coverage
- Validation 118 passed. Added ground-plane soft shadows for gates, logs, birds and preview cones; each object owns one idempotent contact shadow, birds use a separate ground group, and ghosts use lighter opacity. Title gates/logs match. 2D hard ellipses replaced by radial gradient, cart shadow separated from deformation/flash mask, statue ornament no longer adds its own shadow, gates covered. Imported scenery mesh inspection found no separately authored shadow nodes. Terrain obstacle ground markings retained pending exact geometry audit; physical-device visual verification pending.

## Visual polish 08B — legacy obstacle discs and ambient motion
- Validation 120 passed. Confirmed all three obstacle terrain GLB variants contain exactly 64 triangles with the authored disc color 0x739e45, distinct from foliage. Remove only those flat disc triangles at runtime and remove the procedural fallback disc. Preserve terrain, vegetation and obstacle placement. Ambient fountain/flag phase no longer follows simulation beat; flags use slower asynchronous motion, respecting reduced motion. No new geometry or draw calls for ambient motion. Browser/device visual inspection pending.

## Visual polish 08C — vegetation finish and ambient wind
- Validation 121 passed. Added shared vegetation finish and bounded asynchronous lean for standalone tree, shrub, flower and tall-grass props in gameplay and title. Existing authored colors/maps retained, matte roughness, no metallic response. Props pivot at their ground origin; shadows and gameplay footprints remain stationary. Reduced motion restores neutral pose. Instanced terrain micro-vegetation and flat artwork remain static. No new meshes, textures or draw calls. Validation and visual inspection pending.

## Visual polish 08D — fountain water
- Validation 122 passed. Shared fountain sampler and 3D art in gameplay/title, retaining 12 instanced droplets with curved gravity-inspired paths and two subtle basin ripples. Droplets remain within the lower basin footprint; water material is nonmetallic and smoother than stone. 2D ripple timing now uses ambient clock. Reduced motion hides moving droplets and freezes ripples. Shared geometry is not disposed during board rebuild; title owns and releases its resources. Two additional small ripple draw calls per fountain. Validation and visual inspection pending.

## Visual polish 08E — wood and stone finishes
- Validation 123 passed. Added per-prop finish for picnic, log, statue, fixture and fountain. Mixed baked vertex-color meshes distinguish cyan fountain water and wood-like picnic regions using bounded roughness response in the existing shader; all albedo, maps and geometry preserved. Respect authored roughness/metal maps. No new textures, meshes or draw calls. Procedural emergency fallbacks and 2D art unchanged. Validation and visual review pending.

## Visual polish 08F — gate finishes and route identity
- Validation 124 passed. All gate variants receive matte cloth flags, satin route accents and restrained structural finish on cloned materials. Preserve original geometry, clearance, direction and authored colors/maps. Title gates now use the same route recoloring contract as gameplay; recolored geometry marked owned for disposal. No new geometry or draw calls. Automated and visual validation pending.

## Visual polish 08G — environmental integration audit
- Validation 125 passed. Separated ambient frame delta from simulation-scaled effect delta, including slow motion, auto and delivery frames. Board/title cleanup deduplicates owned resource disposal per traversal; shared cached model geometry remains protected. No additional assets, gameplay changes or draw calls. Physical-device visual and performance review still outstanding.

## Visual polish 09A — board framing and camera range
- Validation 126 passed. Retain HUD-safe projected fit and all existing approach/gate/compass bounds. Raise default viewing angle slightly (more on compact landscape) to reduce stand and scenery occlusion. Derive zoom limits from fitted distance and board dimensions; far clip adapts to large custom boards. Fit calculation extracted for deterministic tests. AR placement and manual orbit/pan unchanged. Device visual review pending.

## Visual polish 09B — stable camera during HUD changes
- Validation 127 passed. Separate HUD framing refresh from full camera fit. Feature expansion/selection, route panel changes, and same-board order transitions preserve 3D orientation, pan, zoom and flat camera transform. Full fit remains for new boards, viewport resize, title transition, tutorial recovery and explicit Fit. Orbit damping factor .085 for shorter settling. No AR tracking or gameplay changes. Validation and device inspection pending.

## Visual polish 09C — title diorama camera
- Validation 128 passed. Slow bounded orthographic orbit and elevation motion, modest breathing room, stable reduced-motion pose. Conservative title framing now includes full 4.15-unit arch height rather than 3.2. Shared pure framing/pose tests cover narrow and wide layouts. No changes to gameplay or AR cameras. Visual verification pending.

## Visual polish 09D — 2D/3D navigation continuity
- Validation 129 passed. Capture camera world-space focus and relative fit zoom before in-place renderer switch, then restore the focus in the destination renderer after board reconstruction and fit. Flat camera restore uses viewport-independent world coordinates and existing pan limits. 3D restores focus and relative zoom at default orbit orientation, not the previous rotation. Existing gesture arbitration, explicit Fit and new-board reset unchanged. Validation and visual review pending.

## Visual polish 09E — measured mobile framing
- Validation 130 passed. Score actual HUD-free rectangles against board dimensions, including alternate portrait columns and landscape corridor. Do not inflate valid small regions; only use an explicitly obstructed central fallback if no positive free rectangle exists. Existing pan, zoom, AR and gameplay unchanged. Physical mobile review pending.

## Visual polish 09F — AR footprint and placement feedback
- Validation 131 passed. Native and browser AR now show a rectangular terrain footprint at the existing physical park scale with a center marker. Shared pure scale function preserves existing image/surface scale exactly. Placement readiness message reflects actual reticle validity; clear stale reticle during re-placement. Tracking, anchor transforms, gameplay and AR provider code unchanged. Footprint excludes approach/delivery extensions and compass. Physical-device verification pending.

## Visual polish 10A — 2D interaction communication
- Validation 132 passed. Gameplay 2D now tracks actual stack transitions and shares scoop/carrier pose with 3D, avoids recurring flavor-beat bounce and whole-stack pop. Ghosts and deliveries retain stable scoops. 2D stand contact shadows respect construction and preview alpha. Title flat animation and raised paver shadow elevation remain next. No gameplay changes. Validation pending.

## Visual polish 10B — contact shadow surface height
- Validation 133 failed two stale direct beatBob source assertions; updated to shared carrierPose while preserving numerical trajectory and stationary shadow tests. Browser startup passed. Cone and bird contact shadows now resolve actual visible loaded paver footprint and account for root scale, retaining ground height elsewhere. No changes to cone motion, path, picking or gameplay. Paver edge transitions are discrete; visual device inspection pending.

## Visual polish 10C — stand recognition
- Validation 134 passed. Share established procedural 3D awning weights with 2D art, including title and creator art when modules reload. Blackberry fruit icon now uses five drupelets instead of blueberry's three. Preserve existing palette and imported models; authored GLB stripe parity not independently verified. No gameplay changes. Validation pending.

## Visual polish 10D — persistent beat identity
- Validation 135 passed. Segment display exposes current triggered beat independently of flash decay and progress wrap. Existing palette beat label gains persistent contrast and outline; segment track accessible name updates only on beat changes. No extra HUD height, simulation/audio changes, or additional flashing. Beat zero is neutral. Validation pending.

## Visual polish 10E — hypothetical versus actual coverage
- Validation 136 passed. Preview path bands now use fixed-width non-activating outlines; actual ready stands retain charge growth and activation flash. Invalid move preview no longer hides source stand coverage. Shared potential-conflict set computed once per coverage pass, not per tile in each renderer; includes building stands as prospective conflicts. Actual conflict events unchanged. No gameplay changes. Validation pending.
