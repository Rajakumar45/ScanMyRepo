import type { Severity } from "../types";

const STYLES: Record<Severity, string> = {
  critical: "bg-red-500/15 text-red-300 ring-red-500/30",
  high: "bg-orange-500/15 text-orange-300 ring-orange-500/30",
  medium: "bg-yellow-500/15 text-yellow-300 ring-yellow-500/30",
  low: "bg-sky-500/15 text-sky-300 ring-sky-500/30",
  info: "bg-slate-500/15 text-slate-300 ring-slate-500/30",
};

export default function SeverityBadge({ severity }: { severity: Severity }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide ring-1 ${STYLES[severity]}`}
    >
      {severity}
    </span>
  );
}
