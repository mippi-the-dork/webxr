# AR validation and release gates

The shared tracking layer must not own game progression. Native WebXR is still preferred; browser surface and image modes remain explicitly experimental until physical device verification.

## Repeatable checks

- `node --test tests/*.test.mjs ice-cream-park/tests/*.test.mjs`: tracking contract, permission lifecycle, 3,000 seeded geometric cases, bounded diagnostics, synthetic raw replay and existing game tests.
- `node tools/ar-replay.mjs`: real tinyvio engine fed synthetic grayscale images and IMU data. No browser or device required.
- `node tools/ar-replay.mjs /path/recording.json /path/report.json`: same engine with local recorded sensor data.
- `ar-lab/replay.html`: local browser replay, no uploads or permission prompts.
- `ar-lab/`: live capability diagnostics; download JSON during or after a session. Reports contain timing, sensor event counts, tracking transitions and error messages; never raw camera or sensor samples, progress, or location.

Synthetic input cannot establish real device performance or tracking accuracy. A Viro pose playback is not a raw sensor replay: it injects poses already calculated elsewhere. Our raw replay directly calls the pinned WASM engine's frame and IMU APIs.

## Recorded data format

The manifest below describes a preprocessed recording (not a dataset download). Times are synchronized seconds, grayscale images are tightly packed row-major 8-bit luma, accelerometer in m/s² (including gravity in the engine's device convention), gyro in radians/s, optional fused up in device axes. Calibrate camera intrinsics at the actual frame resolution, rectify fisheye data before passing it to the engine, and supply camera-from-IMU rotation as an XYZW quaternion. Ground truth must describe the camera pose, not the IMU body pose, in the same camera convention (OpenCV X-right/Y-down/Z-forward). Ground truth world origin and rotation may differ: the metrics align the first full-confidence camera pose, but do not fit scale. Do not manufacture metric ground truth from a pose estimator.

```json
{
  "source": "local recording; dataset attribution and license",
  "width": 320,
  "height": 240,
  "calibration": {"fx": 260, "fy": 260, "cx": 160, "cy": 120},
  "cameraFromImu": [1, 0, 0, 0],
  "imu": [{"t": 0, "accel": [0, 9.81, 0], "gyro": [0, 0, 0], "up": [0, 1, 0]}],
  "frames": [{"t": 0.05, "file": "frame000.raw", "truth": {"position": [0, 0, 0], "quaternion": [0, 0, 0, 1]}}]
}
```

Optional Brown-Conrady distortion coefficients are k1, k2, p1, p2. Leave them zero after rectification. The CLI reads frame files relative to the manifest; the browser matches selected local files by basename (use unique names). The replay reports metric frame count, initialization time, losses, recoveries, plane count, processing time and, only when actual metric poses and truth are present, initial-pose-aligned position and rotation RMSE, path-length ratio, reference excursion, and a diagnostic scale fit. Path lengths exclude intervals with missing truth or lost metric tracking. A fit is withheld when reference excursion is under 10 cm; jitter can make path-length ratios misleading. The diagnostic fit never changes live tracking. This is not a full SLAM benchmark or surface-boundary accuracy measurement.

### Public dataset candidates

- [TUM VI](https://cvg.cit.tum.de/data/datasets/visual-inertial-dataset): publisher states CC BY 4.0 data; hardware-synchronized cameras and IMU, ground truth in supported intervals. Fisheye rectification, calibration and camera/IMU extrinsic conversion are required. Prefer a room sequence for a first comparison. Cite Schubert et al., *The TUM VI Benchmark for Evaluating Visual-Inertial Odometry*.
- [EuRoC](https://doi.org/10.3929/ethz-b-000690084): calibrated camera/IMU recordings and ground truth, with non-commercial-use rights noted by the publisher. Do not redistribute or use as an unrestricted commercial fixture.

No external recordings are bundled. Their size, download availability, licensing and calibration must be checked before adding them. Synthetic replay is the bundled reproducible smoke test.

## Compatibility and failure gates

| Area | Automated evidence | Physical release gate |
| --- | --- | --- |
| Permission activation and denial | Synchronous invocation, cancel/reject/late-grant lifecycle | iOS motion permission, camera dialog and OS restrictions |
| Camera / image | Synthetic target, tracking loss/recovery and track release | rear camera selection, autofocus, variable light |
| Surface / IMU | WASM raw processing, platform axis mappings, no false metric claim | accurate scale, planar placement, drift and recovery |
| Projection and input | Seeded geometry and center ray tests | orientation changes and real camera intrinsics |
| Game continuity | Existing gameplay / save suites and browser mode switches | spot check a campaign and shared park during interrupted order |
| Performance | bounded diagnostics, repeat start/stop, processing-time samples | on-device frame pacing, heat, memory and battery |
| Safari / Chrome | secure context and capability probes; desktop Chromium automation | physical Safari and Chrome on supported devices |

Reference browser requirements: [getUserMedia](https://w3c.github.io/mediacapture-main/#dom-mediadevices-getusermedia), [Device Orientation and Motion](https://w3c.github.io/deviceorientation/), [WebXR](https://immersive-web.github.io/webxr/). The capability report is a probe, not proof of hardware support. The absence of a browser API or a permission denial must not prevent 3D play.

## Physical test checklist

Use the same 20 cm board in the tracking lab on each device. Record device/browser, tracking mode, orientation, target width, measured board width, time to establish tracking, displacement while moving and after returning to the start, tracking loss/reacquisition, repeated entry/exit, permission denial, background/foreground, and power/thermal behavior. Download reports before testing the next provider. Verify gameplay boards and progression separately. Retain the experimental label until evidence supports promotion.

## Executed public-recording benchmark

[Monado SLAM Datasets](https://huggingface.co/datasets/collabora/monado-slam-datasets), published by Collabora with TUM Computer Vision Group under CC BY 4.0. Valve Index sequence `MIO09_short_1_updown` uses synchronized rectified-camera inputs and calibrated IMU, with lighthouse reference poses already aligned to IMU time. We rectified camera 0's KB4 fisheye to a 480×360 pinhole view; converted camera-to-IMU rotation to the engine's convention and transformed reference IMU poses into camera poses using the official calibration. The source archive and calibration are not redistributed.

Download the [sequence ZIP](https://huggingface.co/datasets/collabora/monado-slam-datasets/resolve/main/M_monado_datasets/MI_valve_index/MIO_others/MIO09_short_1_updown.zip) and [calibration JSON](https://huggingface.co/datasets/collabora/monado-slam-datasets/resolve/main/M_monado_datasets/MI_valve_index/extras/calibration.json) separately. Python conversion requires NumPy, SciPy and Pillow:

```sh
python tools/prepare-monado-replay.py MIO09_short_1_updown.zip calibration.json /tmp/monado-replay
node tools/ar-replay.mjs /tmp/monado-replay/recording.json /tmp/monado-report.json
```

[Executed benchmark summary](./benchmarks/monado-short-updown.json) includes source checksums and measured metrics. 185 frames, 3,417 IMU samples consumed, 92 metric frames, first metric pose after 1.73 s, zero processing errors. Position RMS error after initial-pose alignment was 0.269 m; orientation RMS error 0.69 degrees. Estimated path length was 2.93 times the reference. The corrected replay plane query explicitly requests up to 10 planes and detects one plane. The earlier report of zero planes was caused by omitting that argument, not a demonstrated failure of plane detection. This is a **scale-accuracy failure**, not successful surface validation. A headset is not a phone, and the short vertical sequence does not test horizontal placement. Additional recordings, real-phone calibration and plane accuracy tests are necessary before any claim of reliable surface tracking.

## Calibration sensitivity and additional sequences

The same dataset provides [panorama](https://huggingface.co/datasets/collabora/monado-slam-datasets/resolve/main/M_monado_datasets/MI_valve_index/MIO_others/MIO10_short_2_panorama.zip) and [back-and-forth](https://huggingface.co/datasets/collabora/monado-slam-datasets/resolve/main/M_monado_datasets/MI_valve_index/MIO_others/MIO11_short_3_backandforth.zip) sequences. Prepare them using the same calibration and converter above. Run the matrix against the three local manifests:

```sh
node tools/ar-benchmark.mjs /tmp/updown/recording.json /tmp/panorama/recording.json /tmp/backandforth/recording.json > results.json
```

Each recording is tested with correct focal length, focal length ±15%, the pinned browser session's estimated focal length (0.707 times the long image axis), and half the camera frame rate while retaining synchronized IMU samples. Only one input changes per variant. The [matrix results](./benchmarks/monado-calibration-matrix.json) contain measured summaries and source hashes, not camera or IMU recordings.

| Calibrated sequence | First metric pose | Reference excursion after initialization | Raw position RMS | Orientation RMS | Estimated scale |
| --- | ---: | ---: | ---: | ---: | ---: |
| Up/down | 1.73 s | 19.3 cm | 26.9 cm | 0.69° | 2.50x |
| Panorama | 4.06 s | 54.7 cm | 11.8 cm | 6.20° | 1.02x |
| Back-and-forth | 8.03 s | 1.2 cm | 1.7 cm | 0.06° | Not observable |

The apparently low error on the last sequence is not a tracking success: the engine initializes after most motion has ended. Its path-length ratio is almost 14x because the remaining reference path is tiny. The calibrated panorama scale is close to 1, but orientation and translation errors remain high. A single global scale adjustment would make at least one sequence worse.

Estimated focal length prevented metric initialization entirely in two of the three recordings. Changing focal length by ±15% and halving the camera rate also produced significant variation. This is not proof of phone performance: the tested images are rectified headset camera frames, and the actual phone camera calibration is not known. The headset camera is about 14 cm from its IMU; the pinned engine configuration accepts the relative rotation but not the translation. The effect of this limitation is not isolated by these experiments. Do not infer a different phone focal length or tuning from the best individual result.

### Provisional trajectory screening

The replay now scores initialization within 3 seconds, at least 90% metric tracking coverage after initialization, position RMS ≤5 cm, rotation RMS ≤2°, scale within 10% of reference with at least 10 cm reference excursion, and zero engine errors. These are proposed engineering screening thresholds, not a guarantee that a game board will remain stable. A replay stopped early is inconclusive; missing truth cannot pass the trajectory screen. Plane count alone cannot establish placement accuracy, so the surface-placement gate is always marked not evaluated in raw replay. All 15 tested variants fail the full trajectory screen. The calibrated up/down, panorama and back-and-forth runs detected 1, 3 and 2 planes respectively; their geometry was not independently validated. No production scale correction or calibration change is justified by the results.

### Bounded surface placement

The pinned vendor hit test intersects infinite extensions of detected planes. The shared fallback now accepts only hits inside the reported boundary polygon (or finite local extents if no polygon is reported), on a sufficiently horizontal plane. This rejects unsupported placement beyond a table edge and keeps seeking until a supported hit is available. Native WebXR and MindAR are unchanged. The live diagnostic report includes placement-ready frame count separately from tracking count. These safeguards cannot correct metric-scale error or establish actual surface dimensions.

## Browser integration

Start a local static server at repository root (for example `python -m http.server 8773`); with Playwright available, run `node tools/ar-browser-check.mjs`. Set `AR_BROWSER=webkit` to exercise desktop WebKit, `AR_BASE` for a different server, and `AR_BROWSER_EXECUTABLE` for a locally installed browser binary. The test runs a seeded campaign save, fake permission responses, real MindAR using synthetic camera video, loss/recovery, camera track termination, active order freeze and resumption, and the browser raw replay tool. Chromium uses twofold CPU throttling for the active-order test. These checks do not emulate actual camera hardware or mobile thermal conditions.

### Browser evidence from this pass

- Chromium: full integration sequence passed, including real MindAR tracking with generated camera video, denial, unanswered permission cancellation, late camera grant release, repeated start/exit, order freeze/resumption, twofold CPU throttling, and browser raw replay.
- Desktop headless WebKit: WASM replay passed with all 120 synthetic frames; camera-denial and late-grant cancellation passed. One run also successfully placed, lost/reacquired and exited MindAR while preserving the checkpoint and ending camera tracks. Repeated camera startup with the synthetic feed was intermittent (video failed to become ready); a bounded video startup timeout was added. The full WebKit integration sequence is not a verified pass. This is not a physical Safari result.

## Local camera calibration experiment

The [camera calibration lab](../../ar-lab/calibration.html) implements a zero-skew pinhole fit using the planar homography constraints described in [Zhengyou Zhang's calibration method](https://www.microsoft.com/en-us/research/publication/a-flexible-new-technique-for-camera-calibration/). No new runtime dependency or service is used. The nine target points are on a flat square grid, with nominally 150 mm between the outer centers. Intrinsics depend on the square geometry rather than absolute target size; verify the two dimensions with a ruler, and use the separate 20 cm lab board to measure world scale.

Open the printable SVG, verify the printed shape, and collect 8 to 16 views with the same rear camera, resolution, zoom and orientation. Tilt in both directions and move the target throughout the frame. Freeze each image and tap the nine dots in row order; nearby compact dark dots are refined to their centroid where unambiguous. Frames are discarded once the points are collected. Fit the first views and evaluate the last two independently, then refit using the full set only after screening. Checks require:

- Target span of at least 22% of each dimension per view, and 65% aggregate coverage.
- Variation in target normals on both axes, and finite plausible focal lengths and principal point.
- Low per-view reprojection error (at most 0.4% of the long image dimension) and low error on the two withheld views (at most 0.5%).
- Agreement between the training-only and all-view intrinsics within the provisional 6% threshold.

These are screening thresholds, not uncertainty estimates. The fit does not estimate lens distortion, rolling shutter, camera-to-IMU translation, time synchronization or accelerometer bias. Strong distortion may fail screening; a passing fit does not exclude smaller systematic error. Real optical calibration and physical board accuracy are separate gates.

An accepted profile can be saved locally under a new, isolated AR key. It contains intrinsics, camera identity/settings and fit metrics, not camera frames, raw sensor samples or game saves. Lab users must explicitly enable it for Browser surface; native WebXR and image tracking are unchanged. The vendor session resolves intrinsics only after camera startup, checking the exact delivered camera identifier, dimensions, orientation, zoom and reported facing mode. A nonmatching profile falls back to the original estimate and announces the mismatch. If a calibrated camera changes during a session, restart is required; returning to the original zoom cannot revive the old pose. The calibrated intrinsics are scaled from delivered video pixels to the actual tracker dimensions and passed through the vendor's normal engine/projection path. No game automatically reads the saved calibration.

### Automated calibration evidence

- `node --test tests/ar-calibration.test.mjs`: known pinhole camera, exact and noisy observations, degeneracy, out-of-order points, strong distortion and non-square target fixtures, profile matching/rejection and tracker downscale.
- `node tools/ar-calibration-browser-check.mjs`: Playwright with synthetic streamed camera frames, denial and late grant cleanup, ten captured views, dot refinement, UI fit and local storage, actual tinyvio WASM startup with matching profile, camera zoom change/restart, mismatched profile fallback and profile removal. Game storage remains unchanged. Uses the same browser environment variables as the AR integration check.
- Chromium synthetic 1280×960 camera: ground truth fx=910, fy=898, cx=633, cy=487 px. Browser fixture recovered approximately fx=910, fy=898, cx=636, cy=490 px. An initial eight-view test correctly refused to save because frame height coverage was 64.5%, below the gate; adding two views passed. This confirms mathematical and application flow, not real optics.

For a physical comparison, collect a local profile, test the 20 cm board with calibration disabled, then repeat with it enabled in the same camera configuration. Compare first metric tracking time, measured board size, drift while moving and on return, and placement/loss/recovery. Export both live diagnostics reports. Do not enable calibration by default in production games until it has improved measured performance on actual phones.

Desktop headless WebKit also completed permission denial/cancellation, ten-view capture, evaluation and save (fx=910.95, fy=898.89, cx=632.79, cy=486.44 px), matched-profile WASM startup, zoom-change invalidation and camera release. The second surface startup timed out before the mismatch fallback could be verified in that browser; repeat-start on synthetic camera feeds remains a known unresolved compatibility issue. This is not a physical iOS Safari test.

## Sensor timing and recovery experiment

The original fallback pumps the tracker from render frames and uses JavaScript arrival time for both the camera and motion events. A render loop may process a camera image more than once, and delivery delay is not the physical sensor timestamp. The optional synchronized path uses requestVideoFrameCallback (or a delivered-video-frame counter fallback; a media-clock-only browser is not accepted) to process only new images. It uses valid capture metadata where available, otherwise callback arrival time; it locks the timing source for the session and never invents a fixed offset. Device-motion events are still browser-provided, not guaranteed raw sensor exposure times. See [HTML video frame callbacks](https://html.spec.whatwg.org/multipage/media.html#dom-video-requestvideoframecallback) and [Device Orientation and Motion](https://www.w3.org/TR/orientation-event/).

A bounded motion and orientation queue drains only samples whose normalized timestamps are at or before the current frame. Duplicate and nonmonotonic samples, invalid vectors, late samples, stale frames and over-capacity queues are rejected or counted. A missing frame or stale motion is never presented as a verified pose. The provisional safety thresholds are 250 ms camera freshness, 120 ms motion freshness and three consecutive fresh full-confidence frames before allowing placement or interaction. A consecutive pose discontinuity resets readiness; the pose smoothing history resets while acquiring. The guard logs observed displacement across a loss, rather than assuming that all movement after a loss is error.

The selected timing mode, queue counts, late/downstream drops, frame and motion age, raw engine quality and readiness reason are available in the live lab report. None include raw frames or vectors. The lab also requires the player to confirm board alignment or reposition after a recovered loss if a board had been placed. Rendering the board for inspection does not enable tile input until confirmation. Recovery of a camera pose is not proof of recovery of the original physical anchor.

This remains a separate unchecked experimental toggle in the lab. Games continue to use the previously deployed default timing path; no native WebXR, image tracking, vendor artifact, game save or game file has been changed.

### Executed timing benchmark

The same three CC BY 4.0 Monado sequences were downloaded and verified against the archived checksums. Run the actual engine using the existing recording preparation script and:

```sh
node tools/ar-timing-benchmark.mjs /tmp/updown/recording.json /tmp/panorama/recording.json /tmp/backandforth/recording.json > timing-results.json
```

The [24-run matrix](./benchmarks/monado-timing-matrix.json) includes the synchronized reference, ±20/50 ms IMU timestamp offsets, approximately 60/100 Hz IMU decimation (first sample per time bin, not hardware emulation), and 500 ms visual blackout after initial metric tracking for each sequence. Offset tests retain physical reference camera poses and frame times. No timing adjustment is selected from these results.

| Sequence | Reference metric frames | Metric frames, +20 ms | Metric frames, ~60 Hz | Blackout recovery error |
| --- | ---: | ---: | ---: | ---: |
| Up/down | 92 | 72 | 0 | 7.68 cm |
| Panorama | 192 | 153 | 137 | 39.73 cm |
| Back-and-forth | 157 | 196 (8 losses/recoveries) | 144 | 0.04 cm |

The panorama blackout regained metric confidence after 0.50 s, yet the estimated relative displacement was 61.1 cm against 29.0 cm reference displacement; the 3D relative position error was 39.7 cm. These are initial-pose-relative errors across the loss, not simply camera displacement. The back-and-forth blackout occurred after most movement ended, so its low reacquisition error is not evidence of robust moving-camera recovery. A +20 ms shift initialized the back-and-forth earlier, but had eight losses and eight recoveries and a 47.9 cm position RMS error. Some offsets appeared to lower RMS in other sequences by delaying initialization until after motion; do not optimize RMS alone. Approximate 60 Hz motion input failed to initialize one sequence. No variant demonstrates an acceptable production-wide offset or sensor rate.

Stationary drift windows use independent truth: at least 0.5 s of consecutive metric frames, reference excursion no greater than 1 cm and orientation variation no greater than 1 degree from the window start. The calibrated references showed local RMS error of 1.9, 0.9 and 4.3 mm respectively over short stationary windows (0.68, 1.85 and 2.68 s). This is short-term local stability only, not long-term anchor accuracy. After the stationary blackout in the back-and-forth sequence, local RMS error increased to 35.8 mm. Truth missing is not a tracking loss; without reference data recovery error is not evaluated.

### Automated/browser evidence

- `node --test tests/ar-timing.test.mjs`: clock normalization, duplicate-frame rejection, causal draining, bounded buffers, stale/invalid/jumping pose, distinct-frame readiness, recovery confirmation and referenced stability metrics.
- `node tools/ar-timing-browser-check.mjs`: actual tinyvio WASM with a real browser canvas camera stream and synthetic motion DOM events. With Chromium the test processed 22 unique frames in the initial measurement, then held its processing count at 23 while the camera stream was frozen and reported stale frame age (>1 s). Resuming the stream while stopping motion events advanced processing to 36 frames but reported motion age >850 ms and no ready pose. Cleanup stopped all tracks, game save unchanged. This browser test invokes SurfaceProvider directly without WebGL because the host's graphics initialization failed. No physical metric pose or rendered-anchor UX was tested.
- A second Chromium test disabled requestVideoFrameCallback (`AR_TIMING_FALLBACK=1`). The delivered-frame counter fallback observed 92 render polls, processed 24 camera frames and rejected 68 duplicate polls. While frozen, 61 additional polls did not process a new image. Resuming only camera frames still reported stale motion and no ready pose. Browsers without either a frame callback or a usable delivered-frame counter remain searching rather than trusting a moving media clock.

### Marker-assisted surface checks

- `node --test tests/ar-marker.test.mjs` exercises the printable grid, rigid
  metric pose geometry, rotated/oblique/noisy raster input, wrong/mirrored/
  clipped/occluded/duplicate markers, movement baseline, known similarity
  transform and scale, transformed placement, loss/expiry/recovery, stale
  frames and opt-in provider selection. The samples and known pose pairs are
  synthetic, not physical device recordings.
- `tools/ar-marker-browser-check.mjs` exercises the real browser camera
  stream API and pinned tinyvio WASM with a generated canvas camera, including
  marker detection, pose loss, reacquisition, stale frame suppression, cleanup
  and preservation of the game storage key. It does not require WebGL or test
  rendered overlays. Run with Playwright and a local HTTP server as for
  ar-timing-browser-check.mjs.
- On physical Android Chrome and iOS Safari: print/measure the marker; compare
  a 20 cm board against a ruler and check orientation, jitter and drift with
  marker visible; lock scale while translating; move off marker and compare
  alignment on nearby textured surfaces. Reacquire, deliberately lose VIO,
  hide the tab, interrupt the camera, rotate the device, and verify placement
  and input suppression and alignment confirmation. Repeat at different angles,
  light levels, distances, camera profiles, and after device sleep. Report
  marker detection time, scale, pair count, fitted residual and recovery counts.
  No physical validation has been completed; do not enable by default.

## Pre-device validation pass

The following results are separate evidence classes, not a device certification.

### Marker robustness and bridge recovery

Run `node tools/ar-marker-stress.mjs`. The seeded [2,160-image matrix](./benchmarks/marker-stress.json) tested a 240×180 projected raster with controlled perspective/rotation, clean input, noise, shadows, low illumination, horizontal blur, occlusion and wrong codes. 160/160 clean, noisy and blurred cases gave accepted poses; shadows 103/160, dim 140/160. All 160 deliberately occluded markers and all 1,200 one-bit-flipped, random-code and clutter cases were rejected. No accepted pose exceeded the synthetic 5 cm / 10° screen (worst accepted translation error 2.53 cm). This does not bound real-world false-positive rate. A measured marker width error directly scales the estimated translation; wrong focal length can produce a plausible but wrong pose. The lab therefore retains measured-width and local-calibration guidance.

An unconfirmed marker observation no longer refreshes the trusted marker timestamp or position. A conflicting observation invalidates the existing bridge before three-frame confirmation. A reacquired anchor needs explicit alignment confirmation.

### Comparative real-recording replay with simulated marker observations

```sh
node tools/ar-hybrid-benchmark.mjs /tmp/updown/recording.json /tmp/panorama/recording.json /tmp/backandforth/recording.json
```

[Results](./benchmarks/monado-hybrid-oracle.json) use the same three Monado CC BY 4.0 sequences from the earlier replay, converted with the same calibration. Original sequence archive SHA-256 checks: up/down `14072018b9e424b06abfd1173169b24e53ad47632d3051e3164b27d322a0b898`, panorama `9ca151d8dc5cb84dafecdb8595a22116e0f95162e8a1794eb2ca779bedfe60c4`, back-and-forth `b36a2cb4019a15f25b4242743b8d025af7bbbe81deddc0222c85df535b17bb8b`; calibration `d7d24cc7091b2ba2e1e755309d225b738cf0fff5d9a7ee640601d46dee0186d0`. Actual WASM processing consumes raw camera and IMU. A simulated marker observation is derived from independent truth, rigidly aligned to the first ready pose, on a fixed 1.5s visible/1.5s hidden schedule; no future frame or fitted scale is used. Compare only the same hidden-marker frames on which the bridge actually yielded a pose. Raw and corrected coverage are not equivalent.

| Calibrated recording | Ideal oracle bridge frames / available hidden frames | Shared-frame raw position RMS | Corrected position RMS | Noisy oracle bridged frames |
| --- | ---: | ---: | ---: | ---: |
| Up/down | 8 / 8 | 22.45 cm | 0.45 cm | 8 / 8 |
| Panorama | 81 / 81 | 10.47 cm | 2.25 cm | 0 / 81 |
| Back-and-forth | 0 / 73 | not evaluated | not evaluated | 0 / 73 |

The noisy oracle adds 3 mm periodic offset per axis and up to 1° yaw. Up/down corrected RMS is 0.36 cm on the eight shared frames; the panorama sometimes locked but never yielded an accepted hidden pose. Back-and-forth initialized too late for the movement baseline. Estimated intrinsics produced zero metric frames in two recordings and no usable hidden bridge in the third. Keep the acceptance thresholds conservative. These are oracle-assisted upper-bound experiments; no physical marker in the recordings, no native WebXR or MindAR trajectory comparison, no proof of surface boundaries or absolute camera accuracy.

### Endurance and performance

`node --expose-gc tools/ar-endurance.mjs` runs the [30/60-minute virtual clock workload](./benchmarks/marker-virtual-endurance.json): 27,000 and 54,000 state-machine frames, 90 managed lifecycle cycles, repeated losses and confirmations, bounded 20-pair fit, 600-frame diagnostic and 100-event buffers. It also measures 600 actual 640×480 detector calls (host p95 5.37 ms, peak 45.13 ms, 1.54 MB working typed-array buffers). Virtual tests are not 30/60 minutes of elapsed runtime, browser memory, thermals or battery evidence. GC heap deltas are host observations, not leak certification.

New synchronized tracking reports actual processing-call count, recent p50/p95, max and over-budget count, rather than counting renderer polls as work. Provisional rolling-window targets: 20 ms for WASM/plane processing and 12 ms for marker detection. These are independent budgets, not a measured combined phone frame budget. The lab also retains frame intervals, first-tracking time, loss, recovery and rendered FPS. Use `AR_DURATION_SECONDS=1800` or `3600` with `node tools/ar-preflight-browser-check.mjs` for wall-clock browser endurance. Unthrottled host time is not mobile performance; native, GPU, heat, power and sustained device runs remain physical gates.

### Shared lifecycle and physical guide

`TrackingGate` is a provider-independent opt-in placement/interaction guard. It validates finite rigid camera/anchor matrices, rejects unsupported placement, blocks input during loss or after silent recovery until confirmed, and offers interruption on page visibility loss. The lab uses it with every provider; games can opt in later without changing progression or switching provider implementations. Vendor code remains pinned. Browser surface startup now bounds the camera playback stage after permission has granted, removes the session-owned video and releases the camera on timeout or cancellation. The operating-system permission prompt itself is not silently timed out.

[Guided physical-device validation](../../ar-lab/validate.html) collects user-reported passes, fails/skips, physical width, drift and duration plus bounded imported lab JSON reports by provider/mode, and exports one local comparison report. Unknown/raw frame and pose fields are not imported. Capability probes and human observations are labeled separately; missing evidence cannot pass. No uploads, account, save access or automated support claim. Open the lab in another tab; keep the guide open while performing tests. Use `node tools/ar-guide-browser-check.mjs` to exercise the guide with a simulated imported report, including export on a narrow viewport.

### Executed browser preflight

- [Chromium result](./benchmarks/preflight-chromium.json): actual pinned WASM and synthetic canvas camera, denial, marker loss/recovery, background visibility fixture, ended track, alternate resolutions, orientation configuration invalidation, forced video-play stall with bounded timeout, camera release, successful restart after timeout, preserved game progress and combined guided-report export. The final integrated smoke used 10 seconds of wall-clock sampling; an earlier 60-second provider run completed but the subsequent cleanup assertion was incorrectly counting the calibration page's unused static video, so it is not a full integrated pass.
- [Desktop WebKit result](./benchmarks/preflight-webkit.json): initial camera and marker acquisition, marker loss/recovery, visibility fixture, ended stream and guide export succeeded. A landscape restart and restart after timeout failed to deliver video and timed out. The forced stall released its camera and removed its owned video. This is a **partial failure**, not iOS compatibility. Underlying repeated canvas camera delivery remains unresolved.
- The guided report flow completed on desktop WebKit and Chromium with the fixture. The Chromium headless host required direct DOM input-event injection for number controls (its keyboard text injection did not populate them); actual touch and numeric entry must still be checked on phones.
- Both preflight runs sample the provider directly without rendering an AR overlay. Their diagnostic FPS is polling cadence, not render performance. The longer 30/60-minute actual elapsed browser runs are available, but have not been completed.

## Final pre-device screening

### Consented recording and replay

In the lab, choose Browser surface or Marker-assisted surface, explicitly check
**Record raw camera and motion for debugging**, then start. This forces the
synchronized timing path for that session only. Capture stops at 30 seconds
of frame timestamps, 64 MiB of grayscale pixels, 900 frames or 12,000 IMU
samples, whichever comes first; it also stops on exit, configuration change,
visibility loss or tester request. The HUD displays capture status and a stop
button. After stopping, download the `.arrec` file or discard it. An existing
capture cannot silently be overwritten. Nothing is uploaded or stored in
localStorage. These files contain recognizable camera images and motion data;
only share intentionally. Native WebXR and MindAR do not expose this same raw
engine interface and are not captured.

The binary `ARREC1\n\0` container begins with the 8-byte magic, a little-endian
uint32 JSON header length, UTF-8 manifest, and contiguous 8-bit luma frames
in tracker resolution. It keeps the exact page-relative timestamps, normalized
IMU samples actually drained before each processed frame, last applied fused-up
vector, calibration, engine tuning, and observed tracker/marker outputs.
Observed poses are not ground truth. Runtime interruptions not represented in
the captured input cannot be reproduced. Replay on `ar-lab/replay.html` or
`node tools/ar-replay.mjs capture.arrec report.json`. The same engine and
hybrid detector/bridge are recomputed, with agreement metrics when applicable.
Keep both the original lab diagnostic and capture if investigating a bug.

### Rendered and gameplay screening

- [Rendered preflight](./benchmarks/rendered-preflight.json), run
  `node tools/ar-render-browser-check.mjs`: actual software WebGL rendering,
  independent pixel-coordinate expectations for an off-center calibration,
  portrait and landscape camera cover crop, reticle center ray and virtual
  depth order. The real lab placed a board, accepted tile input, rejected
  input during loss and until alignment confirmation, released the camera,
  downloaded and discarded a consented synthetic capture. The 23 captured
  frames matched all replayed raw status/confidence/reason and marker states
  in Node and the browser replay UI. This does not test physical occlusion
  (real-world depth), actual phone calibration or metric VIO recovery.
- [Scoop Loop host workload](./benchmarks/scoop-loop-host-load.json), run
  `node tools/ar-game-load-check.mjs`: same 3D reference order with and without
  an independent marker provider consuming a synthetic camera stream on the
  same page. Five-second sampled gameplay: 32.3 FPS baseline, 25.4 FPS with
  tracking, frame p95 83.3/100 ms, engine p95 11.7 ms with tracking. Save
  unchanged; all fixture tracks ended. Software GPU, host contention and
  short duration make this a comparative signal only, not a mobile forecast.
  The game was not switched into its AR mode; no gameplay files or defaults
  were changed. Measure sustained actual mobile gameplay before enabling the
  experimental providers.
- [Repeated Chromium preflight](./benchmarks/preflight-chromium-repeat.json) passed the complete denial, loss/recovery, interruption, orientation restart, stalled startup cleanup, restart after timeout and expanded physical-guide export smoke checks. The elapsed provider-polling smoke window was five seconds.
- [Repeated desktop WebKit run](./benchmarks/preflight-webkit-repeat.json)
  again failed landscape and post-timeout camera delivery, despite changes to
  the canvas fixture. [Isolated camera test](./benchmarks/webkit-camera-isolation.json)
  reproduced the issue without loading the tracker: five live canvas tracks
  delivered no video dimensions even as source frames were drawn. The mock
  getUserMedia path also produced zero video dimensions three times on this
  host. This narrows the investigation to browser/test-environment camera
  delivery; it does not prove that iOS Safari restarts will succeed. Startup
  timeout and cleanup remain bounded.
- [Partial wall-time endurance checkpoint](./benchmarks/wall-endurance-partial.json)
  is from a real 3,600-second requested browser run with the fixture, not a
  completed 30- or 60-minute result. A checkpoint is saved every 30 seconds
  with `AR_CHECKPOINT_FILE=/path/to/checkpoint.json`. Its FPS measures provider
  polling, not rendered performance. Full elapsed runtime, device temperature
  and memory remain open checks. Do not infer physical accuracy from tracking
  coverage of a stationary generated marker.

### Physical acceptance targets

The device guide now evaluates explicit measured width (197 ± 10 mm), drift
(≤ 10 mm over 30 seconds), RMS positional jitter (≤ 3 mm), RMS angular jitter
(≤ 1°), acquisition after permission (≤ 3 seconds), recovery after uncovering
(≤ 2 seconds), sustained rendered FPS (≥ 30), 10-minute endurance, zero
progress loss and zero camera release failures. These are proposed screening
targets and not certification. Jitter and scale need independent physical
reference measurements; leave unknown measurements blank. The lab report
also distinguishes post-provider-start acquisition, observed time from loss
to recovery, and recent frame cadence. They are not automatic substitutes for
the human measurements. Skipped or missing checks cannot pass.

## Additional failure-oriented screening

This pass exercises runtime failure cases rather than relying on successful
startup alone. `node tools/ar-validation-suite.mjs --unit-only` runs all
repository unit/game regression tests. `--browser-only` starts a local static
server on a free port and runs the complete synthetic browser suite in
sequence; with no argument it runs both. Playwright and a Chromium binary
are developer-only requirements (use AR_BROWSER_EXECUTABLE or the existing
AR_CHROMIUM_HELPER override when needed). A failure in one check is recorded
without skipping the remaining checks.

### New guards and independently tested failure modes

- Native XR cancellation, late permission, end during hit-source setup,
  renderer setup failure, simultaneous stops, expired XRFrame and non-rigid
  pose are covered by deterministic simulated XR session tests. Real XR
  compositor and device hit-test behavior remain physical gates.
- `video-freshness.mjs` rejects duplicate camera deliveries, counter resets,
  stale feeds, and backgrounding. No moving playback clock can authorize
  tracking. Surface configuration changes are latched even in the original
  provider. Legacy motion must be recent; the synchronized path retains
  its stricter causal timing gate.
- [Image fault screening](./benchmarks/image-fault-screening.json): three
  actual MindAR sessions with synthetic camera, zero duplicate solves when
  delivery froze, reacquisition after new images, visibility interruption,
  latched zoom change, hung worker timeout and cancel during a hung worker.
  All video tracks ended and all isolated realms and videos were removed.
  DOM/worker cleanup is not a measurement of total GPU memory.
- [Surface fault screening](./benchmarks/surface-fault-screening.json):
  genuine tinyvio/canvas sessions for the original surface and hybrid
  provider, frozen camera rejection, recovery, latched zoom change and
  camera release. The original path used a deliberately injected metric
  pose to prove that stale video and stale motion cannot be masked by a
  solver reporting good confidence. It is not a metric VIO accuracy test.
- [Rendered replay screening](./benchmarks/rendered-freshness-screening.json):
  compiled WebGL pixel and reticle tests, actual lab board and interaction
  loss/recovery, capture and offline replay. Bridge resets between processed
  camera frames are now captured explicitly; the new replay matched all
  21 recorded marker states. This is replay agreement, not physical truth.
- [Updated Chromium integration](./benchmarks/preflight-freshness-screening.json):
  full startup, failure, recovery, orientation and report-export fixtures
  passed, including a 10-second real provider-polling window. Both video
  callbacks and delivered-frame-counter fallback passed stale motion tests.
- Actual Scoop Loop image recognition, camera denial and canceled permission,
  board placement, freeze/resume of an active order under 2x CPU throttling,
  and 3D return with unchanged checkpoint passed. [Tactical Gym integration](./benchmarks/tactical-game-ar-screening.json)
  additionally checked denial, 2D-to-AR placement, frozen-feed input block,
  recovery, return to 2D, no save mutation or live tracks. All HTTP(S)
  requests outside the local static server were blocked in that check.
- [Image compiler round trip](./benchmarks/compiler-roundtrip-screening.json): invalid input and explicit cancellation cleaned up, then a locally compiled 391,068-byte .mind target was downloaded, selected in the rendered lab, recognized, placed and exited. No external HTTP(S) requests. The original anchor download failed in this headless host; a button-driven local download now passed.
- Vendor SHA-256 manifest and integrity test cover all pinned tracking
  engine files and license notices. MindAR's internal frame APIs are
  deliberately locked to the tested snapshot. Update the manifest only
  following an intentional dependency update and rerun the suite.

### Actual elapsed endurance

The earlier provider-only 3,600-second request reached
[720 seconds (12 minutes)](./benchmarks/wall-endurance-partial.json), with
6,894/6,894 tracking polls and no reported errors. The process did not
complete the requested 30/60-minute checkpoints. A new
`tools/ar-rendered-endurance.mjs` records actual renderer frame cadence,
provider diagnostics, JS heap and DOM counters every 30 seconds. Set
AR_DURATION_SECONDS=3600 and AR_CHECKPOINT_FILE to retain incremental
results. [Partial rendered run](./benchmarks/rendered-endurance-partial.json)
is not a completed endurance run; software WebGL and generated stationary
marker cannot establish real-world stability, total GPU memory, thermals
or battery life.

## Graphics, imported data and repeated-session screening

- Graphics failure is fail closed. The shared compositor discards its ray,
  placement matrix and camera pose, stops the provider, and latches restart
  required even if the WebGL context subsequently recovers. The lab also
  immediately interrupts input and stops the active session on context loss.
  The isolated image engine monitors its own HTML and offscreen canvas
  contexts. NativeProvider rejects a late permission grant following context
  loss and releases active sessions/hit sources. Native WebXR lifecycle
  tests use simulated sessions, not a phone's compositor.
- [Actual graphics fault screening](./benchmarks/graphics-context-screening.json):
  Chromium software WebGL's WEBGL_lose_context extension interrupted both the
  displayed renderer and the isolated MindAR tracker. Camera tracks ended,
  placement was blocked, isolated realms were removed, and new sessions
  acquired tracking after each failure. A dispatched page-hide lifecycle
  event also released the camera and realm. This is real browser context loss,
  not a simulation of a mobile GPU driver or operating system.
- Untrusted compiled image targets are checked before camera permission,
  realm creation or vendor decoding. The bounded MessagePack v2 reader
  rejects oversized containers, excessive nesting and node count, malformed
  and duplicate keys, unsupported extension types, nonfinite metadata,
  inconsistent image dimensions/data length and invalid feature/cluster
  indexes. It accepts the pinned compiler format, not arbitrary future
  MindAR versions. The compiler validates its own exported data too.
  5,000 seeded random headers, 60 truncated files, 150 bit mutations and
  targeted malformed containers were tested; some pixel/descriptor mutations
  legitimately remain valid data. 1,000 additional recording-header
  corruptions and explicit malformed sensor/calibration/pose manifests were
  rejected before WASM replay. This is bounded parser testing, not a formal
  security audit. All three previously downloaded independent recordings
  still pass manifest validation and replayed 185, 411 and 589 frames
  without engine errors. All still fail the provisional trajectory screen;
  no change to the default game provider is justified.
- [Compiler compatibility](./benchmarks/target-compatibility-screening.json):
  actual pinned compiler output for four targets (320x240, 1024x280,
  280x1024 and 512x512), 1,309,672 bytes, passed the validator. The UI
  round-trip also rejects malformed .mind data before acquiring camera
  permission and still recognizes a locally compiled file offline.
- [Repeated-session screening](./benchmarks/session-churn-screening.json):
  100 real browser sessions on one page across 320x240, 640x480 and 1280x720
  synthetic feeds, with 1x/2x/4x CPU throttling. 50 image and 42 marker
  sessions acquired tracking, eight intentional denials were handled; all
  camera tracks, videos, isolated realms and workers were released after
  every cycle. Post-GC JavaScript heap at cycles 30 and 100 was approximately
  3.54 and 3.58 MB; there is no evidence of a growing JS heap over the second
  half of this run. Neither those measurements nor desktop software WebGL
  characterize GPU/OS memory, mobile battery or thermal behavior.
  Additional 1,000 deterministic asynchronous startup/stop races passed.
- [WebKit direct image engine](./benchmarks/webkit-engine-screening.json):
  the actual pinned controller processed five direct canvas images and
  returned five rigid poses in desktop WebKit, with the local worker and
  WebGL2 available and the realm removed at shutdown. This bypasses the
  host's separately reproducible MediaStream delivery limitation; it does
  not establish Safari/iOS camera delivery, motion permission or tracking
  accuracy. The alternate track-generator/video capture APIs are absent
  in this desktop WebKit build.

Reproduce with the regular validation suite, plus optional long-running
`tools/ar-session-churn.mjs` (AR_CYCLES=100 or 200, AR_CHECKPOINT_FILE),
`tools/ar-target-compatibility-check.mjs` and
`tools/ar-webkit-engine-check.mjs` against the local static server. The
latter requires a working desktop Playwright WebKit installation. Neither
tool is a runtime dependency.

## Expanded image optics and visual robustness

[Image stress benchmark](./benchmarks/image-visual-stress.json) renders the
known 15 x 10 cm target at seeded camera poses using the actual pinhole
projection, then runs the pinned MindAR detector, GPU tracker and worker
on those pixels. Camera truth is the renderer's independently specified
world pose, not the tracker's output. Static poses are independently
detected each time; motion sweeps retain the preceding transform. This is
a raw solver benchmark, not filtered live camera timing or physical optics.

| Condition | Accepted poses / attempts | Within 5 cm / 10 degrees |
|---|---:|---:|
| Clean | 10/12 | 10 |
| Dim (35% brightness) | 12/12 | 12 |
| Glare | 9/12 | 9 |
| Gradient shadow | 10/12 | 10 |
| Seeded luminance noise | 10/12 | 10 |
| 3px blur | 5/12 | 5 |
| 25% projected bounding-box obstruction | 10/12 | 10 |
| 50% projected bounding-box obstruction | 6/12 | 6 |
| Partial offscreen target | 3/12 | 3 |
| Slow sweep | 24/24 | 24 |
| Fast sweep | 14/24 | 14 |
| Blank, clutter, mirrored (negative controls) | 0/36 | 0 |

The distinct camera poses and image content remain synthetic. These small
samples expose weaknesses but do not estimate population-wide recall or
false-positive rates. 264 attempts include the following paired
intrinsics challenge. The nominal camera projection is deliberately
perturbed while the rendered world pose remains known.

| Actual camera vs estimated intrinsics | Accepted / within threshold | Worst position error | With correct intrinsics: accepted / within threshold | Worst position error |
|---|---:|---:|---:|---:|
| Focal -15% | 11 / 2 | 64.4 mm | 11 / 11 | 14.4 mm |
| Focal +15% | 12 / 12 | 48.5 mm | 12 / 12 | 18.8 mm |
| Offset principal point (+38.4, +24 px) | 11 / 11 | 33.4 mm | 12 / 12 | 20.9 mm |

Correct intrinsics reduced worst position error in all three cases; this
does not establish a guaranteed improvement in every rotation metric.
The actual pinned controller accepts asymmetric camera intrinsics before
target setup, so both its matching worker and GPU tracker use the
calibrated pixel-space transform. The renderer uses our shared
projection helper. The lab can now opt into a previously measured,
exactly matching local camera profile for MindAR; absent/mismatched
profiles retain the pinned engine's estimated projection. Profile
identity, zoom, dimensions and orientation are checked, and changes
require restart. Games remain unchanged. A browser fixture verified
matched and mismatched profiles, actual camera delivery and cleanup;
full obstruction with fresh camera delivery suppressed placement before
reacquisition. This does not establish physical calibration accuracy.

Reproduce with `node tools/ar-image-stress.mjs` against the local server
with the same Playwright Chromium software WebGL setup. Set
`AR_BROWSER=webkit` to run the same direct-pixel benchmark in desktop
WebKit; [WebKit results](./benchmarks/image-visual-stress-webkit.json)
cover 264 more attempts, 189 accepted raw poses and 180 within the
screening threshold (Chromium 182 and 173). Both engines scored
24/24 slow-sweep, 14/24 fast-sweep, zero accepted negative controls,
and 2/11 to 11/11 within-threshold poses for focal -15% after
calibration. Filter implementations differ: blurred images yielded
11/12 accepted in WebKit and 5/12 in Chromium, not a controlled
comparison of physical optics. Direct pixels bypass the desktop
WebKit MediaStream limitation; this is not iPhone camera validation.

### Independent mapping sequence

The fourth independent reference is Monado's
[MIO08_mapping_hard](https://huggingface.co/datasets/collabora/monado-slam-datasets/blob/main/M_monado_datasets/MI_valve_index/MIO_others/MIO08_mapping_hard.zip),
CC BY 4.0, using the same published camera calibration and converter.
[Replay summary and checksums](./benchmarks/monado-mapping-hard.json):
1,516 images with reference poses, 28,089 available IMU samples,
28,063 consumed, 591 metric frames, first metric pose at 4.33 s,
46.1% coverage after initialization, 13 losses and recoveries.
Position RMS error is 27.7 cm, rotation RMS 7.94 degrees, scale 0.991,
zero engine errors. The trajectory screen fails, despite correct
global scale: local trajectory errors and intermittent metric
tracking remain substantial. Two planes were reported, but their
geometry was not independently validated. The archive and camera
recordings are not redistributed. The five-variant calibration matrix
also failed every full trajectory screen: calibrated, focal -15%,
focal +15%, estimated focal and half camera rate. The latter produced
zero metric frames. A superficially 100% post-initialization coverage
in the -15% variant is misleading: it initialized late, and reference
excursion was too small to evaluate scale. No tuning value is selected
from these failed variants.

### Extended rendered soak checkpoints

The previous marker run stopped at 1,683.8 seconds (28.1 minutes),
98,500 rendered frames, 98,485 tracking frames, one recovered loss and
zero reported errors. It did not complete the requested hour. The
rendered endurance runner now supports `AR_SOAK_PROVIDER=mindar` in
addition to the default marker path. New image (900-second requested)
and marker (3,600-second requested) runs use independent checkpoints:
[image](./benchmarks/image-endurance.json) and
[marker retry](./benchmarks/marker-endurance-retry-partial.json).
The 900-second image run completed at 900.13 seconds:
47,892 rendered frames, 47,878 tracking frames, 13,082 processed
camera frames, zero tracking losses or reported errors, all camera
tracks ended and all owned video/iframe elements removed.
Post-GC JS heap was 5.37 MB after teardown (2.89 MB before initial
lab startup; warmed renderer resources remain). The marker retry
remains partial. The two workloads overlapped other tests on the desktop host;
do not interpret these results as a phone's real frame rate, thermal
performance, power, GPU memory or physical tracking stability.

### Live image pose stability and reacquisition

[Live image stress](./benchmarks/image-live-stress.json) feeds an actual
canvas camera stream with independently specified 45-degree pinhole
camera poses through ImageProvider, including the production freshness
gate and pose filter. Stationary comparisons exclude the first second
after each stimulus change. Clean stationary position RMS was 6.1 mm
and orientation RMS 1.10 degrees; dim, noise and blur stages also
retained tracking. Rapid movement remained classified as tracking,
but comparison against the latest drawn pose revealed 74.1 mm position
and 13.8 degree rotation RMS (delivery and filter lag included, not
time-aligned trajectory accuracy). Tracking availability alone is
therefore insufficient to establish accurate alignment while moving.
Blank and offscreen stages blocked tracking within approximately
217 and 169 ms respectively; the corresponding recovery stages
reacquired in approximately 360 and 475 ms. No stale placement matrix
was exposed after tracking was unavailable. All camera tracks and
realms were released. The observed results are host-specific and
synthetic, not phone recovery times.

Reproduce using `node tools/ar-image-live-stress.mjs`.

[Filter benchmark](./benchmarks/image-filter-benchmark.json) replays the
actual raw synthetic-path camera poses through the pinned One Euro
filter at nominal 10, 15 and 30 Hz. At 15 Hz, rapid-sweep RMS
position error was 5.5 mm unfiltered, 21.1 mm with the default filter,
15.6 mm with a more responsive option and 11.1 mm with a high-response
option. Nine transitions to loss occurred regardless of filtering.
These are same-frame reference comparisons, not real delivery latency.
The modeled cadence and single motion trajectory cannot measure the
stationary-noise tradeoff on actual phones. No default is changed.
Run `node tools/ar-image-filter-benchmark.mjs report.json` with
a raw-pose report from `tools/ar-image-stress.mjs`.

The combined browser regression was run while both endurance sessions
were active. The Scoop Loop placement test intermittently entered
"TRACKING LOST / ORDER PAUSED" under this contention; its standalone
test passed after changing the fixture to explicitly deliver distinct
frames and allowing a longer startup interval. Other browser
scenarios passed. Keep this as evidence of load sensitivity, not a
completed all-green combined run or proof of a game-side defect.

### Delayed delivery, sensor fault and repeated recovery

Video freshness previously trusted the new delivered-frame counter and the
callback's current time even when available capture metadata described an
old frame. Freshness now uses capture metadata first, then presentation
metadata, then callback arrival if neither timestamp is usable. It rejects
over-age frames and non-increasing timestamps during uninterrupted delivery,
and consumes rejected counters rather than accepting the same frame twice.
Presentation is not physical exposure time; the fallback is best effort.
The synchronized surface path also rejects delayed delivery before advancing
the estimator, using its existing 250 ms limit; presentation time is not
substituted into the IMU synchronization clock. Nonfinite or future causal
queue timestamps and malformed frame timestamps fail closed. No thresholds,
game defaults, vendor code or progress data changed.

The seeded timing regression ran 1,000 loss/recovery cycles, with 3,000
accepted camera frames and out-of-order sensor input; every stale frame
was rejected and no later valid sample was poisoned.

Actual browser tests:
[marker](./benchmarks/marker-recovery-cycles.json) and
[image](./benchmarks/image-recovery-cycles.json) ran 100 complete recovery
cycles each. Each includes 34 visual blackouts, 33 frozen camera feeds and
33 artificially delayed capture timestamps (one second old, even though
fresh pixels were delivered). Each failure was held for at least 300 ms
after observed loss. Every fault suppressed camera/placement matrices,
every recovery advanced the provider revision, and all camera tracks
and owned elements were released. Zero runtime errors. Both providers
rejected 165 stale deliveries. Median observed loss/recovery in ms:
marker blank 65/173, freeze 242/267, delay 61/240;
image blank 55/204, freeze 466/307, delay 40/258. This uses generated
pixels and software WebGL, not physical camera qualification.

Reproduce with a local HTTP server, installed Playwright and
`AR_RECOVERY_CYCLES=100 AR_SOAK_PROVIDER=marker node tools/ar-recovery-cycles.mjs`;
repeat with `AR_SOAK_PROVIDER=mindar`. The script exercises the actual
providers, not a simulated pose, and fails if interaction becomes possible
during a sustained fault. The prior requested one-hour rendered marker
soak was interrupted at the environment boundary and remains incomplete;
do not sum separate sessions as one continuous soak.

[Sensor and optical stress](./benchmarks/monado-sensor-stress.json) extends
the previously cited CC BY 4.0 Monado MIO09 reference (archive/calibration
checksums match previous runs). Replay includes seeded Gaussian
accelerometer and gyro noise, bias, IMU timestamp jitter, dropped samples,
blackouts, principal-point offset, anisotropic focal error and simulated
radial image distortion. No runtime errors across 13 variants; 11 failed
the trajectory screen and two were inconclusive. Baseline position RMS
26.9 cm; high added noise 20.6 cm and bias 18.2 cm. Lower error on
incorrect inputs is not evidence for improved calibration or tuning.
Anisotropic focal error and barrel distortion yielded no metric poses.
Both low-error variants (principal-point offset and pincushion distortion)
initialized late and had insufficient reference excursion. The separate
[analytic smoke](./benchmarks/synthetic-sensor-smoke.json) had zero metric
poses even in baseline; no comparative accuracy conclusions are drawn.
Run `node tools/ar-sensor-stress.mjs /path/to/recording.json` against a
prepared Monado manifest (or omit the path for analytic smoke). Noise,
bias and distortion magnitudes are deliberate inputs, not measurements
from phones. These tests reaffirm the experimental markerless status.

Scoop Loop's placement regression now logs mode/feedback transitions and
only retries taps while the game is waiting for placement, rather than
tapping a placed board with disabled Start during tracking loss.
A separate [4x CPU throttle run](./benchmarks/scoop-loop-placement-4x.json)
passed permission denial/cancellation, actual image pose acquisition,
placement, freeze/recovery during an active order, checkpoint checks,
return to 3D and replay. The default 2x run also passed. These are host
tests, not proof that the previous intermittent failure is impossible.
Use AR_GAME_CPU_RATE=4 with tools/ar-browser-check.mjs to repeat.

All 13 browser scenarios in the combined regression passed, including the
previously intermittent Scoop Loop placement. During concurrent recovery
stress the first combined unit run passed 152/153 tests; Scoop Loop's
unrelated census-worker cancellation test failed its timing-sensitive
assertion. On an isolated rerun after merging the latest Tactical Gym
changes, 168/168 tests passed (including census cancellation, the new
timestamp scheduler regression and added Tactical Gym fixtures).
Tactical Gym's browser integration also passed independently on the
merged revision. Neither game's files were modified in this AR pass.

### Compound faults and camera optical changes

Camera configuration is now latched by a shared guard at video resize and
orientation events, render polls, and solver boundaries. It compares
decoded dimensions, active track identity, camera identity, orientation,
zoom, requested track dimensions and crop mode when present. A CSS
viewport resize alone is not a camera change. A changed configuration
invalidates the provider, releases the camera, blocks stale in-flight
results and requires a new session, even if the original configuration
returns. The compositor also clears camera matrices and metric flags on
invalid render input rather than exposing old provider poses.

Seven deterministic component tests exercise compound camera, motion
and graphics interruption, restoration order, orientation change and
reversion between polls, track replacement, crop/resolution changes,
provider cleanup, and late image-worker results. The tests use mocked
camera/graphics inputs and real shared code; they are not live browser
or physical device tests. Two new optional browser checks are prepared,
but not added to the default suite until they can be run:
`node tools/ar-combined-fault-browser-check.mjs` (real canvas-stream
resolution changes and combined camera/motion/WebGL failure) and
`node tools/ar-target-diversity-check.mjs` (five distinct synthetic
image targets, real compiler, independent projected reference poses
and cross-target negatives). They are syntax-checked only in this
environment, which has no usable approved local Chromium binary.

### Target feature distribution

The validated compiled format supports an optional details report,
including feature counts and 4x4 spatial distribution at the largest
matching/tracking levels. This is a diagnostic only; do not treat
feature counts or spatial spread as recognition or accuracy guarantees.
The [shipped compiled target](./benchmarks/target-feature-inspection.json)
has 272 matching points and 43 tracking points at the largest levels,
both occupying all 16 cells; the most populated cells contain 10.3%
and 11.6% of the respective features. The parser test also checks
a two-target envelope assembled from the real compiled body, which
tests structural indexing only, not visual distinctness.

### Markerless parameter and resolution screening

The same three CC BY 4.0 Monado short recordings were downloaded again
and their published archive/calibration checksums matched the earlier
reports. The [tuning screen](./benchmarks/monado-tuning-screen.json)
tested 12 fixed configurations per recording, varying FAST threshold,
gyro/accelerometer noise and bias noise assumptions. Across 36 runs,
zero passed the complete reference trajectory screen and zero engine
errors occurred. All 24 noise/bias variants produced identical
trajectory, coverage, initialization and recovery metrics to their
respective baselines; this is an observation for these recordings,
not proof that the parameters are unused in every engine path.
FAST 25 reduced panorama RMS to 4.14 cm but did not meet all acceptance
criteria; FAST 8 made the back-and-forth RMS 53.2 cm.

The [resolution screen](./benchmarks/monado-resolution-screen.json)
rectifies the same recordings at 320x240 and 640x480 with focal length
scaled proportionally (identical calibrated field of view). Six more
runs, no engine errors and no complete trajectory passes. Vertical
motion RMS was 30.1/26.9/22.9 cm at 320/480/640 wide; panorama RMS
was 5.6/11.8/12.3 cm. Back-and-forth had no metric poses at the two
alternate sizes; the 480-wide baseline's low 1.68 cm RMS was on a
late segment with insufficient reference excursion. Neither changing
noise assumptions nor changing resolution reliably resolves the
accuracy problem. No tracking thresholds or game defaults changed.

Reproduce using `node tools/ar-tuning-screen.mjs /path/to/recording.json ...`
and the existing Monado conversion tool with `--width 320 --height 240
--focal 160` or `--width 640 --height 480 --focal 320`, followed by
`node tools/ar-replay.mjs`. Raw archives are not redistributed.

The one-hour marker soak is explicitly omitted at the project owner's
request; the existing partial and completed shorter endurance evidence
remains available.

Full merged unit and game regression: 194/194 passed, including the new
configuration, compound-fault and compiled-feature inspection tests.
No game files were edited. Live browser regressions were not run in
this environment.
