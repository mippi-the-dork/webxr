# Run benchmarks
Use the actual simulation at 60 Hz, no free health or XP, no forced time advancement. Three deterministic policies: idle control, clockwise circuit follower, nearby XP collector. Automatic upgrades use a fixed heuristic and dismiss crate rewards. Five starting vehicles, no Garage purchases, default seed 123. Run from repository root:

```sh
BENCH_SECONDS=1800 BENCH_SEEDS=123,456,789 node car-survivors/benchmark.mjs
```

JSON Lines output includes checkpoint samples at 1, 5, 10, 15, 20, 25 and 30 minutes where reached, plus final result. Early deaths are not padded with fictional samples. XP conservation assertion compares raw dropped vs raw collected plus ground XP, separate from Growth-adjusted XP. CPU elapsed time is host-specific; no rendering benchmark. Damage taken and ram damage are measured; weapon-specific damage attribution remains future work. Policy performance is not a claim about human difficulty or fun.
