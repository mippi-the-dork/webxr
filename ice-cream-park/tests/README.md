# Automated regression checks

From the `ice-cream-park` directory run:

```sh
node tests/campaign.test.mjs
node tests/art-and-controls.test.mjs # Node 24+
```

This validates the 50 authored puzzles, using the actual build, upgrade, start,
movement, collision and arrival rules. Every known solution hits all four mastery
targets. The test also validates the isolated test-cone sandbox, layout snapshots,
save/resume, fixture restrictions, construction readiness, both lane choices,
mixed cone specifications, variable board sizes, peak spending mastery, logs, bird contamination, 2× cones and safe travel acceleration.

`art-and-controls.test.mjs` verifies finite geometry, shared asset registration, the AR board underside, and independently persisted first-use control guides.

`solutions.json` contains one valid solution per order; these are regression
fixtures, not player-facing hints. `solve.mjs` can search for alternative static
layouts. It is a bounded search, not a proof of global optimality.

The intended realization for each order is stored as its `idea` in campaign.mjs
and shown in the help dialog. Real device performance, difficulty, usability and
enjoyment remain unvalidated until player playtesting resumes.

The current tests also cover direction-independent half-tile boundaries, the
exact same outputs and histories with auto travel enabled, streak animation
samples, rejection explanations, and modifier onboarding persistence.

Arrival-order regression checks cover every intermediate result of every
authored order, including nine orders where cones exit in a different order
from their spawn IDs. The UI marker model preserves each cone's identity.
Constrained-lot corner accents and revised park meshes are checked for
finite geometry, bounded height and the expected marker geometry.

Planning construction now completes in 0.35 seconds for build, relocate and
upgrade. Regression checks cover fractional beat save/load and immediate
order start across all 50 authored solutions; production lockout remains
unchanged. The art suite verifies all eight shared cart variants, three
gateway families, the baked log and their geometry bounds/memory budget.

The experimental user-level codec has no player-facing entry point yet. Run
`node tests/level-codec.test.mjs` to verify versioned URL fragments, bounds,
route geometry, fixture placement, input variants and rejection of malformed
or unsupported codes. Round-trip tests use all ten authored boards. This is
structural validation, not a guarantee of puzzle solvability.

The next feedback pass validates the six non-textual cues against actual
simulation event histories, all mixed cone spawn sequences, and the embossed
Unscooper cabinet plaque. Cues use a bounded pool of 20 active sprites and six
cached textures; their short display lifetime uses wall time even at 4×. The
original beat-synced soundtrack remains unchanged. Touch previews retain the
confirmed tile after finger release; real-device touch and AR remain manual QA.

### Replaceable artwork
`node tests/model-bank.test.mjs` checks the catalog, deduplication, late attachment,
lazy emergency fallback, imported-only mode, shared geometry and material effects.
`node tests/model-files.test.mjs` decodes every supplied GLB through the vendored
Three r180 loader, using `@napi-rs/canvas` for Node image decoding.
`node tests/terrain-models.test.mjs` assembles the imported kit across all ten
boards, checks instancing, service foliage, paver top material and route accents.

Browser/device smoke: open the game, place a cart and run an order, then use
iceCreamArtStats() in the console to inspect visible source slots and renderer
statistics. The old procedural query option is ignored. Physical mobile AR
frame time requires device testing.

## Static solution census and Gold

See [solution-census.md](solution-census.md) and [solution-census.json](solution-census.json). The offline enumerator counts physical layouts with all available types and patterns under the actual order budget. It excludes geometrically unreachable patterns, retains timing-inert layouts and saturates each count above one million. Run `node tests/census-run.mjs [zero-based order]` with C++17 installed. The gold benchmark is the cost and cart count of the replay-verified reference layout, not the more generous par. Gold accepts live editing; it requires every cone correct and at least one strictly improved peak resource without increasing the other.

## Post-campaign bonus orders

The original campaign remains 50 orders. The 30 additional orders unlock when
order 10:05 is completed. All three bonus orders on every original board become
selectable at once; each uses a separate starting budget, all cart types and
all pattern options. Every order requires six correct cones, with three
distinct input specifications repeated twice. Counterpoint asks for timed
flavor placement, Scoop Surgery asks for rebuilding incoming stacks, and Grand
Sundae mixes larger layouts, patterns, and toppings. Existing hazards and fixtures remain.

Run `node tests/bonus.test.mjs` for real-simulation replays of all 30 saved
reference layouts at two step sizes, including cart-by-cart removal tests,
unlocking, completion, economy, and save/resume. Reference layouts are stored
in `bonus-solutions.json`; their costs and cart counts define mastery targets.
These are known working layouts, not an exhaustive search of all alternatives.
The original campaign census is unchanged. Bonus counts are stored in
`bonus-solution-census.json` and published as exact, capped (100,000+ passing,
1,000+ mastery), or confirmed lower bounds (≥). Offline counting uses the actual
bonus boards and budgets. Run `node tests/bonus-census-run.mjs [zero-based bonus index] [optional timeout ms]`
to update incomplete searches; completed results are retained.

## Shared difficulty rating

All orders use the same five-tier estimate from `park-design.mjs` and
`difficulty.mjs`: Gentle (1), Moderate (2), Tricky (3), Hard (4), Expert (5).
Points reflect recipe length, multiple recipes, incoming scoops and removal,
same-beat flavors, speed and entry-beat differences, multiple paths, fixtures,
hazards, restricted lots, and perfect-cone quotas. Thresholds are 0–2, 3–4,
5–6, 7–11 and 12+. A whole park displays its hardest order's rating, not
an average; individual orders use their own rating. Scores are estimates,
not observed completion rates or exhaustive solution counts. The common
meter is separate from earned mastery, and is shared by the game and workshop.
Run `node tests/difficulty.test.mjs` to verify all 80 authored ratings,
community estimates, and consistent per-order badge rendering.

Creator parity: `node tests/creator-parity.test.mjs` replays all 80 campaign
and bonus reference solutions through copied custom parks; validates authored
scenery and gate selection, independent order budgets, reset transitions,
checkpoint restoration, verified Gold, exact and bounded solution counting.

Census responsiveness: `node tests/census-progress.test.mjs` verifies
monotonic confirmed lower bounds, bounded memo caches, native campaign count
parity, the one-million cap and cancellation beyond 100k grouped visits.
`node tests/census-worker.test.mjs` runs the production worker in a Node
thread and verifies progress, cancellation, parent responsiveness and disposal.

Unified creator analysis: `node tests/creator-analysis.test.mjs` reproduces
a real 1800-trial heuristic miss on 05:04 and independently replays the
counter-generated witnesses for passing and mastery, including cancellation,
path choice and truly unsolvable static orders. Workshop Analyze order / Analyze park
counts saturate at 100,001 passing (100,000+) and 1,001 mastery (1,000+),
while the campaign census
and player-facing count retain their existing one-million cap.

Contextual help: `node tests/context-help.test.mjs` validates guide coverage,
cart and pattern help, popup viewport clamping, delegated hover/focus, passive
input handling and reticle dwell timing. Browser/AR appearance
and device interaction still require manual verification.
