import type { ScanSummary, Severity } from "../types";

const TILES: { key: Severity; label: string; color: string }[] = [
  { key: "critical", label: "Critical", color: "text-red-300" },
  { key: "high", label: "High", color: "text-orange-300" },
  { key: "medium", label: "Medium", color: "text-yellow-300" },
  { key: "low", label: "Low", color: "text-sky-300" },
];

export default function SummaryBar({ summary }: { summary: ScanSummary }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
      {TILES.map((t) => (
        <div
          key={t.key}
          className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-center"
        >
          <div className={`text-3xl font-bold ${t.color}`}>{summary[t.key]}</div>
          <div className="mt-1 text-xs uppercase tracking-wide text-slate-400">
            {t.label}
          </div>
        </div>
      ))}
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-center">
        <div className="text-3xl font-bold text-slate-100">
          {summary.files_scanned}
        </div>
        <div className="mt-1 text-xs uppercase tracking-wide text-slate-400">
          Files
        </div>
      </div>
    </div>
  );
}
