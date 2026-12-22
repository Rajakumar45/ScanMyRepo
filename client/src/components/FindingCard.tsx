import type { Finding } from "../types";
import SeverityBadge from "./SeverityBadge";

const CATEGORY_ICON: Record<string, string> = {
  secret: "🔑",
  dependency: "📦",
  config: "⚙️",
};

export default function FindingCard({ finding }: { finding: Finding }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 transition hover:border-slate-700">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="text-lg">{CATEGORY_ICON[finding.category] ?? "•"}</span>
          <h3 className="font-semibold text-slate-100">{finding.title}</h3>
        </div>
        <SeverityBadge severity={finding.severity} />
      </div>

      {finding.file && (
        <p className="mt-2 font-mono text-xs text-slate-400">
          {finding.file}
          {finding.line ? `:${finding.line}` : ""}
        </p>
      )}

      <p className="mt-2 text-sm text-slate-300">{finding.detail}</p>

      {finding.explanation && (
        <p className="mt-3 text-sm leading-relaxed text-slate-300">
          {finding.explanation}
        </p>
      )}

      {finding.fix && (
        <div className="mt-3 rounded-lg bg-emerald-500/10 p-3 ring-1 ring-emerald-500/20">
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-300">
            Fix
          </p>
          <p className="mt-1 text-sm text-emerald-100">{finding.fix}</p>
        </div>
      )}
    </div>
  );
}
