"""Config / hygiene risk checks — cheap, high-signal issues reviewers care about."""
from __future__ import annotations

from .repo import RepoFile

# Files that should essentially never be committed.
RISKY_FILES = {
    ".env": ("high", "Environment file committed", "May leak real secrets/config."),
    ".env.local": ("high", "Local env file committed", "Often holds live credentials."),
    ".env.production": ("critical", "Production env file committed", "Likely leaks prod secrets."),
    "id_rsa": ("critical", "SSH private key committed", "Grants server access if leaked."),
    ".npmrc": ("medium", ".npmrc committed", "May contain an auth token."),
    ".pypirc": ("medium", ".pypirc committed", "May contain a PyPI token."),
    "credentials.json": ("high", "Credentials file committed", "Likely holds API/service keys."),
    ".htpasswd": ("medium", ".htpasswd committed", "Exposes password hashes."),
}


def scan_configs(files: list[RepoFile]) -> list[dict]:
    out: list[dict] = []
    present = {f.path.rsplit("/", 1)[-1].lower(): f.path for f in files}

    for base, (sev, title, why) in RISKY_FILES.items():
        if base in present:
            out.append({
                "category": "config",
                "severity": sev,
                "title": title,
                "file": present[base],
                "line": None,
                "detail": why,
            })

    # No .gitignore at all is a common beginner mistake.
    if not any(f.path == ".gitignore" for f in files):
        out.append({
            "category": "config",
            "severity": "low",
            "title": "No .gitignore found",
            "file": None,
            "line": None,
            "detail": "Secrets and build artifacts can be committed by accident.",
        })
    return out
