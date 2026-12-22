import type { ScanResult } from "./types";

export async function scanRepo(repoUrl: string): Promise<ScanResult> {
  const resp = await fetch("/api/scan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ repo_url: repoUrl }),
  });
  if (!resp.ok) {
    const body = await resp.json().catch(() => ({}));
    throw new Error(body.detail || `Scan failed (${resp.status})`);
  }
  return resp.json();
}
