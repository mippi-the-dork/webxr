# Third-party tracking artifacts
- Viro Web Renderer **1.4.1**: https://www.npmjs.com/package/@reactvision/viro-web-renderer
  (https://github.com/ReactVision/viro-web-renderer). Unmodified arSession,
  sceneApi, poseFilter, slamLoader and tinyvio-slam WASM/glue. MIT LICENSE and
  vendor THIRD-PARTY-LICENSES.md included. No Viro renderer binary included.
- MindAR **1.2.5**: https://www.npmjs.com/package/mind-ar
  (https://github.com/hiukim/mind-ar-js). Unmodified image-only ESM distribution
  (mindar-image.prod.js and its two local dependency chunks). MIT LICENSE
  included. Embedded upstream license notices are retained; the Apache 2.0
  license text for bundled TensorFlow.js is also provided.
- Three.js r180: existing repository vendor at ice-cream-park/vendor;
  MIT license alongside it.

Upstream npm tarball SHA-256 (for reproducibility):
- Viro 1.4.1: `efa659c1757e4dd76df7d444dd160f89d9c9e4c58810a76315068c0ed06a788c`
- MindAR 1.2.5: `e14a0f6e1bdd85beb757d72354999a967efcaaac2fc9a036ce1852ea2d6c5193`
