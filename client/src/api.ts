import type { ScanResult } from "./types";

const API_BASE = import.meta.env.VITE_API_URL ?? "";

function friendlyError(status: number, detail: unknown): string {
  const text = typeof detail === "string" ? detail : "";
  if (/rate limit|returned 429|returned 403/i.test(text)) {
    return "GitHub is limiting requests right now. Try again in a few minutes.";
  }
  if (/not found or private/i.test(text)) {
    return "That repo doesn't exist or is private. Only public repos can be scanned.";
  }
  if (/could not parse/i.test(text)) {
    return "That doesn't look like a GitHub repo. Use a link like github.com/owner/repo.";
  }
  return text || `The scan failed (error ${status}). Try again in a moment.`;
}

export async function scanRepo(repoUrl: string): Promise<ScanResult> {
  let resp: Response;
  try {
    resp = await fetch(`${API_BASE}/api/scan`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ repo_url: repoUrl }),
    });
  } catch {
    throw new Error("Couldn't reach the scanner. Check your connection and try again.");
  }
  if (!resp.ok) {
    const body = await resp.json().catch(() => ({}));
    throw new Error(friendlyError(resp.status, body.detail));
  }
  return resp.json();
}
