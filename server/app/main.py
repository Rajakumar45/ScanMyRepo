"""ScanMyRepo API — FastAPI entrypoint."""
from __future__ import annotations

import os
import uuid

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from .models import Coverage, Finding, ScanRequest, ScanResult, ScanSummary
from .ai.explain import ai_enabled, explain_findings
from .scanner.configs import scan_configs
from .scanner.deps import scan_dependencies
from .scanner.repo import MAX_FILES, RepoError, fetch_repo
from .scanner.secrets import scan_secrets

load_dotenv()

app = FastAPI(title="ScanMyRepo API", version="0.1.0")

_origins = os.getenv(
    "ALLOWED_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in _origins.split(",") if o.strip()],
    allow_methods=["*"],
    allow_headers=["*"],
)

_SEV_ORDER = {"critical": 4, "high": 3, "medium": 2, "low": 1, "info": 0}


@app.get("/api/health")
def health() -> dict:
    return {"status": "ok", "ai_enabled": ai_enabled()}


@app.post("/api/scan", response_model=ScanResult)
def scan(req: ScanRequest) -> ScanResult:
    try:
        slug, files = fetch_repo(req.repo_url)
    except RepoError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e

    dep_findings, dep_coverage = scan_dependencies(files)
    raw = scan_secrets(files) + dep_findings + scan_configs(files)
    raw = explain_findings(raw)

    findings = [
        Finding(id=uuid.uuid4().hex[:8], explanation=r.get("explanation", ""),
                fix=r.get("fix", ""), **{k: v for k, v in r.items()
                                         if k not in ("explanation", "fix")})
        for r in raw
    ]
    findings.sort(key=lambda f: _SEV_ORDER.get(f.severity, 0), reverse=True)

    summary = ScanSummary(files_scanned=len(files), total=len(findings))
    for f in findings:
        setattr(summary, f.severity, getattr(summary, f.severity) + 1)

    return ScanResult(repo=slug, summary=summary, findings=findings,
                      coverage=Coverage(files_capped=len(files) >= MAX_FILES, **dep_coverage),
                      ai_enabled=ai_enabled())
