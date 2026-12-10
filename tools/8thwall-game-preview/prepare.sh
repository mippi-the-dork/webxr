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
npm pack --ignore-scripts --json @8thwall/engine-binary@1.0.0 > pack.json
node --input-type=module -e 'import fs from "node:fs";import crypto from "node:crypto";const [p]=JSON.parse(fs.readFileSync("pack.json"));if(p.version!=="1.0.0"||p.name!=="@8thwall/engine-binary"||p.integrity!=="sha512-"+crypto.createHash("sha512").update(fs.readFileSync(p.filename)).digest("base64"))throw Error("Package integrity mismatch");console.log(JSON.stringify({name:p.name,version:p.version,integrity:p.integrity,bytes:p.size,unpackedBytes:p.unpackedSize}));'
tar -xzf 8thwall-engine-binary-1.0.0.tgz
test -f package/dist/xr.js
test -f package/LICENSE
mkdir "$out/engine"
cp -a package/. "$out/engine/"
cp "$root/tools/8thwall-game-preview/index.html" "$root/tools/8thwall-game-preview/preview.mjs" "$root/tools/8thwall-game-preview/application-rules.mjs" "$root/tools/8thwall-game-preview/performance-metrics.mjs" "$out/"
cp "$root/ice-cream-park/vendor/"{three.module.js,three.core.js,THREE-LICENSE.txt} "$out/"
(cd "$out"; find engine -type f -print0 | sort -z | xargs -0 sha256sum > ENGINE-SHA256SUMS)
echo "Private preview staged at $out. Serve over HTTPS for mobile testing. No binaries committed."
