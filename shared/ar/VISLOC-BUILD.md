# Isolated visloc build and benchmark

Pinned source: https://github.com/rsasaki0109/visloc-rs/tree/ec628ee84d8d7355f90e1a1ad686573ee4184f35
Rust 1.94.0; wasm-bindgen-cli 0.2.129 (from bindings/wasm/Cargo.lock).
No runtime deployment. Single-threaded SIMD CPU path; no WebGPU or isolation required by design, not verified yet. No upstream demo, uploads or service worker.

On a Linux developer machine with git, rustup, Python 3 and Node 22:

```sh
git clone https://github.com/rsasaki0109/visloc-rs.git /tmp/visloc-research
git -C /tmp/visloc-research checkout --detach ec628ee84d8d7355f90e1a1ad686573ee4184f35
rustup toolchain install 1.94.0 --profile minimal
cargo +1.94.0 install wasm-bindgen-cli --version 0.2.129 --locked
bash tools/ar-visloc-build.sh /tmp/visloc-research /tmp/visloc-build
node tools/ar-visloc-replay.mjs --self-test
```

Inspect licenses.json for each reachable normal/build dependency's SPDX expression and license file. This inventory is not a legal clearance or complete notice bundle. Audit target-specific dependency resolution, generated glue, linked code and third-party notices before distribution. Never deploy research artifacts automatically.

For each previously prepared Monado manifest, run both rotation-only and full-extrinsics against the original calibration using tools/ar-visloc-replay.mjs. Retain incomplete runs and compare the existing tinyvio reports under unchanged gates. No physical test claim.

Current environment cannot resolve GitHub via shell and has no rustc/cargo. Build script is prepared but actual compilation and engine replay remain unverified. Lockfile contains 169 package entries (three local, 166 registry, zero Git); includes optional and non-WASM dependencies. Do not interpret this as a final binary dependency count.
