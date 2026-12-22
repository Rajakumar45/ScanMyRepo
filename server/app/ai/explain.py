"""AI layer: turn a raw finding into a plain-English explanation + fix.

This is ScanMyRepo's differentiator — raw scanners already exist; clear,
actionable guidance is what makes it useful (and demo-worthy). If no API key
is set, every finding still gets a solid rule-based explanation, so the
product is fully functional offline.
"""
from __future__ import annotations

import os

try:
    from anthropic import Anthropic
except ImportError:  # anthropic not installed — fall back gracefully
    Anthropic = None  # type: ignore

MODEL = "claude-opus-4-8"

# Rule-based fallbacks keyed by category — never leave a finding unexplained.
_FALLBACK = {
    "secret": (
        "A credential appears to be hard-coded in the repository. Anyone with "
        "read access to the code (or the public internet, if the repo is public) "
        "can use it to impersonate you or run up charges.",
        "Revoke/rotate the key immediately, move it to an environment variable "
        "or a secrets manager, and add the file to .gitignore. Note: deleting it "
        "in a new commit does NOT remove it from git history — rotate the key.",
    ),
    "dependency": (
        "This package version has a known published vulnerability. Attackers "
        "actively scan for these, so a vulnerable dependency is a common way apps "
        "get compromised.",
        "Upgrade to the latest patched version, then re-run the scan to confirm "
        "the advisory is resolved.",
    ),
    "config": (
        "A sensitive configuration file was committed. These files often contain "
        "secrets or expose how the system is configured.",
        "Remove the file from the repo, rotate anything it contained, and add it "
        "to .gitignore so it is not re-committed.",
    ),
}


def ai_enabled() -> bool:
    return bool(Anthropic and os.getenv("ANTHROPIC_API_KEY"))


def _fallback(finding: dict) -> tuple[str, str]:
    # Special-case the "missing file" config finding, which the generic
    # "committed file" wording doesn't fit.
    if "No .gitignore" in finding.get("title", ""):
        return (
            "Without a .gitignore, secrets, build artifacts, and local config "
            "can be committed by accident — a leading cause of leaked keys.",
            "Add a .gitignore for your stack (see github.com/github/gitignore) "
            "before committing anything else.",
        )
    return _FALLBACK.get(finding["category"], ("Potential security issue.", "Review and fix."))


def explain_findings(findings: list[dict]) -> list[dict]:
    """Attach `explanation` and `fix` to each finding, in place."""
    if not findings:
        return findings

    if not ai_enabled():
        for f in findings:
            f["explanation"], f["fix"] = _fallback(f)
        return findings

    client = Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))
    for f in findings:
        try:
            prompt = (
                "You are a security engineer. In 2 short sentences, explain this "
                "finding to a junior developer, then give a 1-sentence concrete fix. "
                "Reply as exactly two lines:\nEXPLANATION: ...\nFIX: ...\n\n"
                f"Finding: {f['title']}\nCategory: {f['category']}\n"
                f"Severity: {f['severity']}\nDetail: {f['detail']}"
            )
            msg = client.messages.create(
                model=MODEL,
                max_tokens=300,
                messages=[{"role": "user", "content": prompt}],
            )
            text = "".join(b.text for b in msg.content if b.type == "text")
            exp, fix = _parse(text)
            f["explanation"] = exp or _fallback(f)[0]
            f["fix"] = fix or _fallback(f)[1]
        except Exception:  # any API error — fall back, never break the scan
            f["explanation"], f["fix"] = _fallback(f)
    return findings


def _parse(text: str) -> tuple[str, str]:
    exp, fix = "", ""
    for line in text.splitlines():
        line = line.strip()
        if line.upper().startswith("EXPLANATION:"):
            exp = line.split(":", 1)[1].strip()
        elif line.upper().startswith("FIX:"):
            fix = line.split(":", 1)[1].strip()
    return exp, fix
