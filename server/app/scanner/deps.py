"""Dependency vulnerability scanning via OSV.dev.

OSV is free, needs no API key, and covers npm, PyPI, and more. We parse common
manifests, then batch-query OSV for known vulnerabilities.
"""
from __future__ import annotations

import json
import re

import httpx

from .repo import RepoFile

OSV_BATCH_URL = "https://api.osv.dev/v1/querybatch"


def _parse_package_json(content: str) -> list[tuple[str, str, str]]:
    """Return (ecosystem, name, version) from a package.json."""
    out: list[tuple[str, str, str]] = []
    try:
        data = json.loads(content)
    except json.JSONDecodeError:
        return out
    for key in ("dependencies", "devDependencies"):
        for name, ver in (data.get(key) or {}).items():
            ver = str(ver).lstrip("^~>=< ").strip()
            if re.match(r"^\d", ver):  # skip ranges/tags we can't pin
                out.append(("npm", name, ver))
    return out


def _parse_requirements(content: str) -> list[tuple[str, str, str]]:
    out: list[tuple[str, str, str]] = []
    for line in content.splitlines():
        line = line.split("#", 1)[0].strip()
        m = re.match(r"^([A-Za-z0-9_.\-]+)\s*==\s*([0-9][\w.]*)", line)
        if m:
            out.append(("PyPI", m.group(1), m.group(2)))
    return out


def _collect(files: list[RepoFile]) -> list[tuple[str, str, str, str]]:
    """Return (ecosystem, name, version, source_file)."""
    pkgs: list[tuple[str, str, str, str]] = []
    for f in files:
        base = f.path.rsplit("/", 1)[-1].lower()
        if base == "package.json":
            pkgs += [(e, n, v, f.path) for e, n, v in _parse_package_json(f.content)]
        elif base in ("requirements.txt", "requirements-dev.txt"):
            pkgs += [(e, n, v, f.path) for e, n, v in _parse_requirements(f.content)]
    return pkgs


def _severity_from_osv(vuln: dict) -> str:
    # OSV severity is inconsistent; infer from CVSS score when present.
    for sev in vuln.get("severity", []) or []:
        score = sev.get("score", "")
        m = re.search(r"/AV:", score)  # CVSS vector — treat as high by default
        if m:
            return "high"
    return "medium"


def scan_dependencies(files: list[RepoFile]) -> list[dict]:
    pkgs = _collect(files)
    if not pkgs:
        return []

    queries = [
        {"version": v, "package": {"name": n, "ecosystem": e}}
        for (e, n, v, _src) in pkgs
    ]
    try:
        with httpx.Client(timeout=30) as client:
            resp = client.post(OSV_BATCH_URL, json={"queries": queries})
            resp.raise_for_status()
            results = resp.json().get("results", [])
    except (httpx.HTTPError, json.JSONDecodeError):
        return []  # OSV unreachable — fail soft, don't break the scan

    out: list[dict] = []
    for (eco, name, ver, src), res in zip(pkgs, results):
        vulns = res.get("vulns") or []
        if not vulns:
            continue
        ids = ", ".join(v.get("id", "?") for v in vulns[:5])
        sev = max((_severity_from_osv(v) for v in vulns), default="medium",
                  key=lambda s: {"high": 2, "medium": 1}.get(s, 0))
        out.append({
            "category": "dependency",
            "severity": sev,
            "title": f"Vulnerable dependency: {name}@{ver}",
            "file": src,
            "line": None,
            "detail": f"{eco} · {name}@{ver} · {len(vulns)} advisory(ies): {ids}",
        })
    return out
