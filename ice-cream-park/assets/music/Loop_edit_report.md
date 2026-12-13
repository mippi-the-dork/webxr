# Scoop Loop audio edits

All arrangement outputs: 128.000 s, stereo 48 kHz PCM16 WAV, 6,144,000 frames per channel. Dry reference copied unchanged (44.1 kHz mono).

| Output | Original | Decoded duration | Source start | Source end | Estimated attack-phase change (first to last window) | Timing correction |
|---|---|---:|---:|---:|---:|---|
| 02 | scoop_loop_dry_reference_128s (1).mp3 | 129.600s | 0.406s | 128.563s | +162ms | Smooth variable-rate interpolation |
| 03 | scoop_loop_dry_reference_128s (2).mp3 | 129.200s | 0.386s | 128.386s | +1ms | Fixed-offset trim |
| 04 | scoop_loop_dry_reference_128s (3).mp3 | 130.000s | 0.393s | 128.393s | +13ms | Fixed-offset trim |
| 05 | scoop_loop_dry_reference_128s (4).mp3 | 129.960s | 0.409s | 128.618s | +208ms | Smooth variable-rate interpolation |
| 06 | scoop_loop_dry_reference_128s (5).mp3 | 129.960s | 0.389s | 128.389s | -25ms | Fixed-offset trim |
| 07 | scoop_loop_dry_reference_128s (6).mp3 | 130.000s | 0.392s | 128.392s | +7ms | Fixed-offset trim |
| 01 | scoop_loop_dry_reference_128s.mp3 | 129.200s | 0.408s | 128.471s | +64ms | Smooth variable-rate interpolation |

Attack phase estimated from spectral flux on a half-second grid, and melody pitch-class alignment checked against the original sequence. Timing correction is approximate, not note-by-note quantization; variable-rate interpolation can cause very small pitch changes. 35 ms pre-downbeat seam blend preserves output length. No full subjective audition or game playback validation performed. Ending musical transitions may still be perceptible.
