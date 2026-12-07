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
   recipe, speed, beat, quota, spawn gap, optional bonus goals. Customize each
   cone's incoming stack, wanted stack, speed, beat and lane if necessary.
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
only if the draft data is unchanged. Running a park grants the same +$1 reward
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

**Remix park** creates an independent, unverified draft in the workshop,
clears the creator field for the new author, and preserves the original park
and creator credit through subsequent remixes. Existing links remain valid;
remixes do not overwrite the original. Share the new draft or verify it
through actual playtests first.

`node tests/community.test.mjs` covers real-run completion, local history,
personal bests, links, remix credit and compatibility.
