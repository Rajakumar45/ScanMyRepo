"""Regex-based secret detection.

Deliberately dependency-free so the MVP runs anywhere. Each rule is tuned to
keep false positives low (anchored prefixes, length checks). A later version
can swap in gitleaks without changing the API.
"""
from __future__ import annotations

import re
from dataclasses import dataclass

from .repo import RepoFile


@dataclass
class SecretRule:
    name: str
    severity: str
    pattern: re.Pattern


RULES: list[SecretRule] = [
    SecretRule("AWS Access Key ID", "critical",
               re.compile(r"\b(AKIA|ASIA)[0-9A-Z]{16}\b")),
    SecretRule("AWS Secret Access Key", "critical",
               re.compile(r"(?i)aws_secret_access_key\s*[=:]\s*['\"]?([A-Za-z0-9/+=]{40})")),
    SecretRule("Private Key Block", "critical",
               re.compile(r"-----BEGIN (?:RSA |EC |OPENSSH |DSA |PGP )?PRIVATE KEY-----")),
    SecretRule("GitHub Token", "critical",
               re.compile(r"\b(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{36,}\b")),
    SecretRule("Anthropic API Key", "critical",
               re.compile(r"\bsk-ant-[A-Za-z0-9_-]{20,}\b")),
    SecretRule("OpenAI API Key", "critical",
               re.compile(r"\bsk-(?:proj-)?[A-Za-z0-9]{20,}\b")),
    SecretRule("Google API Key", "high",
               re.compile(r"\bAIza[0-9A-Za-z_-]{35}\b")),
    SecretRule("Slack Token", "high",
               re.compile(r"\bxox[baprs]-[0-9A-Za-z-]{10,}\b")),
    SecretRule("Stripe Secret Key", "critical",
               re.compile(r"\bsk_live_[0-9a-zA-Z]{20,}\b")),
    SecretRule("JWT", "medium",
               re.compile(r"\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b")),
    SecretRule("Generic Hardcoded Secret", "medium",
               re.compile(r"(?i)(?:api[_-]?key|secret|passwd|password|token)\s*[=:]\s*['\"]([^'\"\s]{12,})['\"]")),
]

# Values that look like secrets but are placeholders — skip them.
_PLACEHOLDER = re.compile(
    r"(?i)(example|changeme|your[_-]?|xxx+|placeholder|dummy|test|sample|<.*>|\.\.\.)"
)


def _preview(match: str) -> str:
    if len(match) <= 8:
        return match[:2] + "***"
    return match[:4] + "***" + match[-2:]


def scan_secrets(files: list[RepoFile]) -> list[dict]:
    out: list[dict] = []
    for f in files:
        for i, line in enumerate(f.content.splitlines(), start=1):
            if len(line) > 1000:  # skip minified/huge lines
                continue
            for rule in RULES:
                m = rule.pattern.search(line)
                if not m:
                    continue
                token = m.group(m.lastindex or 0)
                if _PLACEHOLDER.search(token):
                    continue
                out.append({
                    "category": "secret",
                    "severity": rule.severity,
                    "title": f"{rule.name} committed to source",
                    "file": f.path,
                    "line": i,
                    "detail": f"{rule.name}: {_preview(token)}",
                })
                break  # one finding per line is enough
    return out
