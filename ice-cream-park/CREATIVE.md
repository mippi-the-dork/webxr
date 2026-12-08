# Build a Park

Complete the campaign, then choose **Levels → Build a Park**. For development, hold
**?** for 10 seconds and choose **Build a Park · unlock test**. The unlock is
session-scoped and does not modify campaign progress.

## Workflow

1. **Park:** resize (6–16 columns, 5–10 rows), select route A or B, clear/draw the
   route from entrance to exit, and paint scenery or restricted grass. Path
   arrows and beats are automatic. Drag along a straight line to paint; trace
   backward to remove the last tile. The workshop uses a top-down editing grid.
2. **Rules:** set budget, available carts and upgrade permission. Place fixture
   carts with their patterns. Toggle log tiles on a route and configure up to
   four birds, their lane, phase, period and drop tiles.
3. **Orders:** one to five orders, each one to twelve cones. Set the default
   incoming stack, wanted stack, speed, entry beat, path, quota, spawn gap and
   optional bonus goals. Shared cone settings apply to every cone. Customize
   each cone only when variation is needed; returning to shared settings uses
   cone 1 as the template. The existing v1 share format is unchanged.
4. **Test & share:** validate the board, then play the actual game (3D, AR or
   2D fallback). Choose **Park** to return to the editor between orders, or
   **Park Results** when done. Drafts autosave locally, with undo/redo and
   duplication. Copy draft links for collaboration or verified links after
   passing all orders without live layout edits.

Share links contain bounded, versioned, compressed-when-smaller park data
in the URL fragment. Legacy uncompressed level codes continue to load.
A verified link also carries the successful static layouts. The recipient's
game replays them using the real simulation and displays Verified or Perfect
only if all orders pass. It is not an anti-cheat mechanism; layouts can be
decoded from the link. A draft link can be played without unlocking Creative
Mode and can be edited as a copy. No server or accounts are required.
Custom orders never write campaign progress. Creator tests write verification
only if the draft data is unchanged since the test began. When the author edits
a draft, previously successful static layouts are independently replayed on
the revised puzzle, including budget and cart restrictions. Only passing
layouts retain verification; newly unverified orders need another test.
Invalid intermediate drafts preserve evidence until they become valid again.
Undo and redo restore their corresponding proof snapshots. Running a park grants the same +$1 reward
per accepted order as the campaign; proof replays start each order with the
initial budget plus previous order rewards.

## Tests

`node tests/creative.test.mjs` covers custom board isolation, mixed input
specifications, lanes, fixture and hazard serialization, availability, upgrades,
proof replay, tampered links, libraries, and campaign unlocks.
`node tests/level-codec.test.mjs` checks compatibility and malformed input.
`node tests/campaign.test.mjs` tests all 50 original puzzles.

## Playing community parks

Open a shared link directly, or use **Levels → Community parks** to paste a
link or park code. A park ticket introduces the creator, verification status,
board size, order count, starting budget and optional rules. Creator
verification describes the authored puzzle, while the player's results
describe their own run. The final order opens a completion ticket with all
order results, accepted cones, perfect orders, bonuses and attempts.

The Park Passport stores up to 24 recently visited distinct parks on this
device. Draft and verified links to the same encoded park share one record;
the stronger known verification link is retained. Personal bests compare
completed runs by perfect orders, accepted cones, bonus count, then fewer
attempts. Creator playtests and unfinished runs do not award completion
records. No account, server, global leaderboard or remote storage is used.

Unfinished community parks also keep an independent local checkpoint (up to
24 parks). Reopen a shared link or choose **Continue park** in the Passport to
restore your carts, remaining money, selected path, attempts and completed
orders. An interrupted production run restarts that order in planning, with
the latest layout; it does not resume a cone halfway along the path. A passed
order resumes at the next order. Completion clears the active checkpoint and
records the result in the Passport; restarting explicitly clears only that
park's unfinished run. Creator playtests never use these checkpoints.

**Remix park** creates an independent, unverified draft in the workshop,
clears the creator field for the new author, and preserves the original park
and creator credit through subsequent remixes. Existing links remain valid;
remixes do not overwrite the original. Share the new draft or verify it
through actual playtests first.

`node tests/community.test.mjs` covers real-run completion, local history,
personal bests, links, remix credit and compatibility.

## Creator starter kits and difficulty

**New** opens a template picker. Start with a blank route or copy one of five
small example parks (timing, speed, log, lanes, and bird/fixture). The templates
are editable independent drafts; no proof is copied. The same five examples
are available in **Levels → Community parks → Featured parks**, where each
has a replay-verified perfect solution. The bird example is a focused variation
of campaign 09:04.

The optional creator guide walks through the four editor stages and reports
draft validity and verification. Authors can enter a short hint for each
order; it appears from the lightbulb button, not automatically.

Difficulty is an estimate based on mechanics and recipe complexity (Gentle,
Tricky, Expert), not a prediction of how long a human will take or a solver
guarantee. The hardest order sets the park label. Diagnostics flag necessary
missing-flavor conditions relative to each route, allowed carts/patterns,
fixed carts, starting stacks and available budget. They account for tolerated
failures. A bounded search reports the closest tested outcome and one rejected
cone's expected and actual stack when possible; a failed search is inconclusive.

`node tests/hints-and-collection.test.mjs` validates the 50 campaign hints,
hazard-before-cart precedence, all featured proofs, starter copies, difficulty,
thumbnail rendering and diagnostics.


## Iterating on a park

Use **Earlier / Later** in Orders to rearrange the learning sequence. Reordering
also rechecks layouts against each order's new available budget. Test & share
shows each order's verified state and allows you to edit, test from scratch,
view a saved layout on the board or replay it in the actual game. A saved layout
is not part of the park's fixed scenery. It is only an author-side preview until
you launch a test with it. The selected draft is retained in the editor URL.

The game has a 2D/3D button beside AR. It remembers the selected view and
retains the current layout, order, money and results when changing views
between orders, including creator playtests. Active orders, AR sessions and
paused play cannot switch until they finish or return to planning.


## Reusable cone types

Choose **Customize each cone** to enter mixed-order editing. Identical
incoming/wanted stacks, speed, entry beat and route are grouped into numbered
types, matching the player's entrance queue. Each type is edited once, and
all its matching slots update together. Select a slot and **Make cone unique**
to edit only that cone instead. Assign an existing type to any slot, move slots
earlier or later, or repeat the first few slots across the order. The timeline
shows actual relative entrance times after beat alignment, not just the
configured minimum gap. Returning to shared settings uses cone 1.

The order still serializes as ordinary v1 inputs. Grouping and timeline
presentation do not change game rules or existing share codes.


## Playtest feedback

Test & share tickets include an expandable preview of the authored order and
the latest completed attempt, even when the attempt failed. The report lists
accepted, rejected and unserved cones, wanted and received stacks, observed
hazards or conflicts, peak cost, and peak cart count. Static last layouts can
be retried; live-edited layouts can be viewed but cannot reproduce the edits.
Reports are local draft data, not verification proofs or shared-link data.
A report is shown only for the exact draft revision it tested. Return to the
workshop after a single order or the whole park to review the report.

## Full authoring parity

The Park palette includes explicitly placed bushes, flower patches and tall
grass tufts (blocking scenery), as well as restricted bare grass. Tall grass
terrain retains its automatic vegetation. The gate appearance can also be
chosen. Workshop grid, thumbnail, orbit preview and game use the same
authored scenery; preview service pavers are presentation only and don't
reserve an otherwise legal lot.

New → Campaign and bonus puzzles can copy any of the ten five-order campaign
parks, or any of the thirty individual bonus orders. Copies contain the actual
paths, restrictions, fixture patterns, hazards, available carts, upgrade
permission and order specs, but no campaign progress or solution proof.

Orders may have a title, an independent starting budget (including zero), or
a fresh player-cart layout. An independent budget always resets the player
carts while leaving fixtures in place. A reset without an independent budget
keeps the accumulated order budget, including previous +$1 rewards. The same
budget rules apply to playtests, resumed community runs, validation and solving.

Verified links carry the reference layout for each order. A perfect verified
layout supplies Gold's two reference values (cost and cart count). A player
earns Gold by serving every cone while beating either reference value without
exceeding the other, including peak exposure during live edits. Draft or
non-perfect reference orders don't offer Gold.

Analyze an order on its test ticket, or Analyze Park to run every order
sequentially. The quick heuristic tries to find an example first; a bounded
miss is not a conclusion. The exact counter then supplies a replay-verified
representative passing and full mastery layout (where each exists), even
when the quick search misses them. View or playtest the examples; they do
not modify the park or automatically mark it verified. Progress reports
confirmed lower bounds. Stop analyzing keeps counts and replayable examples
for the current order and earlier orders; completed/stopped results are saved
locally for the exact draft, including across playtests. Editing invalidates
results for the changed park.

Every legal path-reaching cart type, tile, pattern and selectable route
counts separately. Geometrically unreachable patterns are excluded; carts
that merely miss cones due to timing still count. Small puzzles replay
layouts directly; larger ones group equivalent event signatures and count
by their multiplicities. Workshop passing counts stop at a proven 100,001 (100,000+),
and full mastery counts at 1,001 (1,000+); each otherwise exhausts its search. An exact zero proves no static layout
can solve that order, not that live editing is impossible. The search runs
in a worker with bounded caches; editing or canceling invalidates the
active job. The player-facing order information retains counts without
revealing example layouts.

The optional new fields extend v1 share codes without invalidating older
links. `node tests/creator-parity.test.mjs` verifies copies of all 80 orders
against their reference solutions, as well as the new rules, Gold and census.

## Contextual help

The Guide follows the selected editor stage and contains expandable reference topics.
Hover or keyboard-focus a control to read its tooltip without intercepting any
gameplay action. On the board, hold the mouse or AR reticle over a tile for
two seconds without input. Moving away or interacting dismisses the contextual
help. The AR tooltip is displayed below the reticle and never intercepts taps.

## Sharing analysis and verification

New links include any current-revision confirmed analysis totals, including
partial counts (marked ≥) and capped counts. Older links still load normally;
they may not have analysis metadata. To create a verified link, every order
must have a confirmed passing and full-mastery analysis example and a
successful static manual playtest on the current park revision. Playtesting
an analyzed layout is valid. An analysis example alone is not a manual test.
Existing saved proof layouts can be replayed after an edit, but do not satisfy
the current-revision manual playtest requirement automatically.
