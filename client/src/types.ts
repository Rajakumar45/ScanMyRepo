export type Severity = "critical" | "high" | "medium" | "low" | "info";
export type Category = "secret" | "dependency" | "config";

export interface Finding {
  id: string;
  category: Category;
  severity: Severity;
  title: string;
  file: string | null;
  line: number | null;
  detail: string;
  explanation: string;
  fix: string;
}

export interface ScanSummary {
  critical: number;
  high: number;
  medium: number;
  low: number;
  info: number;
  total: number;
  files_scanned: number;
}

export interface Coverage {
  packages_listed: number;
  packages_checked: number;
  lookup_failed: boolean;
  files_capped: boolean;
}

export interface ScanResult {
  repo: string;
  summary: ScanSummary;
  findings: Finding[];
  /** Missing when the server is older than this page. */
  coverage?: Coverage;
  ai_enabled: boolean;
}
