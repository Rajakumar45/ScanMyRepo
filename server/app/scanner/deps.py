"""Dependency vulnerability scanning via OSV.dev.

OSV is free, needs no API key, and covers npm, PyPI, and more. We parse common
manifests, then batch-query OSV for known vulnerabilities.
"""
from __future__ import annotations

import json
import re
from concurrent.futures import ThreadPoolExecutor

import httpx

from .repo import RepoFile

OSV_BATCH_URL = "https://api.osv.dev/v1/querybatch"
OSV_VULN_URL = "https://api.osv.dev/v1/vulns/"
MAX_LOOKUPS = 300  # cap advisory detail requests per scan

_RANK = {"critical": 4, "high": 3, "medium": 2, "low": 1}
_OSV_LEVELS = {"CRITICAL": "critical", "HIGH": "high", "MODERATE": "medium",
               "MEDIUM": "medium", "LOW": "low"}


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


def _fetch_severities(ids: set[str]) -> dict[str, str]:
    """Look up each advisory's published severity.

    The batch endpoint returns only advisory ids, so details need a request
    each. GitHub advisories (GHSA) carry a severity label, so they go first.
    Advisories without a usable label are left out of the result.
    """
    ordered = sorted(ids, key=lambda i: (not i.startswith("GHSA-"), i))[:MAX_LOOKUPS]

    with httpx.Client(timeout=10) as client:
        def lookup(vuln_id: str) -> tuple[str, str | None]:
            try:
                resp = client.get(OSV_VULN_URL + vuln_id)
                resp.raise_for_status()
                label = (resp.json().get("database_specific") or {}).get("severity")
            except (httpx.HTTPError, json.JSONDecodeError):
                return vuln_id, None
            return vuln_id, _OSV_LEVELS.get(str(label).upper())

        with ThreadPoolExecutor(max_workers=20) as pool:
            return {i: sev for i, sev in pool.map(lookup, ordered) if sev}


def _count_declared(files: list[RepoFile]) -> int:
    """Count every package listed, including ones with no version we can check."""
    total = 0
    for f in files:
        base = f.path.rsplit("/", 1)[-1].lower()
        if base == "package.json":
            try:
                data = json.loads(f.content)
            except json.JSONDecodeError:
                continue
            total += sum(len(data.get(k) or {}) for k in ("dependencies", "devDependencies"))
        elif base in ("requirements.txt", "requirements-dev.txt"):
            total += sum(bool(re.match(r"\s*[A-Za-z0-9]", ln)) for ln in f.content.splitlines())
    return total


def scan_dependencies(files: list[RepoFile]) -> tuple[list[dict], dict]:
    """Return (findings, coverage).

    Coverage says how many listed packages were really looked up, so a clean
    result is never confused with one where nothing could be checked.
    """
    pkgs = _collect(files)
    coverage = {
        "packages_listed": _count_declared(files),
        "packages_checked": len(pkgs),
        "lookup_failed": False,
    }
    if not pkgs:
        return [], coverage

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
        # OSV unreachable: keep the other results, but say nothing was checked.
        return [], {**coverage, "packages_checked": 0, "lookup_failed": True}

    severities = _fetch_severities(
        {v["id"] for res in results for v in res.get("vulns") or [] if "id" in v}
    )

    out: list[dict] = []
    for (eco, name, ver, src), res in zip(pkgs, results):
        vulns = res.get("vulns") or []
        if not vulns:
            continue
        ids = ", ".join(v.get("id", "?") for v in vulns[:5])
        # Worst known severity wins; "medium" when no advisory publishes one.
        known = [severities[v["id"]] for v in vulns if v.get("id") in severities]
        sev = max(known, default="medium", key=_RANK.__getitem__)
        out.append({
            "category": "dependency",
            "severity": sev,
            "title": f"Vulnerable dependency: {name}@{ver}",
            "file": src,
            "line": None,
            "detail": f"{eco} · {name}@{ver} · {len(vulns)} advisory(ies): {ids}",
        })
    return out, coverage
