#!/usr/bin/env bash
# Explicitly authorized game-only local preview. Never commit output.
set -euo pipefail
root="$(cd "$(dirname "$0")/../.." && pwd)"
out="$(realpath -m "${1:?Choose a new output directory outside the repository}")"
case "$out/" in "$root/"*) echo "Output must be outside repository"; exit 1;; esac
test ! -e "$out"
mkdir -p "$out"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
cd "$work"
npm pack --ignore-scripts @8thwall/engine-binary@1.0.0
tar -xzf 8thwall-engine-binary-1.0.0.tgz
test -f package/dist/xr.js
test -f package/LICENSE
mkdir "$out/engine"
cp -a package/. "$out/engine/"
cp "$root/tools/8thwall-game-preview/index.html" "$root/tools/8thwall-game-preview/preview.mjs" "$out/"
cp "$root/ice-cream-park/vendor/three.module.js" "$out/three.module.js"
(cd "$out"; find engine -type f -print0 | sort -z | xargs -0 sha256sum > ENGINE-SHA256SUMS)
echo "Private preview staged at $out. Serve over HTTPS for mobile testing. No binaries committed."
