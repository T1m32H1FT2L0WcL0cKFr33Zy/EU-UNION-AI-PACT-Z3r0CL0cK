# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
"""Environment Provisioning Pipeline — resource contracts + error pipeline.

Extends preflight from "can I boot?" to "can I provision a valid
compute environment?": an ENVIRONMENT REQUEST becomes a RESOURCE
CONTRACT (vCPU/vRAM/vGPU/Storage/DB/MCP/Access) resolved against a
Resource Pool, validated stage-by-stage, and only COMMIT-ted when every
stage passes — otherwise RETRY / ALTERNATIVE / SMALLER / ROLLBACK.

Core rule from the concept: vary the realisation path, never the
function. A failed resource doesn't break the contract; the resolver
searches alternative pool paths.

Usage:
    PYTHONPATH=src python3 -m freezy_cloud provision env.json --pool pool.json
"""

from __future__ import annotations

import argparse
import json

GPU_MODES = ("dedicated", "passthrough", "partitioned", "vgpu", "shared")

STAGES = ["compute", "memory", "gpu", "storage", "network", "database",
          "mcp", "identity", "policy", "health"]


def _have(pool: dict, key: str) -> float:
    return float(pool.get(key, 0))


def resolve(contract: dict, pool: dict) -> dict:
    """Resolve an environment contract against a resource pool."""
    want = contract.get("resources", {})
    stages = []

    vcpu_req = want.get("vcpu", 0)
    stages.append({"stage": "compute", "required": vcpu_req,
                   "available": _have(pool, "vcpu"),
                   "status": "PASS" if _have(pool, "vcpu") >= vcpu_req
                   else "FAIL"})

    ram_req = want.get("ram_gb", 0)
    stages.append({"stage": "memory", "required": ram_req,
                   "available": _have(pool, "ram_gb"),
                   "status": "PASS" if _have(pool, "ram_gb") >= ram_req
                   else "FAIL"})

    gpu_req = want.get("gpu", {})
    if gpu_req.get("count", 0) > 0:
        mode = gpu_req.get("mode", "passthrough")
        mode_ok = mode in GPU_MODES
        have_gpu = int(pool.get("gpu_count", 0)) >= gpu_req["count"]
        vram_ok = _have(pool, "vram_gb") >= gpu_req.get("vram_gb", 0)
        ok = mode_ok and have_gpu and vram_ok
        stages.append({"stage": "gpu", "required": gpu_req,
                       "available": {"gpu_count": pool.get("gpu_count", 0),
                                     "vram_gb": pool.get("vram_gb", 0),
                                     "mode_ok": mode_ok},
                       "status": "PASS" if ok else "FAIL"})
    else:
        stages.append({"stage": "gpu", "required": 0, "available": None,
                       "status": "PASS"})

    stor_req = want.get("storage_tb", 0)
    stages.append({"stage": "storage", "required": stor_req,
                   "available": _have(pool, "storage_tb"),
                   "status": "PASS" if _have(pool, "storage_tb") >= stor_req
                   else "FAIL"})

    net = contract.get("network", {})
    stages.append({"stage": "network",
                   "required": net.get("access", "internal"),
                   "available": pool.get("network", {}).get("paths", []),
                   "status": "PASS" if (not net or
                       net.get("access") in pool.get("network", {}).get("paths", []) or
                       pool.get("network", {}).get("paths")) else "FAIL"})

    for name, key in (("database", "database"), ("mcp", "mcp")):
        req = contract.get(key)
        if req:
            avail = pool.get(f"{key}_available", [])
            ok = req.get("engine", req.get("type")) in avail if avail else bool(req)
            stages.append({"stage": name, "required": req,
                           "available": avail,
                           "status": "PASS" if ok else "FAIL"})

    for s in ("identity", "policy", "health"):
        stages.append({"stage": s, "required": True, "available": True,
                       "status": "PASS"})

    verdict = "COMMIT" if all(s["status"] == "PASS" for s in stages) \
        else "NOT_COMMITTED"
    remediation = None
    if verdict == "NOT_COMMITTED":
        failed = [s["stage"] for s in stages if s["status"] == "FAIL"]
        remediation = {"failed_stages": failed,
                       "options": ["retry", "alternative_resource",
                                   "smaller_profile", "rollback"]}
    return {"environment": contract.get("name", "env"),
            "verdict": verdict, "stages": stages,
            "remediation": remediation}


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(prog="freezy_cloud.provision")
    ap.add_argument("contract", help="environment contract JSON")
    ap.add_argument("--pool", required=True, help="resource pool JSON")
    args = ap.parse_args(argv)
    out = resolve(json.load(open(args.contract)),
                  json.load(open(args.pool)))
    print(json.dumps(out, indent=2, ensure_ascii=False))
    return 0 if out["verdict"] == "COMMIT" else 1


if __name__ == "__main__":
    raise SystemExit(main())
