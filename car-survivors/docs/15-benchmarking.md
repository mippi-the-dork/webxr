# Run benchmarks
Use the actual simulation at 60 Hz, no free health or XP, no forced time advancement. Three deterministic policies: idle control, clockwise circuit follower, nearby XP collector. Automatic upgrades use a fixed heuristic and dismiss crate rewards. Five starting vehicles, no Garage purchases, default seed 123. Run from repository root:

```sh
BENCH_SECONDS=1800 BENCH_SEEDS=123,456,789 node car-survivors/benchmark.mjs
```

JSON Lines output includes checkpoint samples at 1, 5, 10, 15, 20, 25 and 30 minutes where reached, plus final result. Early deaths are not padded with fictional samples. XP conservation assertion compares raw dropped vs raw collected plus ground XP, separate from Growth-adjusted XP. CPU elapsed time is host-specific; no rendering benchmark. Damage taken and ram damage are measured; weapon-specific damage attribution remains future work. Policy performance is not a claim about human difficulty or fun.

## Baseline and first tuning pass
Seed 123, 15 runs, all died before 300s. Survival seconds (collect/circuit/idle): Outlaw 205.12/249.67/126.43; Roadkill 199.23/282.83/52.67; Last Call 193.32/204.45/52.72; Backfire 193.58/193.47/12.97; Hell Rider 197.53/198.58/12.47. Prototype 27 increases pickup accessibility, biases owned weapon upgrades, eases early XP costs, spawn throughput and contact damage. Same policy/seed comparison required. Not human playtest evidence.

## Prototype 28
Prototype 27 seed 123 collect survival seconds: Outlaw 300, Roadkill 241.13, Last Call 230.12, Backfire 79.13, Hell Rider 205.77. Outlaw circuit also reached 300; all other runs died. New BENCH_BUILDS=focused,balanced separates build-selection policy from driving policy. Effective enemy damage excludes overkill, records source weapon ID even for delayed projectiles/zones and evolved forms, killing blows and active simulation seconds; shield intercepted damage separate. Cryo utility and healing are not yet quantified. Do not compare different policy results as pure balance changes.

## Prototype 29
Prototype 28 focused/ balanced collector survival seconds: Outlaw 300/209.85, Roadkill 241.13/300, Last Call 230.12/300, Backfire 79.13/206.4, Hell Rider 205.77/215.1. Machine Gun was dominant in many builds; starter weapon tuning and targeting changes in Prototype 29. Effective healing excludes overheal; freezeSeconds measures incremental duration applied, not actual disabled time. Compare identical policies and seeds before drawing balance conclusions.
