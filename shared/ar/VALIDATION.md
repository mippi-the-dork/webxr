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

Optional Brown-Conrady distortion coefficients are k1, k2, p1, p2. Leave them zero after rectification. The CLI reads frame files relative to the manifest; the browser matches selected local files by basename (use unique names). The replay reports metric frame count, initialization time, losses, recoveries, plane count, processing time and, only when actual metric poses and truth are present, initial-pose-aligned position and rotation RMSE and path-length ratio. This is not a full SLAM benchmark or surface-boundary accuracy measurement.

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

[Executed benchmark summary](./benchmarks/monado-short-updown.json) includes source checksums and measured metrics. 185 frames, 3,417 IMU samples consumed, 92 metric frames, first metric pose after 1.73 s, zero processing errors. Position RMS error after initial-pose alignment was 0.269 m; orientation RMS error 0.69 degrees. Estimated path length was 2.93 times the reference. No planes were detected in this short sequence. This is a **scale-accuracy failure**, not successful surface validation. A headset is not a phone, and the short vertical sequence does not test horizontal placement. Additional recordings, real-phone calibration and plane accuracy tests are necessary before any claim of reliable surface tracking.

## Browser integration

Start a local static server at repository root (for example `python -m http.server 8773`); with Playwright available, run `node tools/ar-browser-check.mjs`. Set `AR_BROWSER=webkit` to exercise desktop WebKit, `AR_BASE` for a different server, and `AR_BROWSER_EXECUTABLE` for a locally installed browser binary. The test runs a seeded campaign save, fake permission responses, real MindAR using synthetic camera video, loss/recovery, camera track termination, active order freeze and resumption, and the browser raw replay tool. Chromium uses twofold CPU throttling for the active-order test. These checks do not emulate actual camera hardware or mobile thermal conditions.

### Browser evidence from this pass

- Chromium: full integration sequence passed, including real MindAR tracking with generated camera video, denial, unanswered permission cancellation, late camera grant release, repeated start/exit, order freeze/resumption, twofold CPU throttling, and browser raw replay.
- Desktop headless WebKit: WASM replay passed with all 120 synthetic frames; camera-denial and late-grant cancellation passed. One run also successfully placed, lost/reacquired and exited MindAR while preserving the checkpoint and ending camera tracks. Repeated camera startup with the synthetic feed was intermittent (video failed to become ready); a bounded video startup timeout was added. The full WebKit integration sequence is not a verified pass. This is not a physical Safari result.
