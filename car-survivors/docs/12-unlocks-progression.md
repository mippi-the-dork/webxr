# Unlocks, discoveries and modes

Status: In Progress. Each row is an individual delivery target. Check only after implementation and automated verification; browser presentation also requires manual verification. Values and names are provisional unless locked in the design contract.

- [ ] 12-001 | Vehicle unlock conditions
- [ ] 12-002 | Weapon unlock conditions
- [ ] 12-003 | Passive unlock conditions
- [ ] 12-004 | Advanced recipe discovery
- [ ] 12-005 | Stage completion unlocks
- [ ] 12-006 | Rule modifier unlocks
- [ ] 12-007 | Garage upgrade unlocks
- [ ] 12-008 | Map scanner feature unlock
- [ ] 12-009 | Bestiary feature unlock
- [ ] 12-010 | Recipe catalog feature unlock
- [ ] 12-011 | Collection feature unlock
- [ ] 12-012 | Random event feature unlock
- [ ] 12-013 | Advanced upgrade feature unlock
- [ ] 12-014 | Endless mode unlock
- [ ] 12-015 | High-speed mode unlock
- [ ] 12-016 | Inverted mode unlock
- [ ] 12-017 | Secret unlock challenges
- [ ] 12-018 | Achievement journal
- [ ] 12-019 | Collection completion tracking
- [ ] 12-020 | Run history and statistics
- [ ] 12-021 | Adventure chapter resets and permanent rewards
- [ ] 12-022 | Save migration, reset and export



## Prototype 10
Persistent vehicle unlocks, lifetime kills and earned Scrap, weapon and advanced weapon discoveries, last 30 settled runs, and a Journal tab with Recipes, Weapons, Equipment, Vehicles, Stages and History sections. Unlocks evaluated on settlement and profile load. Existing v1 saves migrate additively. Full achievement catalog, active-run persistence, collection detail and stage unlocks remain pending.

## Prototype 12
Stage and mode selection persist in profile v1. Access based on best survival clock, per-stage best and wins recorded at settlement, history retains stage and mode. Existing profiles default to introductory stage and Standard; unlocked stages derive from existing best time. Accelerated time counts toward unlocks provisionally.

## Prototype 49 vehicle acquisition contract
45 authored gates in vehicle-unlocks.mjs; five free starters. Achievement completion permits purchase, never automatically grants ownership. One-time 300–6000 Scrap prices. Legacy saved unlocks and previously used vehicles retained as owned; no retroactive charge. Current roster displays eligible price or exact locked condition and progress. Purchase and select only with sufficient Scrap. Weapon availability gating and separate Unlocks interface remain planned. Balance values provisional.

## Prototype 50 Unlocks screen
Dedicated searchable achievement board with vehicle, stage, weapon, evolution, challenge and rule categories, incomplete/ready/completed filters, exact progress, costs, and confirmed vehicle purchases. Counts exclude free starting content. Recent acquisition eligibility persists. Evolution discoveries are binary lifetime accomplishments; recipe rank progress applies only within a run. Locked weapons and evolutions use the same Journal masking: locked names show as ??? with a lock icon, available ingredient weapons/equipment remain recognizable, and descriptions stay visible. Browser and regression verification pending.

## Prototype 51 weapon availability
Five initial base weapons and nine achievement-gated additions. Starting weapon guaranteed regardless of pool. Snapshot pool at run start; unlocks awarded on settlement. Legacy discoveries grandfathered, but future discovery via a vehicle starter does not bypass its achievement gate. Weapon unlocks tracked separately from discoveries. See weapon-unlocks.mjs for authored gates. New verification pending.

## End-of-round evolution unlocks
Every evolution starts locked. During a run, reaching the max base rank of any single ingredient qualifies its recipe, and settlement (win or loss) unlocks it; overclock ranks beyond the base maximum are not an additional requirement. The run snapshots unlocked evolutions at start so settlement cannot make a new evolution usable in that same run. Journal's Recipes tab lists all recipes with locked results masked as ??? and lock icons while showing known ingredient icons; the Unlocks board applies the same masking and shows locked/unlocked status. Later runs can evolve unlocked recipes when every ingredient is maxed. Existing saves preserve valid prior advanced unlocks. Covered by test-evolution-unlocks.mjs and test-journal.mjs.
