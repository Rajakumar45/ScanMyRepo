"""Pydantic models shared across the API."""
from __future__ import annotations

from typing import Literal, Optional
from pydantic import BaseModel, Field

Severity = Literal["critical", "high", "medium", "low", "info"]
Category = Literal["secret", "dependency", "config"]


class ScanRequest(BaseModel):
    repo_url: str = Field(..., description="Public GitHub repo URL or owner/name")


class Finding(BaseModel):
    id: str
    category: Category
    severity: Severity
    title: str
    file: Optional[str] = None
    line: Optional[int] = None
    # Short raw detail (e.g. matched token preview, package@version, CVE id)
    detail: str = ""
    # Plain-English explanation + fix. Filled by the AI layer, with a
    # rule-based fallback so the field is never empty.
    explanation: str = ""
    fix: str = ""


class ScanSummary(BaseModel):
    critical: int = 0
    high: int = 0
    medium: int = 0
    low: int = 0
    info: int = 0
    total: int = 0
    files_scanned: int = 0


class ScanResult(BaseModel):
    repo: str
    summary: ScanSummary
    findings: list[Finding]
    ai_enabled: bool = False
