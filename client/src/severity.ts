import type { Severity } from "./types";

export const SEVERITIES: { key: Severity; label: string; bar: string }[] = [
  { key: "critical", label: "Critical", bar: "bg-critical" },
  { key: "high", label: "High", bar: "bg-high" },
  { key: "medium", label: "Medium", bar: "bg-medium" },
  { key: "low", label: "Low", bar: "bg-low" },
  { key: "info", label: "Info", bar: "bg-low" },
];

export const severityOf = (key: Severity) =>
  SEVERITIES.find((s) => s.key === key) ?? SEVERITIES[4];

export const plural = (n: number, word: string) =>
  `${n.toLocaleString("en")} ${word}${n === 1 ? "" : "s"}`;
