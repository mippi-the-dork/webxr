#!/usr/bin/env python3
"""Conservative license evidence collection, not legal approval or deployment."""
import argparse
import hashlib
import json
import pathlib
import re
import shutil

PIN = "ec628ee84d8d7355f90e1a1ad686573ee4184f35"
ALLOWED = {"MIT", "Apache-2.0", "Zlib", "0BSD", "BSD-2-Clause", "Unlicense", "Unicode-3.0"}
def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def collect(build, upstream):
    build, upstream = build.resolve(), upstream.resolve()
    if (build / "upstream-commit.txt").read_text().strip() != PIN:
        raise ValueError("Unexpected upstream revision")
    inventory = json.loads((build / "licenses.json").read_text())
    out = build / "distribution-review"
    if out.exists():
        raise ValueError("Review directory already exists; use a fresh build")
    out.mkdir()
    rows = []
    for p in inventory:
        name, version = p["name"], p["version"]
        if not re.fullmatch(r"[A-Za-z0-9_.+-]+", name) or not re.fullmatch(r"[A-Za-z0-9_.+-]+", version):
            raise ValueError("Unsafe package identity")
        expression = p.get("license") or ""
        tokens = set(re.findall(r"[A-Za-z0-9.-]+", expression)) - {"OR", "AND"}
        root = pathlib.Path(p["manifest_path"]).resolve().parent
        files = []
        for directory in [root, upstream] if root.is_relative_to(upstream) else [root]:
            for file in sorted(directory.iterdir()):
                if file.is_file() and re.match(r"^(licen[cs]e|copying|notice|copyright|unlicense)([._-]|$)", file.name, re.I):
                    files.append(file)
        if p.get("license_file"):
            explicit = (root / p["license_file"]).resolve()
            if explicit.is_file() and explicit not in files:
                files.append(explicit)
        dest = out / "notices" / (name + "-" + version)
        dest.mkdir(parents=True)
        evidence = []
        for i, file in enumerate(dict.fromkeys(files)):
            target = dest / (str(i) + "-" + file.name)
            shutil.copyfile(file, target)
            evidence.append({"file": str(target.relative_to(out)), "sha256": digest(target)})
        # An SPDX declaration is not evidence that all required notices exist.
        rows.append({"name": name, "version": version, "license": expression,
                     "declared_permissive": bool(tokens) and tokens <= ALLOWED,
                     "evidence": evidence, "manual_review_required": True})
    assets = ["pkg/visloc_wasm.js", "pkg/visloc_wasm_bg.wasm", "pkg/package.json", "Cargo.lock", "LICENSE-MIT", "LICENSE-APACHE", "upstream-commit.txt"]
    manifest = {"upstream": PIN, "rust": "1.94.0", "wasm_bindgen": "0.2.129",
                "build": "single-thread SIMD128", "publication_approved": False,
                "assets": [{"path": a, "bytes": (build/a).stat().st_size, "sha256": digest(build/a)} for a in assets],
                "packages": rows,
                "missing_evidence": [r["name"]+"@"+r["version"] for r in rows if not r["evidence"]],
                "unrecognized_declarations": [r["name"]+"@"+r["version"] for r in rows if not r["declared_permissive"]]}
    (out / "manifest.json").write_text(json.dumps(manifest, indent=2)+"\n")
    print(json.dumps({"packages":len(rows),"with_evidence":sum(bool(r["evidence"]) for r in rows),
                      "missing_evidence":manifest["missing_evidence"],"unrecognized_declarations":manifest["unrecognized_declarations"],"publication_approved":False}))
    if manifest["unrecognized_declarations"]:
        raise ValueError("Unrecognized license declaration; investigate before distribution")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("build", type=pathlib.Path)
    parser.add_argument("upstream", type=pathlib.Path)
    args = parser.parse_args()
    collect(args.build, args.upstream)
