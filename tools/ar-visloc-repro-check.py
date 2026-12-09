#!/usr/bin/env python3
"""Compare independent pinned build outputs; preserve evidence even on mismatch."""
import argparse
import hashlib
import json
from pathlib import Path

ASSETS = ("pkg/visloc_wasm_bg.wasm", "pkg/visloc_wasm.js", "pkg/package.json",
          "Cargo.lock", "LICENSE-MIT", "LICENSE-APACHE", "upstream-commit.txt")
PIN = "ec628ee84d8d7355f90e1a1ad686573ee4184f35"

def inventory(root):
    result = {}
    for path in ASSETS:
        data = (root / path).read_bytes()
        result[path] = {"bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()}
    review = json.loads((root / "distribution-review/manifest.json").read_text())
    if review["upstream"] != PIN or review["missing_evidence"] or review["unrecognized_declarations"]:
        raise ValueError("Incomplete distribution evidence")
    if review["publication_approved"] is not False:
        raise ValueError("Review must not authorize publication")
    declared = {a["path"]: {"bytes": a["bytes"], "sha256": a["sha256"]} for a in review["assets"]}
    if declared != result:
        raise ValueError("Asset inventory mismatch")
    for package in review["packages"]:
        for evidence in package["evidence"]:
            relative = "distribution-review/" + evidence["file"]
            file = (root / relative).resolve()
            if not file.is_relative_to(root.resolve()):
                raise ValueError("Unsafe evidence path")
            data = file.read_bytes()
            actual = {"bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()}
            if actual["sha256"] != evidence["sha256"]:
                raise ValueError("License evidence mismatch: " + relative)
            result[relative] = actual
    result["distribution-review/manifest.json"] = {"sha256": hashlib.sha256((root / "distribution-review/manifest.json").read_bytes()).hexdigest(), "bytes": (root / "distribution-review/manifest.json").stat().st_size}
    return result

def compare(a, b):
    left, right = inventory(a), inventory(b)
    keys = sorted(set(left) | set(right))
    differences = [{"path": k, "a": left.get(k), "b": right.get(k)} for k in keys if left.get(k) != right.get(k)]
    return {"identical": not differences, "compared": len(keys), "differences": differences,
            "a": left, "b": right, "publication_approved": False}

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("a", type=Path)
    parser.add_argument("b", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    try:
        report = compare(args.a, args.b)
    except Exception as error:
        report = {"identical": False, "error": str(error), "publication_approved": False}
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(report, indent=2) + "\n")
    print(json.dumps({k: v for k, v in report.items() if k not in ("a", "b")}))
    if not report["identical"]:
        raise SystemExit(1)
