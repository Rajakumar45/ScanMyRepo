import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import type { ScanResult, Severity } from "../types";
import { plural, SEVERITIES } from "../severity";
import FindingRow from "./FindingRow";
import { CheckBars, RiskScale } from "./RiskOverview";

export default function Report({ result }: { result: ScanResult }) {
  const [filter, setFilter] = useState<Severity | null>(null);
  const { summary, findings } = result;
  const present = SEVERITIES.filter((s) => summary[s.key] > 0);
  const shown = filter ? findings.filter((f) => f.severity === filter) : findings;

  return (
    <section aria-label="Scan report" className="animate-rise pb-20 pt-10 lg:pt-14">
      <a
        href={`https://github.com/${result.repo}`}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1 break-all font-mono text-sm text-ink-2 underline decoration-transparent underline-offset-4 transition-colors duration-150 hover:decoration-ink-3"
      >
        {result.repo}
        <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" />
      </a>
      <h1 className="mt-2 text-[36px] font-medium leading-[1.08] tracking-[-0.02em] sm:text-[48px]">
        {summary.total === 0
          ? `No problems found in ${plural(summary.files_scanned, "file")}`
          : `${plural(summary.total, "problem")} in ${plural(summary.files_scanned, "file")}`}
      </h1>

      <RiskScale result={result} />
      <CheckBars result={result} />

      {findings.length === 0 ? (
        <p className="mt-6 max-w-[36rem] text-[15px] leading-6 text-ink-2">
          Clear means these checks found nothing. It doesn't prove the code is safe: older commits
          and your app's own logic aren't covered.
        </p>
      ) : (
        <>
          <h2 className="mt-12 text-[22px] font-medium">What to fix first</h2>
          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by severity">
            {present.map((s) => (
              <button
                key={s.key}
                type="button"
                aria-pressed={filter === s.key}
                onClick={() => setFilter(filter === s.key ? null : s.key)}
                className={`flex h-9 items-center gap-2 rounded-lg border px-3 text-sm transition-colors duration-150 ${
                  filter === s.key
                    ? "border-ink bg-ink text-card"
                    : "hairline bg-transparent text-ink-2 hover:bg-raised"
                }`}
              >
                <span className={`h-2 w-2 rounded-[2px] ${s.bar}`} />
                {s.label}
                <span className="font-medium tabular-nums">{summary[s.key]}</span>
              </button>
            ))}
          </div>

          <ul className="mt-6 overflow-hidden rounded-xl bg-card">
            {shown.map((f, i) => (
              <FindingRow key={f.id} finding={f} startOpen={i === 0 && !filter} />
            ))}
          </ul>
          {result.ai_enabled && (
            <p className="mt-4 text-[13px] text-ink-2">
              Explanations are written by AI, so check them before you act
            </p>
          )}
        </>
      )}
    </section>
  );
}
