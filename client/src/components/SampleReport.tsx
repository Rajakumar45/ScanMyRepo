import { ArrowRight } from "lucide-react";
import type { Category, Finding, ScanResult, Severity } from "../types";
import { CheckBars, RiskScale } from "./RiskOverview";

/* Counts from a real scan of OWASP/NodeGoat. Vulnerability data changes over time. */
const found = (category: Category, severity: Severity, count: number): Finding[] =>
  Array.from({ length: count }, (_, i) => ({
    id: `${category}-${severity}-${i}`,
    category,
    severity,
    title: "",
    file: null,
    line: null,
    detail: "",
    explanation: "",
    fix: "",
  }));

const SAMPLE: ScanResult = {
  repo: "OWASP/NodeGoat",
  ai_enabled: false,
  summary: { critical: 2, high: 5, medium: 4, low: 0, info: 0, total: 11, files_scanned: 92 },
  coverage: {
    packages_listed: 36,
    packages_checked: 34,
    lookup_failed: false,
    files_capped: false,
  },
  findings: [
    ...found("secret", "critical", 1),
    ...found("secret", "medium", 3),
    ...found("dependency", "critical", 1),
    ...found("dependency", "high", 5),
    ...found("dependency", "medium", 1),
  ],
};

const COLORS = [
  { bar: "bg-critical", label: "Red", body: "Fix today, like a private key anyone can copy" },
  { bar: "bg-high", label: "Orange", body: "Fix soon, like a package with a serious known hole" },
  { bar: "bg-medium", label: "Yellow", body: "Light risk, worth tidying up" },
  { bar: "bg-clear", label: "Green", body: "Checked, and nothing was found" },
  { bar: "unchecked", label: "Striped", body: "Couldn't be checked, and the report says why" },
];

export default function SampleReport({ onRun }: { onRun: () => void }) {
  return (
    <section
      id="example"
      className="hairline grid gap-x-16 gap-y-10 border-t py-16 lg:grid-cols-[1fr_2fr] lg:py-20"
    >
      <div>
        <h2 className="text-balance text-[28px] font-medium leading-[1.15] tracking-[-0.01em]">
          The colour tells you what to fix first
        </h2>
        <ul className="mt-6 space-y-3">
          {COLORS.map((c) => (
            <li key={c.label} className="flex gap-3 text-[15px] leading-6 text-ink-2">
              <span className={`mt-1.5 h-3 w-6 shrink-0 rounded-[2px] ${c.bar}`} />
              <span>
                <span className="font-medium text-ink">{c.label}.</span> {c.body}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <p className="font-mono text-sm text-ink-2">{SAMPLE.repo}</p>
        <p className="mt-1 text-[28px] font-medium leading-[1.15] tracking-[-0.01em]">
          11 problems in 92 files
        </p>
        <RiskScale result={SAMPLE} />
        <CheckBars result={SAMPLE} />
        <button
          type="button"
          onClick={onRun}
          className="mt-4 flex h-10 items-center gap-1.5 text-[15px] font-medium underline decoration-ink-3 underline-offset-4 transition-colors duration-150 hover:decoration-ink"
        >
          Run this scan yourself
          <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
