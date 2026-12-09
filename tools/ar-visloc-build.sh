#!/usr/bin/env bash
# Research only. Usage: bash tools/ar-visloc-build.sh /absolute/path/to/upstream /absolute/path/to/output
set -euo pipefail
src="$(realpath "$1")"
out="$(realpath -m "$2")"
pin=ec628ee84d8d7355f90e1a1ad686573ee4184f35
test "$(git -C "$src" rev-parse HEAD)" = "$pin"
test -z "$(git -C "$src" status --porcelain --untracked-files=no)"
mkdir -p "$out"
cd "$src/bindings/wasm"
rustup target add --toolchain 1.94.0 wasm32-unknown-unknown
test "$(wasm-bindgen --version)" = "wasm-bindgen 0.2.129"
cargo +1.94.0 metadata --locked --filter-platform wasm32-unknown-unknown --format-version 1 > "$out/cargo-metadata.json"
# Inventory resolved package declarations, excluding dependencies unreachable on this target.
python3 - "$out/cargo-metadata.json" "$out/licenses.json" <<'PY'
import json,sys
m=json.load(open(sys.argv[1])); nodes={n['id']:n for n in m['resolve']['nodes']}
root=m['resolve']['root']; assert root
seen=set(); pending=[root]
while pending:
    i=pending.pop()
    if i in seen: continue
    seen.add(i)
    pending.extend(d['pkg'] for d in nodes[i]['deps'] if any(k['kind']!='dev' for k in d['dep_kinds']))
packages=[{k:p.get(k) for k in ['name','version','license','license_file','source','manifest_path']} for p in m['packages'] if p['id'] in seen]
json.dump(sorted(packages,key=lambda p:(p['name'],p['version'])),open(sys.argv[2],'w'),indent=2)
PY
RUSTFLAGS="-C target-feature=+simd128" cargo +1.94.0 build --locked --release --lib --target wasm32-unknown-unknown
wasm-bindgen --target web --no-typescript --out-dir "$out/pkg" target/wasm32-unknown-unknown/release/visloc_wasm.wasm
printf '{"type":"module"}\n' > "$out/pkg/package.json"
cp "$src/LICENSE-MIT" "$src/LICENSE-APACHE" "$out/"
cp Cargo.lock "$out/"
printf '%s\n' "$pin" > "$out/upstream-commit.txt"
(cd "$out"; sha256sum pkg/*.wasm pkg/*.js Cargo.lock > SHA256SUMS)
node --input-type=module - "$out/pkg/visloc_wasm.js" <<'JS'
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {dirname,join} from 'node:path';
const file=process.argv[2],m=await import(pathToFileURL(file));
await m.default({module_or_path:await readFile(join(dirname(file),'visloc_wasm_bg.wasm'))});
if(m.threadedBuild()||m.threads()!==1||typeof m.Vio!=='function')throw Error('Wrong WASM interface');
console.log('Single-threaded module initialization passed');
JS
