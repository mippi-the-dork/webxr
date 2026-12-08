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
