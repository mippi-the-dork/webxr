# Campaign static solution census

Counts use the same available budget as a normally progressed campaign, with no added, sold, moved, or upgraded carts after the order starts. Each distinct machine type, tile, pattern and selectable lane counts as a separate layout. Fixed carts are not purchased. Redundant or inactive carts count if legal.

**Pass:** enough correct cones. **Perfect:** every cone correct, regardless of resource use. **Mastery:** perfect plus authored spending and cart limits; no live edits. **Gold:** every cone correct; strictly below the stored reference layout in peak spending or peak cart count without exceeding the other. Gold may be earned with live edits in the game, but these counts exclude edits.

| Level:Order | Pass | Perfect | Full mastery | Gold (static) |
|---|---:|---:|---:|---:|
| 01:01 | 1,018,585 | 1,018,585 | 18 | 0 |
| 01:02 | 5,128,115 | 5,128,115 | 95 | 0 |
| 01:03 | 100,769,002 | 100,769,002 | 114 | 0 |
| 01:04 | 248,134,559 | 248,134,559 | 36 | 0 |
| 01:05 | 6,620,593,394 | 6,620,593,394 | 598 | 0 |
| 02:01 | 34,968,583 | 34,968,583 | 15 | 0 |
| 02:02 | 86,588,829 | 86,588,829 | 1,295 | 0 |
| 02:03 | 4,819,422,985 | 4,819,422,985 | 180 | 0 |
| 02:04 | 15,053,185,310 | 15,053,185,310 | 98 | 0 |
| 02:05 | 93,842,463,652 | 93,842,463,652 | 110 | 0 |
| 03:01 | 672,065 | 672,065 | 68 | 0 |
| 03:02 | 30,889,977 | 30,889,977 | 68 | 0 |
| 03:03 | 84,587,482 | 84,587,482 | 334 | 0 |
| 03:04 | 3,561,691,056 | 3,561,691,056 | 136 | 0 |
| 03:05 | 591,137,805 | 591,137,805 | 1,528 | 0 |
| 04:01 | 2,646,250 | 2,646,250 | 263 | 0 |
| 04:02 | 194,337,000 | 194,337,000 | 216 | 0 |
| 04:03 | 33,637,179,694 | 33,637,179,694 | 1,829 | 0 |
| 04:04 | 5,223,685,885 | 5,223,685,885 | 8,472 | 0 |
| 04:05 | 25,917,206,130 | 25,917,206,130 | 1,032 | 0 |
| 05:01 | 505,154 | 505,154 | 3,465 | 0 |
| 05:02 | 9,453,580,734 | 9,453,580,734 | 251 | 0 |
| 05:03 | ≥ 468,400 | ≥ 468,400 | 8,332 | 0 |
| 05:04 | 9,315,677,270,394 | 125,310,593,929 | 236 | 0 |
| 05:05 | 1,681,142,360,487,082 | 1,681,142,360,487,082 | 65,393 | 0 |
| 06:01 | 98,292,017 | 98,292,017 | 134 | 0 |
| 06:02 | 498,424,023 | 498,424,023 | 24,322 | 0 |
| 06:03 | 8,186,834,698,036 | 8,186,834,698,036 | 5,180 | 0 |
| 06:04 | 105,829,894 | 105,829,894 | 3,810 | 0 |
| 06:05 | 197,379,990,603 | 197,379,990,603 | 189,062 | 0 |
| 07:01 | 15,541 | 15,541 | 7 | 0 |
| 07:02 | 1,559 | 1,559 | 4 | 0 |
| 07:03 | 174,849 | 174,849 | 34 | 6 |
| 07:04 | 1,793 | 1,793 | 6 | 0 |
| 07:05 | 829,056 | 829,056 | 19 | 0 |
| 08:01 | 2,420,390 | 2,420,390 | 136 | 0 |
| 08:02 | 674,217 | 674,217 | 27 | 0 |
| 08:03 | 2,282,521 | 2,282,521 | 10 | 0 |
| 08:04 | 17,276,311 | 17,276,311 | 50 | 0 |
| 08:05 | 32,781 | 32,781 | 69 | 0 |
| 09:01 | 1,210,400 | 1,210,400 | 5 | 0 |
| 09:02 | 117,819 | 117,819 | 55 | 0 |
| 09:03 | 293,953 | 257 | 41 | 6 |
| 09:04 | 204,743,095 | 204,743,095 | 20 | 0 |
| 09:05 | 712,091 | 712,091 | 46 | 0 |
| 10:01 | 1,997,216 | 1,997,216 | 19 | 16 |
| 10:02 | 57,189 | 57,189 | 32 | 0 |
| 10:03 | 122,238 | 122,238 | 1 | 0 |
| 10:04 | 1,901,848 | 1,901,848 | 64 | 16 |
| 10:05 | 73,279,641 | 73,279,641 | 4 | 1 |

The 05:03 unrestricted $8 search has not completed within the available computation time. The displayed lower bounds count all layouts through $6; its mastery and Gold counts are exact.

## Interpretation

- Large counts often reflect extra spending and unused carts rather than new puzzle insights. Full mastery is a better indicator of layout constraints.
- 10:03 has a unique full-mastery static layout, independently checked by enumerating every legal zero-, one-, and two-cart layout within $4.
- 10:01 counts both choices: path A has 4 full-mastery layouts, path B has 15.
- Real live-edit example: 04:01 can be completed with peak $2 and one cart, versus the reference $4 and two carts. The player earns Gold but not Steady.

## Reproduce

From the game directory, run `node tests/census-run.mjs` (requires a C++17 compiler) or pass a zero-based order index. The weighted frontier search preserves physical layout multiplicities when merging equivalent cart actions and counts with 64-bit integers. It rejects only impossible continuations under relaxed future actions. The model is independently compared with the real game across all 50 reference layouts and 600 additional samples in `tests/census-and-gold.test.mjs`.
