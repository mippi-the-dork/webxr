# Visloc raw capture and replay
The experimental lab can opt in before startup. A separate .arvis format preserves
exact submitted integer-nanosecond timestamps, grayscale frames and the packed
IMU batches (including future bracketing samples and empty batches). The existing
.arrec format and tinyvio replay remain unchanged. Capture is local, in memory,
bounded to 30 seconds, 64 MiB pixels, 900 frames and 12,000 IMU samples. Explicit
download is required. No device identifier, audio or wall clock date is stored.
Capture ends on interruption, failure, exit, limits or explicit stop. A submitted
frame can have no observed result if capture stops while processing is in flight.
Replay uses the pinned single-thread WASM engine and recomputes marker detection
and fusion. Agreement is not physical accuracy. Render polling, dropped frames,
camera delivery gaps and external runtime events are not fully reproduced.
