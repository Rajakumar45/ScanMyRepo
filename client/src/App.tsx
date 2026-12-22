import { useState } from "react";
import { scanRepo } from "./api";
import type { ScanResult } from "./types";
import FindingCard from "./components/FindingCard";
import SummaryBar from "./components/SummaryBar";

export default function App() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ScanResult | null>(null);

  async function onScan(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      setResult(await scanRepo(url.trim()));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <header className="text-center">
        <h1 className="text-4xl font-bold tracking-tight">
          🛡️ ScanMyRepo
        </h1>
        <p className="mt-2 text-slate-400">
          Paste a public GitHub repo. Get leaked secrets, vulnerable
          dependencies, and risky configs — each explained in plain English.
        </p>
      </header>

      <form onSubmit={onScan} className="mt-8 flex gap-2">
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="github.com/owner/repo  or  owner/repo"
          className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-sm outline-none focus:border-sky-500"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-sky-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-sky-400 disabled:opacity-50"
        >
          {loading ? "Scanning…" : "Scan"}
        </button>
      </form>

      {error && (
        <div className="mt-6 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
          {error}
        </div>
      )}

      {loading && (
        <p className="mt-10 text-center text-slate-400">
          Fetching repo and running scanners…
        </p>
      )}

      {result && (
        <section className="mt-10 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-mono text-lg text-slate-200">{result.repo}</h2>
            <span className="text-xs text-slate-500">
              {result.ai_enabled ? "AI explanations on" : "rule-based explanations"}
            </span>
          </div>

          <SummaryBar summary={result.summary} />

          {result.findings.length === 0 ? (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center text-emerald-200">
              ✅ No issues found in the scanned files. Nice and clean!
            </div>
          ) : (
            <div className="space-y-3">
              {result.findings.map((f) => (
                <FindingCard key={f.id} finding={f} />
              ))}
            </div>
          )}
        </section>
      )}

      <footer className="mt-16 text-center text-xs text-slate-600">
        ScanMyRepo · built by RAJA KUMAR, Bangalore
      </footer>
    </div>
  );
}
