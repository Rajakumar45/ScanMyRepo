"""Fetch a public GitHub repo as a tarball and read its text files.

No local `git` binary required — we pull the tarball via the GitHub API,
which keeps the scanner portable and fast (one shallow download).
"""
from __future__ import annotations

import io
import os
import re
import tarfile
from dataclasses import dataclass

import httpx

# Files we never scan (binary / noise) and caps to stay fast and safe.
SKIP_EXT = {
    ".png", ".jpg", ".jpeg", ".gif", ".ico", ".svg", ".webp", ".pdf",
    ".zip", ".gz", ".tar", ".mp4", ".mov", ".mp3", ".woff", ".woff2",
    ".ttf", ".eot", ".lock", ".min.js", ".map", ".so", ".dylib", ".bin",
}
SKIP_DIRS = {"node_modules", ".git", "dist", "build", "vendor", "__pycache__"}
MAX_FILE_BYTES = 512 * 1024      # 512 KB per file
MAX_FILES = 2000                 # don't walk enormous monorepos


@dataclass
class RepoFile:
    path: str
    content: str


class RepoError(Exception):
    pass


_URL_RE = re.compile(r"github\.com[:/]+([^/\s]+)/([^/\s?#]+)", re.I)


def parse_repo(repo_url: str) -> tuple[str, str]:
    """Accept a full URL or a bare `owner/name` and return (owner, name)."""
    repo_url = repo_url.strip()
    m = _URL_RE.search(repo_url)
    if m:
        return m.group(1), m.group(2).removesuffix(".git")
    if "/" in repo_url and " " not in repo_url:
        owner, _, name = repo_url.partition("/")
        name = name.split("/")[0].removesuffix(".git")
        if owner and name:
            return owner, name
    raise RepoError(f"Could not parse a GitHub owner/name from: {repo_url!r}")


def _headers() -> dict[str, str]:
    h = {"Accept": "application/vnd.github+json", "User-Agent": "ScanMyRepo"}
    token = os.getenv("GITHUB_TOKEN")
    if token:
        h["Authorization"] = f"Bearer {token}"
    return h


def fetch_repo(repo_url: str) -> tuple[str, list[RepoFile]]:
    """Return (``owner/name``, list of text files) for a public repo."""
    owner, name = parse_repo(repo_url)
    slug = f"{owner}/{name}"
    tar_url = f"https://api.github.com/repos/{owner}/{name}/tarball"

    try:
        with httpx.Client(timeout=30, follow_redirects=True) as client:
            resp = client.get(tar_url, headers=_headers())
    except httpx.HTTPError as e:  # network-level failure
        raise RepoError(f"Network error fetching {slug}: {e}") from e

    if resp.status_code == 404:
        raise RepoError(f"Repo not found or private: {slug}")
    if resp.status_code == 403:
        raise RepoError("GitHub rate limit hit. Set GITHUB_TOKEN to raise it.")
    if resp.status_code >= 400:
        raise RepoError(f"GitHub returned {resp.status_code} for {slug}")

    files = _read_tarball(resp.content)
    return slug, files


def _read_tarball(raw: bytes) -> list[RepoFile]:
    files: list[RepoFile] = []
    with tarfile.open(fileobj=io.BytesIO(raw), mode="r:gz") as tar:
        for member in tar.getmembers():
            if len(files) >= MAX_FILES:
                break
            if not member.isfile():
                continue
            # Strip the leading "owner-repo-sha/" prefix GitHub adds.
            parts = member.name.split("/", 1)
            rel = parts[1] if len(parts) > 1 else member.name
            if not rel:
                continue
            if any(seg in SKIP_DIRS for seg in rel.split("/")):
                continue
            lower = rel.lower()
            if any(lower.endswith(ext) for ext in SKIP_EXT):
                continue
            if member.size > MAX_FILE_BYTES:
                continue
            try:
                data = tar.extractfile(member).read()  # type: ignore[union-attr]
                text = data.decode("utf-8")
            except (UnicodeDecodeError, AttributeError):
                continue  # binary or unreadable
            files.append(RepoFile(path=rel, content=text))
    return files
